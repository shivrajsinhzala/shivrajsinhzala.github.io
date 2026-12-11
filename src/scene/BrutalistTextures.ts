import * as THREE from 'three';
import { PROJECTS, SKILLS, CONTACTS, type ProjectItem, type SkillItem } from '../data/portfolio';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy = 8): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        ctx.fillText(remaining.length > 46 ? remaining.slice(0, 44) + '…' : remaining, x, curY);
        return curY + lineHeight;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/** 3D Graph-paper architectural floor texture */
export function createGraphPaperFloorTexture(aniso = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f8f7f4';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(10,10,10,0.08)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) {
    const p = i * 64;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(10,10,10,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = finalizeTexture(canvas, aniso);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 72);
  return tex;
}

/** ACT I: 3D Hero Title Monolith Billboard */
export function createHeroSignTexture(aniso = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1280, 760);

  // Paper background with brutal border
  ctx.fillStyle = '#f8f7f4';
  ctx.fillRect(0, 0, 1280, 760);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 1262, 742);

  // Pink top badge
  ctx.fillStyle = '#e00062';
  ctx.fillRect(56, 52, 540, 62);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 52, 540, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('FRONTEND DEVELOPER · 50+ WEBSITES', 78, 92);

  // Giant Bebas Neue Name
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '400 225px "Bebas Neue", sans-serif';
  ctx.fillText('SHIVRAJSINH', 52, 315);

  // Cyan ZALA box
  ctx.fillStyle = '#00f5ff';
  ctx.fillRect(56, 345, 420, 175);
  ctx.lineWidth = 10;
  ctx.strokeRect(56, 345, 420, 175);
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '400 185px "Bebas Neue", sans-serif';
  ctx.fillText('ZALA', 95, 495);

  // Yellow role stamp next to ZALA
  ctx.fillStyle = '#ffe900';
  ctx.fillRect(515, 365, 705, 145);
  ctx.lineWidth = 8;
  ctx.strokeRect(515, 365, 705, 145);
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillText('Just Digital Gurus · Rajkot, India', 548, 425);
  ctx.font = '400 25px "JetBrains Mono", monospace';
  ctx.fillText('WordPress · Squarespace · Webflow · Shopify · AI', 548, 476);

  // Bottom architectural footer line
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(56, 575, 1164, 120);
  ctx.fillStyle = '#ffe900';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText('SCROLL OR DRAG TO EXPLORE THIS 3D WORLD  ↓', 96, 646);

  return finalizeTexture(canvas, aniso);
}

/** ACT II: 3D Project Exhibition Plaque (under each 3D screenshot frame) */
export function createProjectPlaqueTexture(proj: ProjectItem, aniso = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 340);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 340);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 326);

  // Left accent strip
  ctx.fillStyle = proj.accent;
  ctx.fillRect(14, 14, 24, 312);

  // Index pill
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(62, 34, 130, 50);
  ctx.fillStyle = '#ffe900';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(`${proj.index}/${String(PROJECTS.length).padStart(2, '0')}`, 82, 68);

  if (proj.featured) {
    ctx.fillStyle = '#3D5AFE';
    ctx.fillRect(208, 34, 238, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('★ LATEST & BEST', 226, 67);
  }

  // Title
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '400 84px "Bebas Neue", sans-serif';
  ctx.fillText(proj.title.toUpperCase(), 62, 168);

  // Stack
  ctx.fillStyle = '#444444';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(proj.stack.toUpperCase(), 62, 214);

  // Summary
  ctx.fillStyle = '#222222';
  ctx.font = '500 24px "Space Grotesk", sans-serif';
  drawWrappedText(ctx, proj.summary, 62, 256, 690, 32, 2);

  // Clickable CTA badge printed on the 3D plaque
  const btn = proj.links[0];
  ctx.fillStyle = btn.bg;
  ctx.fillRect(775, 215, 206, 82);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 7;
  ctx.strokeRect(775, 215, 206, 82);
  ctx.fillStyle = btn.text;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${btn.label.toUpperCase()} ↗`, 878, 265);
  ctx.textAlign = 'left';

  return finalizeTexture(canvas, aniso);
}

/** ACT II Header Banner in 3D space */
export function createSectionArchTexture(
  eyebrow: string,
  title: string,
  subtitle: string,
  bg = '#0a0a0a',
  fg = '#ffe900',
  aniso = 8
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1280, 320);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 320);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1266, 306);

  ctx.fillStyle = fg;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(eyebrow.toUpperCase(), 54, 68);

  ctx.fillStyle = bg === '#0a0a0a' ? '#ffffff' : '#0a0a0a';
  ctx.font = '400 138px "Bebas Neue", sans-serif';
  ctx.fillText(title.toUpperCase(), 52, 202);

  ctx.fillStyle = fg;
  ctx.font = '500 30px "Space Grotesk", sans-serif';
  ctx.fillText(subtitle, 54, 268);

  return finalizeTexture(canvas, aniso);
}

/** ACT III: 3D Skill Pillar Face Label */
export function createSkillPillarTexture(skill: SkillItem, aniso = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 768);
  ctx.fillStyle = skill.color;
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 496, 752);

  const isDarkBg = skill.color === '#e00062' || skill.color === '#9d00ff';
  const ink = isDarkBg ? '#ffffff' : '#0a0a0a';

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(36, 36, 110, 62);
  ctx.fillStyle = '#ffe900';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(skill.num, 68, 79);

  ctx.fillStyle = ink;
  ctx.font = '400 164px "Bebas Neue", sans-serif';
  ctx.fillText(`${skill.level}%`, 36, 268);

  ctx.font = '400 76px "Bebas Neue", sans-serif';
  drawWrappedText(ctx, skill.name.toUpperCase(), 36, 366, 440, 74, 2);

  ctx.font = '700 26px "JetBrains Mono", monospace';
  drawWrappedText(ctx, skill.tagline, 36, 540, 440, 36, 3);

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(36, 668, 440, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('CLICK PILLAR FOR SPECS', 64, 706);

  return finalizeTexture(canvas, aniso);
}

/** ACT III: Floating 3D Dossier Board (updates dynamically when clicking any pillar) */
export function drawSkillDossier(ctx: CanvasRenderingContext2D, skill: SkillItem): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Header strip
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(14, 14, w - 28, 86);
  ctx.fillStyle = '#ffe900';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText(`CRAFT ENGINE // ${skill.num} · ${skill.name.toUpperCase()}`, 44, 68);

  ctx.fillStyle = skill.color;
  ctx.fillRect(44, 128, 220, 120);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 8;
  ctx.strokeRect(44, 128, 220, 120);

  const isDark = skill.color === '#e00062' || skill.color === '#9d00ff';
  ctx.fillStyle = isDark ? '#ffffff' : '#0a0a0a';
  ctx.font = '400 104px "Bebas Neue", sans-serif';
  ctx.fillText(`${skill.level}%`, 76, 222);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 36px "Space Grotesk", sans-serif';
  ctx.fillText(skill.tagline, 296, 175);

  ctx.fillStyle = '#333333';
  ctx.font = '500 28px "Space Grotesk", sans-serif';
  drawWrappedText(ctx, skill.details, 296, 224, w - 340, 38, 3);

  // Bottom credentials bar
  ctx.fillStyle = '#f0efe9';
  ctx.fillRect(44, 355, w - 88, 120);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 6;
  ctx.strokeRect(44, 355, w - 88, 120);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('WORK: Frontend Developer @ Just Digital Gurus (Feb 2025 – Present · 50+ Sites)', 68, 405);
  ctx.fillStyle = '#e00062';
  ctx.fillText('EDU : MCA (B H Gardi, GTU 2023–25)  ·  BCA (OMVVIM, Morbi 2020–23)', 68, 448);
}

/** ACT IV: Rising Star 2025 Engraved 3D Studio Plaque */
export function createAwardPlaqueTexture(aniso = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 640);
  ctx.fillStyle = '#0e0e0e';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 626);

  ctx.fillStyle = '#ffe900';
  ctx.fillRect(52, 48, 360, 56);
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('AWARD WINNER · 2025', 74, 85);

  ctx.fillStyle = '#ffffff';
  ctx.font = '400 132px "Bebas Neue", sans-serif';
  ctx.fillText('RISING STAR', 52, 232);
  ctx.fillStyle = '#00f5ff';
  ctx.fillText('2025', 600, 232);

  ctx.fillStyle = '#e5e5e5';
  ctx.font = '500 32px "Space Grotesk", sans-serif';
  drawWrappedText(
    ctx,
    'Awarded by Just Digital Gurus for outstanding frontend engineering, dedication, and shipping 50+ production client websites.',
    52,
    298,
    910,
    44,
    3
  );

  ctx.fillStyle = '#e00062';
  ctx.fillRect(52, 468, 10, 106);
  ctx.fillStyle = '#a3a3a3';
  ctx.font = '400 26px "JetBrains Mono", monospace';
  drawWrappedText(
    ctx,
    '"For demonstrating remarkable potential, dedication, and a strong commitment to excellence."',
    82,
    508,
    880,
    38,
    2
  );

  return finalizeTexture(canvas, aniso);
}

/** ACT V: Live 3D CRT Monitor Screen Texture (redrawn on every keypress!) */
export function drawTerminalScreen(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  currentInput: string,
  cursorVisible: boolean
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.fillStyle = '#07110c';
  ctx.fillRect(0, 0, w, h);

  // Scanlines
  ctx.fillStyle = 'rgba(0, 255, 136, 0.04)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  // Titlebar
  ctx.fillStyle = '#00ff88';
  ctx.fillRect(0, 0, w, 64);
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText('SZ://DEV — LIVE 3D WORKSTATION  [TYPE ON KEYBOARD]', 28, 42);

  // Terminal lines
  let y = 114;
  const visible = lines.slice(-11);
  visible.forEach((line) => {
    if (line.startsWith('>')) {
      ctx.fillStyle = '#00f5ff';
    } else if (line.startsWith('!')) {
      ctx.fillStyle = '#ffe900';
    } else {
      ctx.fillStyle = '#00ff88';
    }
    ctx.font = '400 26px "JetBrains Mono", monospace';
    ctx.fillText(line.slice(0, 62), 30, y);
    y += 42;
  });

  // Active input prompt
  ctx.fillStyle = '#ff006e';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const prompt = `shivrajsinh@3d ❯ ${currentInput}${cursorVisible ? '█' : ''}`;
  ctx.fillText(prompt, 30, h - 42);

  // Outer phosphor glow border
  ctx.strokeStyle = '#00ff88';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);
}

/** ACT VI: Physical 3D Clickable Contact Monolith Face */
export function createContactBlockTexture(
  contact: (typeof CONTACTS)[number],
  aniso = 8
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 768, 256);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 754, 242);

  // Left color block
  ctx.fillStyle = contact.accent;
  ctx.fillRect(14, 14, 28, 228);

  ctx.fillStyle = '#555555';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(contact.label.toUpperCase(), 64, 78);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 38px "Space Grotesk", sans-serif';
  ctx.fillText(contact.value, 64, 142);

  // Action pill
  ctx.fillStyle = contact.accent;
  ctx.fillRect(64, 168, 260, 56);
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 6;
  ctx.strokeRect(64, 168, 260, 56);
  ctx.fillStyle = contact.text;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`${contact.action.toUpperCase()} ↗`, 88, 204);

  return finalizeTexture(canvas, aniso);
}
