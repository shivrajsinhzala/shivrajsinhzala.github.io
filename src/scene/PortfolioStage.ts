import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CONTACTS, PROJECTS, SKILLS } from '../data/portfolio';
import {
  createAwardPlaqueTexture,
  createContactBlockTexture,
  createGraphPaperFloorTexture,
  createHeroSignTexture,
  createProjectPlaqueTexture,
  createSectionArchTexture,
  createSkillPillarTexture,
  drawSkillDossier,
  drawTerminalScreen,
} from './BrutalistTextures';

export interface WorldCallbacks {
  onLoadProgress?: (percent: number) => void;
  onLoadComplete?: () => void;
  onStationChange?: (station: number, projectIndex: number) => void;
  onHoverChange?: (hoverLabel: string | null) => void;
  onTelemetry?: (data: { z: number; fps: number; station: number }) => void;
}

interface InteractiveTarget {
  mesh: THREE.Object3D;
  root: THREE.Object3D;
  label: string;
  baseZ: number;
  baseScale: number;
  onClick: () => void;
}

interface ProjectMonument {
  group: THREE.Group;
  angle: number;
  index: number;
}

interface SkillPillar {
  group: THREE.Group;
  mesh: THREE.Mesh;
  ring: THREE.Mesh;
  index: number;
}

const COLOR_PAPER = new THREE.Color('#f8f7f4');
const COLOR_BLACK = new THREE.Color('#0a0a0a');
const COLOR_YELLOW = new THREE.Color('#ffe900');

// Exact normalized progress checkpoints for the 6 stations
export const STATION_STOPS = [0.0, 0.25, 0.52, 0.70, 0.85, 1.0] as const;

function addInkEdges(geo: THREE.BufferGeometry, color = 0x0a0a0a, opacity = 1): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(geo, 18);
  const mat = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.LineSegments(edges, mat);
}

export class PortfolioStage {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private rafId = 0;

  private isPortrait = window.innerHeight > window.innerWidth;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private maxAniso = 4;

  // Scroll & smooth camera orbit
  private scrollProgress = 0;
  private targetScrollProgress = 0;
  private currentStation = 0;

  private pointer = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);
  private isDragging = false;
  private dragStart = { x: 0, y: 0 };
  private dragMoved = 0;
  private orbitOffset = { x: 0, y: 0 };
  private targetOrbitOffset = { x: 0, y: 0 };

  private raycaster = new THREE.Raycaster();
  private interactiveTargets: InteractiveTarget[] = [];
  private hoveredTarget: InteractiveTarget | null = null;

  // World groups
  private floorMesh!: THREE.Mesh;
  private particles!: THREE.Points;

  // Station 0: Hero Monolith
  private heroGroup = new THREE.Group();
  private heroBillboard = new THREE.Group();
  private heroPortrait = new THREE.Group();
  private heroOrbiters: { mesh: THREE.Object3D; r: number; speed: number; offset: number; y: number }[] = [];

  // Station 1: 3D Project Exhibition Carousel
  private galleryGroup = new THREE.Group();
  private galleryCarousel = new THREE.Group();
  private projectMonuments: ProjectMonument[] = [];
  private activeProjectIndex = 0;
  private galleryRotY = 0;
  private targetGalleryRotY = 0;

  // Station 2: Craft Engine (6 Skill Pillars + Live 3D Dossier Board)
  private skillsGroup = new THREE.Group();
  private skillCore = new THREE.Group();
  private skillPillars: SkillPillar[] = [];
  private activeSkillIndex = 0;
  private dossierCtx!: CanvasRenderingContext2D;
  private dossierTex!: THREE.CanvasTexture;

  // Station 3: Rising Star Trophy Hall
  private trophyGroup = new THREE.Group();
  private trophyModel: THREE.Object3D | null = null;
  private trophyRings: THREE.Mesh[] = [];
  private trophySpinBoost = 0;

  // Station 4: Live 3D Workstation CRT Monitor
  private terminalGroup = new THREE.Group();
  private terminalMonitorGroup = new THREE.Group();
  private terminalCtx!: CanvasRenderingContext2D;
  private terminalTex!: THREE.CanvasTexture;
  private terminalLines: string[] = [
    '! SZ://DEV 3D WORKSTATION ONLINE',
    '  Type: about | skills | projects | award | contact | full | clear',
    '> about',
    '  Shivrajsinh Zala — Frontend Dev @ Just Digital Gurus',
    '  50+ websites built · Rajkot, Gujarat, India',
  ];
  private terminalInput = '';
  private lastBlinkToggle = 0;
  private cursorVisible = true;
  private terminalShards: THREE.Object3D[] = [];

  // Station 5: Signal Plaza (3D Contact Monoliths)
  private signalGroup = new THREE.Group();
  private signalRings: THREE.Object3D[] = [];

  // Camera waypoints
  private camPosCurve!: THREE.CatmullRomCurve3;
  private camLookCurve!: THREE.CatmullRomCurve3;
  private currentLookAt = new THREE.Vector3(0, 1.2, 0);
  private tmpPos = new THREE.Vector3();
  private tmpLook = new THREE.Vector3();
  private currentBg = COLOR_PAPER.clone();
  private tmpColor = new THREE.Color();

  // Telemetry
  private frames = 0;
  private lastFpsTick = performance.now();
  private fps = 60;

  constructor(container: HTMLElement, callbacks: WorldCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.init();
  }

  private async init(): Promise<void> {
    // Wait for Bebas Neue & JetBrains Mono to load so 3D CanvasTextures are ultra-crisp
    try {
      await document.fonts.ready;
    } catch {
      // continue
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.isPortrait = h > w;

    this.scene = new THREE.Scene();
    this.scene.background = COLOR_PAPER.clone();
    this.scene.fog = new THREE.FogExp2('#f8f7f4', 0.014);

    this.camera = new THREE.PerspectiveCamera(this.isPortrait ? 56 : 44, w / h, 0.1, 260);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isPortrait ? 1.6 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.container.appendChild(this.renderer.domElement);

    this.setupLights();
    this.setupCameraPaths();
    this.setupEnvironment();

    const loadingManager = new THREE.LoadingManager();
    loadingManager.onProgress = (_u, loaded, total) => {
      this.callbacks.onLoadProgress?.(Math.min(99, Math.round((loaded / Math.max(1, total)) * 100)));
    };
    loadingManager.onLoad = () => {
      this.callbacks.onLoadProgress?.(100);
      this.callbacks.onLoadComplete?.();
    };

    const texLoader = new THREE.TextureLoader(loadingManager);

    this.buildStationHero(texLoader);
    this.buildStationGallery(texLoader);
    this.buildStationSkills();
    this.buildStationTrophy(loadingManager);
    this.buildStationTerminal();
    this.buildStationSignal();

    // Ensure loader finishes even if assets are cached
    setTimeout(() => {
      this.callbacks.onLoadProgress?.(100);
      this.callbacks.onLoadComplete?.();
    }, 1600);

    this.bindEvents();
    this.animate();
  }

  private setupLights(): void {
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.45));

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(16, 26, 20);
    this.scene.add(sun);

    const rimCyan = new THREE.DirectionalLight(0x00f5ff, 0.75);
    rimCyan.position.set(-18, 12, -20);
    this.scene.add(rimCyan);

    // Trophy studio spotlights
    const goldSpot = new THREE.PointLight(0xffe900, 32, 36);
    goldSpot.position.set(-2, 6, -99);
    this.scene.add(goldSpot);

    const cyanSpot = new THREE.PointLight(0x00f5ff, 26, 36);
    cyanSpot.position.set(-7, 3, -104);
    this.scene.add(cyanSpot);

    const pinkSpot = new THREE.PointLight(0xe00062, 22, 36);
    pinkSpot.position.set(6, 3, -106);
    this.scene.add(pinkSpot);

    // Terminal green glow
    const termLight = new THREE.PointLight(0x00ff88, 28, 36);
    termLight.position.set(-22, 4, -124);
    this.scene.add(termLight);
  }

  private setupCameraPaths(): void {
    const zPull = this.isPortrait ? 4.2 : 0;

    // 6 clean, isolated 3D stations along a scenic architectural path
    this.camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.8, 11.2 + zPull),          // 0.00 Station 0: Hero Monolith
      new THREE.Vector3(0, 1.9, -22.0 + zPull * 0.7),   // 0.25 Station 1: 3D Gallery Carousel
      new THREE.Vector3(22, 2.8, -64.0 + zPull),        // 0.52 Station 2: Craft Engine
      new THREE.Vector3(0, 2.0, -94.0 + zPull * 0.9),   // 0.70 Station 3: Rising Star Trophy
      new THREE.Vector3(-22, 2.1, -120.5 + zPull * 0.8),// 0.85 Station 4: 3D Workstation CRT
      new THREE.Vector3(0, 2.2, -145.5 + zPull),        // 1.00 Station 5: Signal Contact Plaza
    ]);

    this.camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.6, 0),                     // Hero center
      new THREE.Vector3(0, 1.6, -34.0),                 // Gallery front monument
      new THREE.Vector3(22, 2.0, -76.5),                // Craft Engine pillars + dossier
      new THREE.Vector3(0, 1.5, -104.0),                // Rising Star Trophy + plaque
      new THREE.Vector3(-22, 1.7, -130.0),              // 3D Workstation monitor
      new THREE.Vector3(0, 1.6, -158.0),                // Contact monolith wall
    ]);

    this.camera.position.copy(this.camPosCurve.getPointAt(0));
    this.currentLookAt.copy(this.camLookCurve.getPointAt(0));
    this.camera.lookAt(this.currentLookAt);
  }

  private setupEnvironment(): void {
    const floorGeo = new THREE.PlaneGeometry(180, 320);
    const floorMat = new THREE.MeshStandardMaterial({
      map: createGraphPaperFloorTexture(this.maxAniso),
      roughness: 0.92,
      metalness: 0.02,
      transparent: true,
      opacity: 0.95,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.set(0, -1.6, -80);
    this.scene.add(this.floorMesh);

    // Floating colorful brutalist spatial dust
    const count = this.isPortrait ? 240 : 480;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const pal = [
      new THREE.Color('#0a0a0a'),
      new THREE.Color('#ffe900'),
      new THREE.Color('#00f5ff'),
      new THREE.Color('#e00062'),
      new THREE.Color('#00ff88'),
    ];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 76;
      pos[i * 3 + 1] = Math.random() * 16 - 1;
      pos[i * 3 + 2] = 16 - Math.random() * 190;
      const c = pal[i % pal.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    this.particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.72 })
    );
    this.scene.add(this.particles);
  }

  private registerInteractive(
    mesh: THREE.Object3D,
    root: THREE.Object3D,
    label: string,
    onClick: () => void
  ): void {
    this.interactiveTargets.push({
      mesh,
      root,
      label,
      baseZ: root.position.z,
      baseScale: root.scale.x,
      onClick,
    });
  }

  // ===== STATION 0: 3D HERO MONOLITH =====
  private buildStationHero(texLoader: THREE.TextureLoader): void {
    this.heroGroup.position.set(0, 1.5, 0);

    // 1. Massive 3D Brutalist Title Slab (left on desktop, bottom on portrait)
    const signW = this.isPortrait ? 5.2 : 6.0;
    const signH = signW * (760 / 1280);
    const signGeo = new THREE.BoxGeometry(signW, signH, 0.34);
    const signTex = createHeroSignTexture(this.maxAniso);
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.45 });
    const frontMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signMesh = new THREE.Mesh(signGeo, [darkMat, darkMat, darkMat, darkMat, frontMat, darkMat]);
    signMesh.add(addInkEdges(signGeo, 0x0a0a0a));
    this.heroBillboard.add(signMesh);

    // Offset yellow 3D shadow slab behind title
    const shadowGeo = new THREE.BoxGeometry(signW, signH, 0.2);
    const shadowMesh = new THREE.Mesh(shadowGeo, new THREE.MeshStandardMaterial({ color: 0xffe900, roughness: 0.35 }));
    shadowMesh.position.set(0.24, -0.24, -0.32);
    shadowMesh.add(addInkEdges(shadowGeo, 0x0a0a0a));
    this.heroBillboard.add(shadowMesh);

    if (this.isPortrait) {
      this.heroBillboard.position.set(0, -1.1, 0);
    } else {
      this.heroBillboard.position.set(-1.9, 0.1, 0);
      this.heroBillboard.rotation.y = 0.14;
    }
    this.heroGroup.add(this.heroBillboard);
    this.registerInteractive(signMesh, this.heroBillboard, 'Enter 3D Exhibition ↓', () => {
      this.jumpToStation(1);
    });

    // 2. 3D Kinetic Portrait Prism (right on desktop, top on portrait)
    const pW = this.isPortrait ? 2.5 : 3.0;
    const pH = pW * 1.1;
    const pFrameGeo = new THREE.BoxGeometry(pW, pH, 0.28);
    const pFrame = new THREE.Mesh(pFrameGeo, darkMat);
    pFrame.add(addInkEdges(pFrameGeo, 0x00f5ff, 0.75));
    this.heroPortrait.add(pFrame);

    const pBackGeo = new THREE.BoxGeometry(pW, pH, 0.18);
    const pBack = new THREE.Mesh(pBackGeo, new THREE.MeshStandardMaterial({ color: 0x00f5ff, roughness: 0.3 }));
    pBack.position.set(0.22, -0.22, -0.28);
    pBack.add(addInkEdges(pBackGeo, 0x0a0a0a));
    this.heroPortrait.add(pBack);

    const pTex = texLoader.load('/assets/images/shivrajsinh-zala-frontend-developer-rajkot.webp');
    pTex.colorSpace = THREE.SRGBColorSpace;
    const pPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(pW - 0.26, pH - 0.26),
      new THREE.MeshBasicMaterial({ map: pTex })
    );
    pPlane.position.z = 0.15;
    this.heroPortrait.add(pPlane);

    if (this.isPortrait) {
      this.heroPortrait.position.set(0, 2.25, 0.2);
    } else {
      this.heroPortrait.position.set(3.25, 0.15, 0.4);
      this.heroPortrait.rotation.y = -0.2;
    }
    this.heroGroup.add(this.heroPortrait);

    // 3. Orbiting Brutalist Sculptures
    const objs = [
      { geo: new THREE.BoxGeometry(0.62, 0.62, 0.62), color: 0xffe900, r: 5.2, speed: 0.35, offset: 0.4, y: 2.3 },
      { geo: new THREE.OctahedronGeometry(0.52), color: 0x00f5ff, r: 5.6, speed: 0.28, offset: 2.2, y: -1.4 },
      { geo: new THREE.TorusGeometry(0.45, 0.14, 10, 24), color: 0xe00062, r: 4.8, speed: 0.42, offset: 4.1, y: 2.1 },
      { geo: new THREE.TetrahedronGeometry(0.55), color: 0xff5e00, r: 5.4, speed: 0.3, offset: 5.5, y: -1.1 },
    ];
    objs.forEach((o) => {
      const m = new THREE.Mesh(o.geo, new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.3 }));
      m.add(addInkEdges(o.geo, 0x0a0a0a));
      this.heroGroup.add(m);
      this.heroOrbiters.push({ mesh: m, r: o.r, speed: o.speed, offset: o.offset, y: o.y });
    });

    this.scene.add(this.heroGroup);
  }

  // ===== STATION 1: 3D EXHIBITION RING (15 PHYSICAL PROJECT MONUMENTS) =====
  private buildStationGallery(texLoader: THREE.TextureLoader): void {
    this.galleryGroup.position.set(0, 1.5, -34.0);

    // Overhead 3D Exhibition Archway Sign
    const archGeo = new THREE.BoxGeometry(6.4, 1.55, 0.24);
    const archTex = createSectionArchTexture(
      'STATION 02 · 3D EXHIBITION',
      'SELECTED WORKS',
      '15 Interactive 3D Project Monuments — Click any frame to visit',
      '#0a0a0a',
      '#ffe900',
      this.maxAniso
    );
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.5 });
    const archMesh = new THREE.Mesh(archGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      new THREE.MeshBasicMaterial({ map: archTex }),
      sideMat,
    ]);
    archMesh.position.set(0, 3.65, 3.6);
    archMesh.add(addInkEdges(archGeo, 0xffe900));
    this.galleryGroup.add(archMesh);

    // 15 Project Monuments arranged in a 3D architectural ring (radius = 10.5)
    // Center of ring is offset back so the active front monument sits right at z = +4.2 relative to galleryGroup!
    const ringRadius = 11.2;
    this.galleryCarousel.position.set(0, -0.1, -ringRadius + 4.4);

    PROJECTS.forEach((proj, i) => {
      const angle = (i / PROJECTS.length) * Math.PI * 2;
      const monument = new THREE.Group();
      monument.position.set(Math.sin(angle) * ringRadius, 0, Math.cos(angle) * ringRadius);
      monument.rotation.y = angle;

      // Upper 3D Screenshot Canvas
      const imgW = 3.9;
      const imgH = 2.38;
      const frameGeo = new THREE.BoxGeometry(imgW, imgH, 0.18);
      const frameMesh = new THREE.Mesh(frameGeo, sideMat);
      frameMesh.position.y = 0.72;
      frameMesh.add(addInkEdges(frameGeo, 0x0a0a0a));
      monument.add(frameMesh);

      const accentBackGeo = new THREE.BoxGeometry(imgW, imgH, 0.12);
      const accentBack = new THREE.Mesh(
        accentBackGeo,
        new THREE.MeshStandardMaterial({ color: new THREE.Color(proj.accent), roughness: 0.35 })
      );
      accentBack.position.set(0.16, 0.56, -0.16);
      accentBack.add(addInkEdges(accentBackGeo, 0x0a0a0a));
      monument.add(accentBack);

      const pTex = texLoader.load(proj.image);
      pTex.colorSpace = THREE.SRGBColorSpace;
      pTex.anisotropy = this.maxAniso;
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(imgW - 0.18, imgH - 0.18),
        new THREE.MeshBasicMaterial({ map: pTex })
      );
      screenMesh.position.set(0, 0.72, 0.1);
      monument.add(screenMesh);

      // Lower 3D Brutalist Museum Plaque (part of the 3D object itself!)
      const plaqueGeo = new THREE.BoxGeometry(imgW, 1.28, 0.16);
      const plaqueTex = createProjectPlaqueTexture(proj, this.maxAniso);
      const plaqueMesh = new THREE.Mesh(plaqueGeo, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        new THREE.MeshBasicMaterial({ map: plaqueTex }),
        sideMat,
      ]);
      plaqueMesh.position.set(0, -1.22, 0.12);
      plaqueMesh.rotation.x = -0.1;
      plaqueMesh.add(addInkEdges(plaqueGeo, 0x0a0a0a));
      monument.add(plaqueMesh);

      this.galleryCarousel.add(monument);
      this.projectMonuments.push({ group: monument, angle, index: i });

      const handleClick = () => {
        if (this.activeProjectIndex === i) {
          const url = proj.links[0]?.url;
          if (url && url.startsWith('http')) {
            window.open(url, '_blank', 'noopener,noreferrer');
          } else {
            this.jumpToStation(5);
          }
        } else {
          this.focusProject(i);
        }
      };

      this.registerInteractive(screenMesh, monument, `${proj.title} — Click to ${proj.links[0].label}`, handleClick);
      this.registerInteractive(plaqueMesh, monument, `${proj.title} — Click to ${proj.links[0].label}`, handleClick);
    });

    this.galleryGroup.add(this.galleryCarousel);
    this.scene.add(this.galleryGroup);
  }

  // ===== STATION 2: CRAFT ENGINE (6 PHYSICAL 3D PILLARS + LIVE 3D DOSSIER) =====
  private buildStationSkills(): void {
    this.skillsGroup.position.set(22, -0.4, -76.5);

    // Floating 3D Dossier Board (dynamically redrawn when any 3D pillar is clicked!)
    const dossierCanvas = document.createElement('canvas');
    dossierCanvas.width = 1280;
    dossierCanvas.height = 512;
    this.dossierCtx = dossierCanvas.getContext('2d')!;
    drawSkillDossier(this.dossierCtx, SKILLS[0]);
    this.dossierTex = new THREE.CanvasTexture(dossierCanvas);
    this.dossierTex.colorSpace = THREE.SRGBColorSpace;
    this.dossierTex.anisotropy = this.maxAniso;

    const sideMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.45 });
    const boardGeo = new THREE.BoxGeometry(7.2, 2.88, 0.24);
    const boardMesh = new THREE.Mesh(boardGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      new THREE.MeshBasicMaterial({ map: this.dossierTex }),
      sideMat,
    ]);
    boardMesh.position.set(0, 4.75, -1.6);
    boardMesh.add(addInkEdges(boardGeo, 0x0a0a0a));
    this.skillsGroup.add(boardMesh);

    // Central rotating brutalist yellow core
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const core = new THREE.Mesh(coreGeo, new THREE.MeshStandardMaterial({ color: 0xffe900, roughness: 0.3 }));
    core.add(addInkEdges(coreGeo, 0x0a0a0a));
    this.skillCore.add(core);
    this.skillCore.add(addInkEdges(new THREE.IcosahedronGeometry(1.3, 0), 0x0a0a0a, 0.65));
    this.skillCore.position.set(0, 1.5, -2.2);
    this.skillsGroup.add(this.skillCore);

    // 6 Physical 3D Skill Pillars with crisp brutalist front-face labels
    const spread = this.isPortrait ? 1.15 : 1.55;
    SKILLS.forEach((skill, i) => {
      const offsetIdx = i - (SKILLS.length - 1) / 2;
      const x = offsetIdx * spread;
      const z = Math.abs(offsetIdx) * 0.42 + 0.6;

      const pGroup = new THREE.Group();
      pGroup.position.set(x, 0, z);
      pGroup.rotation.y = -offsetIdx * 0.14;

      const h = (skill.level / 100) * 3.1;
      const w = this.isPortrait ? 0.92 : 1.18;
      const barGeo = new THREE.BoxGeometry(w, h, 0.72);
      const colorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(skill.color), roughness: 0.32 });
      const frontTex = createSkillPillarTexture(skill, this.maxAniso);
      const barMesh = new THREE.Mesh(barGeo, [
        colorMat,
        colorMat,
        colorMat,
        colorMat,
        new THREE.MeshBasicMaterial({ map: frontTex }),
        colorMat,
      ]);
      barMesh.position.y = h / 2;
      barMesh.add(addInkEdges(barGeo, 0x0a0a0a));
      pGroup.add(barMesh);

      const ringGeo = new THREE.TorusGeometry(0.68, 0.04, 8, 24);
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      pGroup.add(ring);

      this.skillsGroup.add(pGroup);
      this.skillPillars.push({ group: pGroup, mesh: barMesh, ring, index: i });

      this.registerInteractive(barMesh, pGroup, `Inspect ${skill.name} (${skill.level}%)`, () => {
        this.focusSkill(i);
      });
    });

    this.scene.add(this.skillsGroup);
  }

  // ===== STATION 3: RISING STAR 2025 TROPHY HALL (REAL .GLB + 3D PLAQUE) =====
  private buildStationTrophy(loadingManager: THREE.LoadingManager): void {
    this.trophyGroup.position.set(0, 0.2, -104.0);

    const trophyStageX = this.isPortrait ? 0 : -2.1;
    const trophyPedestal = new THREE.Group();
    trophyPedestal.position.set(trophyStageX, this.isPortrait ? 1.3 : 0, 0);

    // Stepped Obsidian Plinth
    const p1Geo = new THREE.BoxGeometry(3.2, 0.42, 3.2);
    const p1 = new THREE.Mesh(p1Geo, new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.45 }));
    p1.position.y = -1.1;
    p1.add(addInkEdges(p1Geo, 0x00f5ff, 0.8));
    trophyPedestal.add(p1);

    const p2Geo = new THREE.BoxGeometry(2.2, 0.36, 2.2);
    const p2 = new THREE.Mesh(p2Geo, new THREE.MeshStandardMaterial({ color: 0x202020, roughness: 0.35 }));
    p2.position.y = -0.72;
    p2.add(addInkEdges(p2Geo, 0xffe900, 0.9));
    trophyPedestal.add(p2);

    // Studio orbital rings
    [0x00f5ff, 0xffe900, 0xe00062].forEach((col, i) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(1.95 + i * 0.38, 0.025, 10, 48),
        new THREE.MeshBasicMaterial({ color: col })
      );
      r.position.y = 1.25;
      r.rotation.x = Math.PI / 2 + (i - 1) * 0.35;
      trophyPedestal.add(r);
      this.trophyRings.push(r);
    });

    // Load actual rising-star-award.glb
    const loader = new GLTFLoader(loadingManager);
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      '/assets/models/rising-star-award.glb',
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 3.1 / (Math.max(size.x, size.y, size.z) || 1);
        model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = scaledBox.getCenter(new THREE.Vector3());
        model.position.sub(center);
        model.position.y += 1.2;

        this.trophyModel = model;
        trophyPedestal.add(model);
      },
      undefined,
      () => {
        const g = new THREE.OctahedronGeometry(1.05, 0);
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffe900, metalness: 0.5, roughness: 0.2 }));
        m.position.y = 1.2;
        m.add(addInkEdges(g, 0x00f5ff));
        this.trophyModel = m;
        trophyPedestal.add(m);
      }
    );

    this.trophyGroup.add(trophyPedestal);
    this.registerInteractive(p2, trophyPedestal, 'Click to Spin Rising Star 3D Trophy ↻', () => {
      this.trophySpinBoost += Math.PI * 1.2;
    });

    // Physical 3D Engraved Plaque standing beside the trophy (never overlapping!)
    const plaqueW = this.isPortrait ? 4.4 : 4.8;
    const plaqueH = plaqueW * (640 / 1024);
    const plaqueGeo = new THREE.BoxGeometry(plaqueW, plaqueH, 0.22);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x0e0e0e, roughness: 0.4 });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      new THREE.MeshBasicMaterial({ map: createAwardPlaqueTexture(this.maxAniso) }),
      sideMat,
    ]);
    plaqueMesh.add(addInkEdges(plaqueGeo, 0x00f5ff));

    const plaqueWrap = new THREE.Group();
    plaqueWrap.add(plaqueMesh);
    if (this.isPortrait) {
      plaqueWrap.position.set(0, -1.65, 0.8);
    } else {
      plaqueWrap.position.set(2.55, 1.35, 0.2);
      plaqueWrap.rotation.y = -0.22;
    }
    this.trophyGroup.add(plaqueWrap);

    this.scene.add(this.trophyGroup);
  }

  // ===== STATION 4: 3D BRUTALIST WORKSTATION (LIVE INTERACTIVE CRT MONITOR!) =====
  private buildStationTerminal(): void {
    this.terminalGroup.position.set(-22, 1.3, -130.0);

    // Live CanvasTexture for the 3D Monitor Screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 680;
    this.terminalCtx = screenCanvas.getContext('2d')!;
    drawTerminalScreen(this.terminalCtx, this.terminalLines, this.terminalInput, true);
    this.terminalTex = new THREE.CanvasTexture(screenCanvas);
    this.terminalTex.colorSpace = THREE.SRGBColorSpace;
    this.terminalTex.anisotropy = this.maxAniso;

    const casingMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.45, metalness: 0.15 });

    // Chunky 3D CRT Monitor Housing
    const crtW = this.isPortrait ? 5.0 : 6.2;
    const crtH = crtW * 0.68;
    const crtGeo = new THREE.BoxGeometry(crtW, crtH, 1.4);
    const crtMesh = new THREE.Mesh(crtGeo, casingMat);
    crtMesh.add(addInkEdges(crtGeo, 0x00ff88, 0.9));
    this.terminalMonitorGroup.add(crtMesh);

    // Live Glowing 3D Screen Plane
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(crtW - 0.38, crtH - 0.38),
      new THREE.MeshBasicMaterial({ map: this.terminalTex })
    );
    screenMesh.position.z = 0.72;
    this.terminalMonitorGroup.add(screenMesh);

    // Monitor Stand
    const neckGeo = new THREE.BoxGeometry(1.2, 0.75, 0.7);
    const neck = new THREE.Mesh(neckGeo, casingMat);
    neck.position.set(0, -crtH / 2 - 0.35, -0.1);
    neck.add(addInkEdges(neckGeo, 0x00ff88, 0.5));
    this.terminalMonitorGroup.add(neck);

    // 3D Mechanical Brutalist Keyboard Deck in front of Monitor
    const kbGroup = new THREE.Group();
    const kbBaseGeo = new THREE.BoxGeometry(crtW * 0.86, 0.24, 1.55);
    const kbBase = new THREE.Mesh(kbBaseGeo, casingMat);
    kbBase.add(addInkEdges(kbBaseGeo, 0x00f5ff, 0.75));
    kbGroup.add(kbBase);

    // Clickable 3D Keycaps for quick commands!
    const quickCmds = [
      { cmd: 'about', color: 0x00ff88 },
      { cmd: 'skills', color: 0x00f5ff },
      { cmd: 'projects', color: 0xffe900 },
      { cmd: 'award', color: 0xe00062 },
      { cmd: 'contact', color: 0xff5e00 },
      { cmd: 'full', color: 0x9d00ff },
    ];
    quickCmds.forEach((k, idx) => {
      const kGeo = new THREE.BoxGeometry(0.68, 0.16, 0.48);
      const kMesh = new THREE.Mesh(kGeo, new THREE.MeshStandardMaterial({ color: k.color, roughness: 0.3 }));
      const startX = -((quickCmds.length - 1) * 0.78) / 2;
      kMesh.position.set(startX + idx * 0.78, 0.18, 0);
      kMesh.add(addInkEdges(kGeo, 0x0a0a0a));
      kbGroup.add(kMesh);

      this.registerInteractive(kMesh, kMesh, `Run "${k.cmd}" on 3D Monitor`, () => {
        this.runTerminalCommand(k.cmd);
      });
    });

    kbGroup.position.set(0, -crtH / 2 - 0.72, 1.35);
    kbGroup.rotation.x = 0.22;
    this.terminalMonitorGroup.add(kbGroup);

    this.terminalMonitorGroup.position.set(0, 0.65, 0);
    this.terminalGroup.add(this.terminalMonitorGroup);

    // Orbiting Neon Data Shards
    [0x00ff88, 0x00f5ff, 0xffe900, 0xe00062].forEach((col, i) => {
      const sGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
      const s = new THREE.Mesh(sGeo, new THREE.MeshBasicMaterial({ color: col }));
      s.add(addInkEdges(sGeo, 0x0a0a0a));
      const a = (i / 4) * Math.PI * 2;
      s.position.set(Math.cos(a) * 4.5, Math.sin(a) * 2.2 + 0.8, Math.sin(a) * 2.0);
      this.terminalGroup.add(s);
      this.terminalShards.push(s);
    });

    this.registerInteractive(screenMesh, this.terminalMonitorGroup, 'Click to Open Full Terminal ↗ (or Type on Keyboard)', () => {
      window.location.href = '/terminal.html';
    });

    this.scene.add(this.terminalGroup);
  }

  // ===== STATION 5: SIGNAL PLAZA (3D CLICKABLE CONTACT MONOLITHS) =====
  private buildStationSignal(): void {
    this.signalGroup.position.set(0, 1.4, -158.0);

    // Overhead Monumental Header Slab
    const headGeo = new THREE.BoxGeometry(this.isPortrait ? 5.2 : 7.8, 1.75, 0.28);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.45 });
    const headTex = createSectionArchTexture(
      'STATION 06 · AVAILABLE FOR WORK',
      "LET'S BUILD SOMETHING",
      'Rajkot, Gujarat, India · IST +5:30 · Click any 3D block below',
      '#0a0a0a',
      '#ffe900',
      this.maxAniso
    );
    const headMesh = new THREE.Mesh(headGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      new THREE.MeshBasicMaterial({ map: headTex }),
      sideMat,
    ]);
    headMesh.position.set(0, 3.35, 0);
    headMesh.add(addInkEdges(headGeo, 0x0a0a0a));
    this.signalGroup.add(headMesh);

    // Kinetic 3D Signal Rings behind the Contact Wall
    [
      { r: 4.8, c: 0x0a0a0a },
      { r: 3.7, c: 0x00f5ff },
      { r: 2.7, c: 0xe00062 },
    ].forEach((cfg) => {
      const rGeo = new THREE.TorusGeometry(cfg.r, 0.1, 10, 48);
      const rMesh = new THREE.Mesh(rGeo, new THREE.MeshStandardMaterial({ color: cfg.c, roughness: 0.35 }));
      rMesh.position.set(0, 0.4, -3.2);
      this.signalGroup.add(rMesh);
      this.signalRings.push(rMesh);
    });

    // 6 Physical 3D Clickable Contact Blocks (2x3 on desktop, 2x3 compact on portrait)
    const cols = 2;
    const blockW = this.isPortrait ? 2.55 : 3.75;
    const blockH = blockW * (256 / 768);
    const gapX = blockW + 0.32;
    const gapY = blockH + 0.32;

    CONTACTS.forEach((contact, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = (col - 0.5) * gapX;
      const y = 1.35 - row * gapY;

      const blockGroup = new THREE.Group();
      blockGroup.position.set(x, y, 0.2);

      const bGeo = new THREE.BoxGeometry(blockW, blockH, 0.28);
      const bTex = createContactBlockTexture(contact, this.maxAniso);
      const bMesh = new THREE.Mesh(bGeo, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        new THREE.MeshBasicMaterial({ map: bTex }),
        sideMat,
      ]);
      bMesh.add(addInkEdges(bGeo, 0x0a0a0a));
      blockGroup.add(bMesh);

      this.signalGroup.add(blockGroup);
      this.registerInteractive(bMesh, blockGroup, `${contact.label}: ${contact.value} ↗`, () => {
        if (contact.href.startsWith('http')) {
          window.open(contact.href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = contact.href;
        }
      });
    });

    this.scene.add(this.signalGroup);
  }

  // ===== PUBLIC CONTROLS =====
  public setScrollProgress(p: number): void {
    this.targetScrollProgress = Math.max(0, Math.min(1, p));
  }

  public jumpToStation(stationIndex: number): void {
    const idx = Math.max(0, Math.min(STATION_STOPS.length - 1, stationIndex));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: STATION_STOPS[idx] * maxScroll, behavior: 'smooth' });
  }

  public focusProject(index: number): void {
    this.activeProjectIndex = ((index % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    this.targetGalleryRotY = -(this.activeProjectIndex / PROJECTS.length) * Math.PI * 2;
    this.callbacks.onStationChange?.(this.currentStation, this.activeProjectIndex);
  }

  public focusSkill(index: number): void {
    this.activeSkillIndex = ((index % SKILLS.length) + SKILLS.length) % SKILLS.length;
    drawSkillDossier(this.dossierCtx, SKILLS[this.activeSkillIndex]);
    this.dossierTex.needsUpdate = true;
  }

  public runTerminalCommand(raw: string): void {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      this.terminalLines = ['! SCREEN CLEARED. Type "help" for commands.'];
    } else if (cmd === 'full') {
      window.location.href = '/terminal.html';
      return;
    } else {
      this.terminalLines.push(`> ${cmd}`);
      const map: Record<string, string[]> = {
        help: ['  about | skills | projects | award | contact | full | clear'],
        about: ['  Shivrajsinh Zala · Frontend Dev @ Just Digital Gurus', '  50+ websites built · Rajkot, Gujarat, India'],
        skills: ['  WP 95% · Squarespace 90% · AI 92% · Webflow 85% · Shopify 80%'],
        projects: ['  15 3D Monuments: ST Tracker, Stopwatch, ChargePulse, LoanFlow...'],
        award: ['  Rising Star Award 2025 — Just Digital Gurus'],
        contact: ['  hello@shivrajsinh.in · @ShivrajsinhZala · github/shivrajsinhzala'],
      };
      const out = map[cmd] || [`! Unknown command "${cmd}". Try "help".`];
      this.terminalLines.push(...out);
    }
    this.terminalInput = '';
    this.redrawTerminal();
  }

  private redrawTerminal(): void {
    if (!this.terminalCtx || !this.terminalTex) return;
    drawTerminalScreen(this.terminalCtx, this.terminalLines, this.terminalInput, this.cursorVisible);
    this.terminalTex.needsUpdate = true;
  }

  private getNearestStation(p: number): number {
    let best = 0;
    let bestDist = Infinity;
    STATION_STOPS.forEach((s, i) => {
      const d = Math.abs(p - s);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  }

  private updateAtmosphere(p: number): void {
    // Paper (0..0.60) -> Dark Studio (0.66..0.90) -> Brutal Yellow (0.95..1.0)
    if (p < 0.6) {
      this.tmpColor.copy(COLOR_PAPER);
    } else if (p < 0.66) {
      this.tmpColor.copy(COLOR_PAPER).lerp(COLOR_BLACK, (p - 0.6) / 0.06);
    } else if (p < 0.9) {
      this.tmpColor.copy(COLOR_BLACK);
    } else if (p < 0.96) {
      this.tmpColor.copy(COLOR_BLACK).lerp(COLOR_YELLOW, (p - 0.9) / 0.06);
    } else {
      this.tmpColor.copy(COLOR_YELLOW);
    }

    this.currentBg.lerp(this.tmpColor, 0.09);
    (this.scene.background as THREE.Color).copy(this.currentBg);
    (this.scene.fog as THREE.FogExp2).color.copy(this.currentBg);

    const floorMat = this.floorMesh.material as THREE.MeshStandardMaterial;
    const targetOp = p > 0.62 && p < 0.92 ? 0.06 : 0.94;
    floorMat.opacity += (targetOp - floorMat.opacity) * 0.08;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('click', this.onCanvasClick);
  }

  private onResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.isPortrait = h > w;
    this.camera.fov = this.isPortrait ? 56 : 44;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isPortrait ? 1.6 : 2));
    this.setupCameraPaths();
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.isDragging = true;
    this.dragMoved = 0;
    this.dragStart = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent): void => {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (this.isDragging) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      this.dragMoved += Math.abs(dx) + Math.abs(dy);
      this.dragStart = { x: e.clientX, y: e.clientY };

      if (this.currentStation === 3) {
        this.trophySpinBoost += dx * 0.012;
      } else {
        this.targetOrbitOffset.x = Math.max(-2.6, Math.min(2.6, this.targetOrbitOffset.x - dx * 0.008));
        this.targetOrbitOffset.y = Math.max(-1.4, Math.min(1.6, this.targetOrbitOffset.y + dy * 0.006));
      }
    }

    // Raycast hover detection
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveTargets.map((t) => t.mesh), false);
    const nextHover = hits.length > 0 ? this.interactiveTargets.find((t) => t.mesh === hits[0].object) || null : null;

    if (nextHover !== this.hoveredTarget) {
      this.hoveredTarget = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
      this.callbacks.onHoverChange?.(nextHover ? nextHover.label : null);
    }
  };

  private onPointerUp = (): void => {
    this.isDragging = false;
  };

  private onCanvasClick = (): void => {
    if (this.dragMoved > 10) return;
    if (this.hoveredTarget) {
      this.hoveredTarget.onClick();
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    // Allow live keyboard typing directly onto the 3D CRT Monitor when at Station 4!
    if (this.currentStation === 4 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key === 'Enter') {
        this.runTerminalCommand(this.terminalInput);
        return;
      }
      if (e.key === 'Backspace') {
        this.terminalInput = this.terminalInput.slice(0, -1);
        this.redrawTerminal();
        return;
      }
      if (e.key.length === 1 && this.terminalInput.length < 24) {
        this.terminalInput += e.key;
        this.redrawTerminal();
        return;
      }
    }

    // Arrow keys navigate 3D Exhibition when at Station 1
    if (this.currentStation === 1) {
      if (e.key === 'ArrowRight') this.focusProject(this.activeProjectIndex + 1);
      if (e.key === 'ArrowLeft') this.focusProject(this.activeProjectIndex - 1);
    }
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();
    const m = this.reducedMotion ? 0.15 : 1;

    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * 0.075;
    this.smoothPointer.lerp(this.pointer, 0.08);

    // Gentle spring return on orbit drag when released
    if (!this.isDragging) {
      this.targetOrbitOffset.x *= 0.95;
      this.targetOrbitOffset.y *= 0.95;
    }
    this.orbitOffset.x += (this.targetOrbitOffset.x - this.orbitOffset.x) * 0.1;
    this.orbitOffset.y += (this.targetOrbitOffset.y - this.orbitOffset.y) * 0.1;

    const p = this.scrollProgress;
    this.updateAtmosphere(p);

    const nextStation = this.getNearestStation(p);
    if (nextStation !== this.currentStation) {
      this.currentStation = nextStation;
      this.callbacks.onStationChange?.(this.currentStation, this.activeProjectIndex);
    }

    // Fly camera cleanly along 3D spline + orbit + subtle pointer parallax
    this.camPosCurve.getPointAt(p, this.tmpPos);
    this.camLookCurve.getPointAt(p, this.tmpLook);

    const px = this.isPortrait ? 0.25 : 0.7;
    this.camera.position.x += (this.tmpPos.x + this.orbitOffset.x + this.smoothPointer.x * px - this.camera.position.x) * 0.085;
    this.camera.position.y += (this.tmpPos.y + this.orbitOffset.y + this.smoothPointer.y * px * 0.45 - this.camera.position.y) * 0.085;
    this.camera.position.z += (this.tmpPos.z - this.camera.position.z) * 0.085;

    this.currentLookAt.lerp(this.tmpLook, 0.085);
    this.camera.lookAt(this.currentLookAt);

    // Station 0 motion
    this.heroPortrait.position.y = (this.isPortrait ? 2.25 : 0.15) + Math.sin(t * 1.1) * 0.14 * m;
    this.heroBillboard.position.y = (this.isPortrait ? -1.1 : 0.1) + Math.cos(t * 0.9) * 0.08 * m;
    this.heroOrbiters.forEach((o, i) => {
      const a = t * o.speed * m + o.offset;
      o.mesh.position.set(Math.cos(a) * o.r, o.y + Math.sin(t * 1.2 + i) * 0.2 * m, Math.sin(a) * o.r * 0.55 - 1.2);
      o.mesh.rotation.x = t * 0.45 * m + i;
      o.mesh.rotation.y = t * 0.55 * m + i;
    });

    // Station 1 3D Exhibition Carousel rotation
    this.galleryRotY += (this.targetGalleryRotY - this.galleryRotY) * 0.085;
    this.galleryCarousel.rotation.y = this.galleryRotY;

    // Station 2 Craft Engine motion
    this.skillCore.rotation.y = t * 0.45 * m;
    this.skillCore.rotation.x = Math.sin(t * 0.6) * 0.2 * m;
    this.skillPillars.forEach((sp) => {
      const active = sp.index === this.activeSkillIndex;
      const targetY = active ? 0.42 : 0;
      sp.group.position.y += (targetY - sp.group.position.y) * 0.1;
      sp.ring.scale.setScalar(active ? 1.22 + Math.sin(t * 4) * 0.05 : 1);
    });

    // Station 3 Trophy motion
    if (this.trophyModel) {
      this.trophyModel.rotation.y = t * 0.55 * m + this.trophySpinBoost;
    }
    this.trophyRings.forEach((r, i) => {
      r.rotation.z = t * (0.35 + i * 0.16) * (i % 2 === 0 ? 1 : -1) * m;
    });

    // Station 4 3D Workstation CRT motion + live cursor blink
    this.terminalMonitorGroup.rotation.y = Math.sin(t * 0.5) * 0.08 * m + this.smoothPointer.x * 0.14;
    this.terminalShards.forEach((s, i) => {
      s.rotation.x = t * 0.7 * m + i;
      s.rotation.y = t * 0.5 * m + i;
    });
    if (t - this.lastBlinkToggle > 0.55) {
      this.lastBlinkToggle = t;
      this.cursorVisible = !this.cursorVisible;
      if (this.currentStation === 4) this.redrawTerminal();
    }

    // Station 5 Signal Plaza rings
    this.signalRings.forEach((r, i) => {
      r.rotation.x = t * (0.28 + i * 0.12) * (i % 2 === 0 ? 1 : -1) * m;
      r.rotation.y = t * (0.35 + i * 0.1) * m;
    });

    // Hover lift on interactive 3D objects
    this.interactiveTargets.forEach((item) => {
      const isHov = item === this.hoveredTarget;
      const targetS = isHov ? item.baseScale * 1.045 : item.baseScale;
      item.root.scale.x += (targetS - item.root.scale.x) * 0.12;
      item.root.scale.y += (targetS - item.root.scale.y) * 0.12;
      item.root.scale.z += (targetS - item.root.scale.z) * 0.12;
    });

    this.particles.rotation.y = t * 0.012 * m;

    this.renderer.render(this.scene, this.camera);

    // Telemetry
    this.frames++;
    const now = performance.now();
    if (now - this.lastFpsTick >= 350) {
      this.fps = Math.min(60, Math.round((this.frames * 1000) / (now - this.lastFpsTick)));
      this.frames = 0;
      this.lastFpsTick = now;
      this.callbacks.onTelemetry?.({
        z: Number(this.camera.position.z.toFixed(1)),
        fps: this.fps,
        station: this.currentStation,
      });
    }
  };

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.dispose();
  }
}
