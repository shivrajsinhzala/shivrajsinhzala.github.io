import Lenis from 'lenis';
import { PROJECTS } from './data/portfolio';
import { TOOLS } from './data/tools';
import { isSoundMuted, playClick, playDrop, playKeycap, playPickup, playPop, playSuccess, toggleSoundMute } from './sound';

// ===== SMOOTH SCROLL (skipped for people who ask for reduced motion) =====
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis: Lenis | null = reduceMotion
  ? null
  : new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.4,
    });

if (lenis) {
  const raf = (time: number): void => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

// Run below-the-fold setup after the first paint so the page shows up sooner
function whenIdle(fn: () => void): void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 1200 });
  else setTimeout(fn, 120);
}

function scrollToTarget(target: HTMLElement | number, offset = 0, duration = 1.0): void {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration });
    return;
  }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top: y });
}

// ===== FLOATING NAV & SLIDING HIGHLIGHT =====
const navCenter = document.getElementById('nav-center');
const navHl = document.getElementById('nav-hl');
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
const copyBtn = document.getElementById('copy-email-btn')!;
const copyDesk = document.getElementById('copy-label-desk')!;
const copyMob = document.getElementById('copy-label-mob')!;
const soundBtn = document.getElementById('sound-toggle-btn');
const soundIcon = document.getElementById('sound-toggle-icon');

const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;

function syncSoundUi(): void {
  if (!soundIcon || !soundBtn) return;
  const m = isSoundMuted();
  soundIcon.innerHTML = m ? ICON_SOUND_OFF : ICON_SOUND_ON;
  soundBtn.style.backgroundColor = m ? '#f2f2f0' : '#ffe900';
  soundBtn.title = m ? 'Unmute sound effects' : 'Mute sound effects';
}
syncSoundUi();
soundBtn?.addEventListener('click', () => {
  toggleSoundMute();
  syncSoundUi();
});

function moveNavHighlight(activeLink: HTMLAnchorElement): void {
  if (!navCenter || !navHl) return;
  navHl.style.left = `${activeLink.offsetLeft}px`;
  navHl.style.width = `${activeLink.offsetWidth}px`;
  navLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
}

if (navLinks[0]) {
  setTimeout(() => moveNavHighlight(navLinks[0]), 80);
}
window.addEventListener('resize', () => {
  const active = navLinks.find((l) => l.classList.contains('is-active')) || navLinks[0];
  if (active) moveNavHighlight(active);
});

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    playClick();
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) scrollToTarget(target as HTMLElement, -20, 1.0);
      moveNavHighlight(link);
    }
  });
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('hello@shivrajsinh.in');
  } catch {
    // ignore
  }
  copyBtn.classList.add('is-ok');
  playSuccess();
  copyDesk.textContent = 'Copied ✓';
  copyMob.textContent = 'Copied ✓';
  setTimeout(() => {
    copyBtn.classList.remove('is-ok');
    copyDesk.textContent = 'Copy';
    copyMob.textContent = 'Copy email';
  }, 2000);
});

// ===== MOBILE MENU DRAWER (< 860px) =====
const mobMenuBtn = document.getElementById('mobile-menu-btn');
const mobMenuDrawer = document.getElementById('mobile-menu-drawer');
if (mobMenuBtn && mobMenuDrawer) {
  const setMobOpen = (open: boolean) => {
    mobMenuDrawer.classList.toggle('is-open', open);
    mobMenuBtn.setAttribute('aria-expanded', String(open));
    const icon = document.getElementById('mobile-menu-icon');
    if (icon) {
      icon.innerHTML = open
        ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
        : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
    }
  };
  mobMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playClick();
    setMobOpen(!mobMenuDrawer.classList.contains('is-open'));
  });
  mobMenuDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      playClick();
      setMobOpen(false);
    });
  });
  document.addEventListener('click', (e) => {
    if (mobMenuDrawer.classList.contains('is-open') && !mobMenuDrawer.contains(e.target as Node) && !mobMenuBtn.contains(e.target as Node)) {
      setMobOpen(false);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMobOpen(false);
  });
}

// ===== HERO INTERACTIONS: 3D KEYCAP + WAVING HAND + 3D TILT =====
const keycapBtn = document.getElementById('keycap-hit');
const heroStage = document.getElementById('hero-stage');
const portraitCard = document.getElementById('portrait-card');
const heroChai = document.getElementById('hero-chai');

keycapBtn?.addEventListener('click', () => {
  playKeycap();
  keycapBtn.classList.add('is-pressed');
  setTimeout(() => keycapBtn.classList.remove('is-pressed'), 260);
  if (heroStage) {
    const sparks = ['50+ Sites', 'Fast!', '☕ Coffee', '★ 2025'];
    sparks.forEach((txt, i) => {
      const s = document.createElement('span');
      s.textContent = txt;
      s.className =
        'font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-[#141414] bg-[#ffe900] text-[#141414] absolute pointer-events-none z-30';
      s.style.left = '12px';
      s.style.top = '-8px';
      s.style.transition = 'transform 0.7s cubic-bezier(.2,.8,.2,1), opacity 0.7s ease';
      heroStage.appendChild(s);
      requestAnimationFrame(() => {
        const dx = (i - 1.5) * 48;
        const dy = -52 - Math.random() * 34;
        s.style.transform = `translate(${dx}px, ${dy}px) rotate(${(i - 1.5) * 12}deg)`;
        s.style.opacity = '0';
      });
      setTimeout(() => s.remove(), 750);
    });
  }
});

const waveBubble = document.getElementById('wave-bubble');
const waveText = document.getElementById('wave-text');
const GREETINGS = ["Hi, I'm Shivraj", 'From Rajkot 🇮🇳', '50+ sites built', 'Coffee & Chai ☕'];
let greetIdx = 0;
waveBubble?.addEventListener('click', () => {
  playPop();
  greetIdx = (greetIdx + 1) % GREETINGS.length;
  if (waveText) waveText.textContent = GREETINGS[greetIdx];
});

// ===== FLOATING POP BUBBLE HELPER (FOR ALL CLICKABLE DECORATIONS!) =====
function spawnPopBubble(anchor: HTMLElement, text: string, bg = '#ffe900', fg = '#141414'): void {
  playPop();
  // Placed in page coordinates (not fixed to the screen) so it scrolls away with the item
  const rect = anchor.getBoundingClientRect();
  const b = document.createElement('div');
  b.textContent = text;
  b.style.position = 'absolute';
  b.style.left = '0px';
  b.style.top = `${window.scrollY + Math.max(60, rect.top - 10)}px`;
  b.style.maxWidth = 'min(340px, calc(100vw - 24px))';
  b.style.textAlign = 'center';
  b.style.lineHeight = '1.35';
  b.style.transform = 'translate(-50%, 0) scale(0.85)';
  b.style.background = bg;
  b.style.color = fg;
  b.style.border = '2px solid #141414';
  b.style.boxShadow = '0 4px 0 #141414';
  b.style.borderRadius = '999px';
  b.style.padding = '5px 12px';
  b.style.fontFamily = 'var(--mono)';
  b.style.fontSize = '11px';
  b.style.fontWeight = '700';
  b.style.whiteSpace = 'normal';
  b.style.width = 'max-content';
  b.style.zIndex = '9999';
  b.style.pointerEvents = 'none';
  b.style.transition = 'transform 0.55s cubic-bezier(.3,1.5,.5,1), opacity 0.45s ease';
  document.body.appendChild(b);
  // Keep the whole pill on screen horizontally
  const half = b.offsetWidth / 2;
  const centre = Math.max(12 + half, Math.min(document.documentElement.clientWidth - 12 - half, rect.left + rect.width / 2));
  b.style.left = `${window.scrollX + centre}px`;

  requestAnimationFrame(() => {
    b.style.transform = 'translate(-50%, -28px) scale(1)';
  });
  setTimeout(() => {
    b.style.opacity = '0';
    b.style.transform = 'translate(-50%, -44px) scale(0.95)';
  }, 1500);
  setTimeout(() => b.remove(), 2000);
  spawnConfettiBurst(anchor, 8);
}

// ===== BURST CONFETTI HELPER =====
const CONFETTI_COLORS = ['#ffe900', '#00f5ff', '#aadf37', '#e00062', '#1f3dff', '#ffffff'];
function spawnConfettiBurst(anchor: HTMLElement, count = 8): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = anchor.getBoundingClientRect();
  const cx = window.scrollX + Math.min(window.innerWidth - 20, Math.max(20, rect.left + rect.width / 2));
  const cy = window.scrollY + Math.min(window.innerHeight - 20, Math.max(20, rect.top + rect.height / 2));

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    const size = 6 + (i % 3) * 2;
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const dist = 34 + Math.random() * 44;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist - 18);
    const rot = Math.round((Math.random() - 0.5) * 320);

    piece.className = `sz-confetti ${i % 2 === 0 ? 'rounded-full' : 'rounded-[2px]'}`;
    piece.style.width = `${size}px`;
    piece.style.height = `${size}px`;
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.opacity = '1';
    piece.style.transform = 'translate(-50%, -50%) scale(0.5)';
    document.body.appendChild(piece);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        piece.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(1)`;
        piece.style.opacity = '0';
      });
    });
    setTimeout(() => piece.remove(), 750);
  }
}

// Clickable Hero Coffee & Chai Cup
let chaiCount = 0;
heroChai?.addEventListener('click', () => {
  chaiCount++;
  heroChai.style.transform = 'translateY(-14px) rotate(-14deg) scale(1.16)';
  setTimeout(() => {
    heroChai.style.transform = '';
  }, 320);
  const drink = chaiCount % 2 === 1 ? 'Espresso Coffee' : 'Masala Chai';
  spawnPopBubble(heroChai, `☕ +${chaiCount} ${drink}!`, '#ffe900', '#141414');
});

// Hero avatar: two 3D cartoon versions. A click shows the next one, and it also
// changes quietly while the hero is off screen or the tab is in the background.
const AVATARS = ['toy', 'clay'];
let avatarIdx = 0;
const portraitImg = document.getElementById('portrait-img') as HTMLImageElement | null;
function avatarSrcset(name: string): string {
  return `/assets/images/hero-avatar-${name}-420.webp?v=1 420w, /assets/images/hero-avatar-${name}.webp?v=1 640w`;
}
function nextAvatar(): void {
  if (!portraitImg) return;
  avatarIdx = (avatarIdx + 1) % AVATARS.length;
  const name = AVATARS[avatarIdx];
  portraitImg.srcset = avatarSrcset(name);
  portraitImg.src = `/assets/images/hero-avatar-${name}.webp?v=1`;
}
if (portraitImg) {
  // Warm the cache so a swap never shows a blank card
  whenIdle(() => {
    AVATARS.slice(1).forEach((name) => {
      const pre = new Image();
      pre.sizes = portraitImg.sizes;
      pre.srcset = avatarSrcset(name);
    });
  });
  let heroSeen: boolean | null = null; // null until the first check, which only records state
  new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    // The intro animation can briefly report the card as off screen, so ignore the first moments
    if (heroSeen && !visible && performance.now() > 1500) nextAvatar();
    heroSeen = visible;
  }).observe(portraitImg);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && performance.now() > 1500) nextAvatar();
  });
}

// Clickable Hero Portrait Card
const PORTRAIT_BADGES = ['Rising Star 2025 ★', '50+ Websites Built', 'Rajkot, India 🇮🇳'];
let badgeIdx = 0;
const portraitCornerBadge = document.getElementById('portrait-corner-badge');
portraitCard?.addEventListener('click', () => {
  playClick();
  if (portraitCornerBadge) {
    portraitCornerBadge.classList.remove('hidden');
    portraitCornerBadge.textContent = PORTRAIT_BADGES[badgeIdx % PORTRAIT_BADGES.length];
    badgeIdx++;
  }
  spawnConfettiBurst(portraitCard, 10);
  setTimeout(nextAvatar, 120);
  portraitCard.style.transform = 'scale(0.97) rotate(-2deg)';
  setTimeout(() => {
    portraitCard.style.transform = '';
  }, 260);
});

// Clickable Hero Headline + Section Stickers + Credential & Proof Cards
const heroHeadline = document.querySelector<HTMLElement>('#hero-section h1, main h1');
if (heroHeadline) {
  heroHeadline.style.cursor = 'pointer';
  heroHeadline.addEventListener('click', () => {
    heroHeadline.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
    heroHeadline.style.transform = 'scale(0.98) rotate(-0.6deg)';
    setTimeout(() => {
      heroHeadline.style.transform = '';
    }, 320);
    spawnPopBubble(heroHeadline, '✨ Built in Rajkot · Loved worldwide!', '#ffe900', '#141414');
  });
}

document.querySelectorAll<HTMLElement>('section .sticker-pill').forEach((pill) => {
  pill.style.cursor = 'pointer';
  pill.addEventListener('click', () => {
    pill.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
    pill.style.transform = 'scale(1.12) rotate(3deg)';
    setTimeout(() => {
      pill.style.transform = '';
    }, 280);
    spawnPopBubble(pill, `✦ ${pill.textContent?.trim()}!`, '#ffe900', '#141414');
  });
});

const CREDENTIAL_POPS = [
  '💼 2+ yrs experience · 50+ client sites!',
  '🎓 MCA (GTU) & BCA Graduate!',
  '🌐 Fluent in English, Gujarati & Hindi!',
];
document.querySelectorAll<HTMLElement>('.tactile-card').forEach((card, idx) => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    card.style.transform = 'translateY(3px) scale(0.985)';
    setTimeout(() => {
      card.style.transform = '';
    }, 240);
    spawnPopBubble(card, CREDENTIAL_POPS[idx % CREDENTIAL_POPS.length], '#00f5ff', '#141414');
  });
});

document.querySelectorAll<HTMLElement>('#proof article').forEach((card, idx) => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    card.style.transform = 'translateY(3px) scale(0.988)';
    setTimeout(() => {
      card.style.transform = '';
    }, 240);
    spawnPopBubble(
      card,
      idx === 0 ? '📊 Real Google Search Console metrics!' : '⚡ Verified 100/100 PageSpeed score!',
      '#aadf37',
      '#141414'
    );
  });
});

// Clickable Bio Inline Pills
document.querySelectorAll<HTMLElement>('.bio-pill').forEach((pill) => {
  pill.style.cursor = 'pointer';
  pill.addEventListener('click', (e) => {
    if (pill.tagName.toLowerCase() === 'a') return;
    e.preventDefault();
    const label = pill.textContent?.trim() || '';
    const map: Record<string, string> = {
      Rajkot: '📍 22.3039° N, 70.8022° E',
      listen: '👂 Your goals come first!',
      design: '🎨 Clean, zero-template UI!',
      launch: '🚀 Live & fast worldwide!',
      '50+ live websites': '🎉 50+ happy launches!',
    };
    spawnPopBubble(pill, map[label] || `✦ ${label}!`, '#ffe900', '#141414');
  });
});

// Clickable Marquee Pills
document.querySelectorAll<HTMLElement>('.marquee-track .sticker-pill').forEach((pill) => {
  pill.style.cursor = 'pointer';
  pill.addEventListener('click', () => {
    spawnPopBubble(pill, `✓ Ask me about ${pill.textContent?.trim()}!`, '#141414', '#ffe900');
  });
});

// Clickable Peeking Cyan Mascot
const mascotHit = document.getElementById('mascot-hit');
const MASCOT_LINES = ['Beep boop! Try the terminal 🤖', 'Built with ☕ & love!', '50+ sites & counting! 🚀', 'Psst… type "secrets" inside!'];
let mascotIdx = 0;
mascotHit?.addEventListener('click', () => {
  mascotHit.style.transform = 'translateY(-18px) rotate(8deg) scale(1.12)';
  setTimeout(() => {
    mascotHit.style.transform = '';
  }, 340);
  spawnPopBubble(mascotHit, MASCOT_LINES[mascotIdx % MASCOT_LINES.length], '#00f5ff', '#141414');
  mascotIdx++;
});

// Clickable Footer Keycap -> Wave across "Shivrajsinh" letters!
document.getElementById('footer-keycap-btn')?.addEventListener('click', (e) => {
  playKeycap();
  const chars = document.querySelectorAll<HTMLElement>('.mega-char');
  chars.forEach((ch, idx) => {
    setTimeout(() => {
      ch.style.transform = 'translateY(-22px) rotate(-8deg)';
      ch.style.color = '#ffe900';
      setTimeout(() => {
        ch.style.transform = '';
        ch.style.color = '';
      }, 360);
    }, idx * 55);
  });
  spawnPopBubble(e.currentTarget as HTMLElement, '✨ Wave!', '#ffe900', '#141414');
});

// Clickable decorative 3D accents (Chess Knight, Sunglasses, etc.)
document.querySelectorAll<HTMLElement>('.deco-pop-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.style.transform = 'scale(1.18) rotate(-10deg)';
    setTimeout(() => {
      btn.style.transform = '';
    }, 280);
    spawnPopBubble(btn, btn.dataset.decoPop || '✨', '#ffe900', '#141414');
  });
});

// Clickable Timezone Cards (toggle 12h/24h + greeting!)
let use12Hour = false;
document.querySelectorAll<HTMLElement>('.tz-card').forEach((card) => {
  card.addEventListener('click', () => {
    use12Hour = !use12Hour;
    updateClocks();
    spawnPopBubble(card, card.dataset.cityGreet || 'Hello!', '#ffe900', '#141414');
  });
});

const heroFlankItems = Array.from(document.querySelectorAll<HTMLElement>('.hero-flank-item'));
let pointerNX = 0;
let pointerNY = 0;
let hasPointerMoved = false;

function updateHeroParallax(): void {
  if (reduceMotion) return;
  const scrollFactor = Math.min(1.5, window.scrollY / Math.max(420, window.innerHeight));
  heroFlankItems.forEach((el) => {
    const depth = Number(el.dataset.parallax || '12');
    const mx = hasPointerMoved ? pointerNX * depth : 0;
    const my = hasPointerMoved ? pointerNY * depth * 0.8 : 0;
    const sy = -scrollFactor * depth * 1.9;
    el.style.translate = `${Math.round(mx)}px ${Math.round(my + sy)}px`;
  });
  if (heroChai) {
    const mx = hasPointerMoved ? -pointerNX * 14 : 0;
    const my = hasPointerMoved ? -pointerNY * 10 : 0;
    const sy = -scrollFactor * 20;
    heroChai.style.translate = `${Math.round(mx)}px ${Math.round(my + sy)}px`;
  }
}

if (!reduceMotion && window.matchMedia('(pointer: fine)').matches && portraitCard) {
  let pointerFrame = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      pointerNX = e.clientX / window.innerWidth - 0.5;
      pointerNY = e.clientY / window.innerHeight - 0.5;
      hasPointerMoved = true;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        // Only tilt while the hero is on screen; no point animating it off screen
        if (window.scrollY < window.innerHeight * 1.2) {
          portraitCard.style.transform = `rotateY(${pointerNX * 9}deg) rotateX(${-pointerNY * 7}deg)`;
          updateHeroParallax();
        }
      });
    },
    { passive: true }
  );
}

// ===== LAZY-LOAD 3D MODEL-VIEWER ONLY WHEN SCROLLED NEAR (FAST INITIAL LOAD!) =====
const trophySlot = document.getElementById('trophy-slot');
let modelViewerLoaded = false;
if (trophySlot) {
  const mvObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && !modelViewerLoaded) {
        modelViewerLoaded = true;
        mvObserver.disconnect();
        (window as unknown as Record<string, unknown>).ModelViewerElement = {
          meshoptDecoderLocation: 'https://cdn.jsdelivr.net/npm/meshoptimizer/meshopt_decoder.js',
        };
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
        document.head.appendChild(script);

        trophySlot.innerHTML = `
          <model-viewer
            src="/assets/models/rising-star-award.glb"
            alt="Rising Star Award 2025 3D Trophy"
            auto-rotate
            auto-rotate-delay="1500"
            camera-controls
            disable-zoom
            disable-pan
            camera-orbit="90deg 76deg auto"
            min-camera-orbit="55deg 62deg auto"
            max-camera-orbit="125deg 92deg auto"
            shadow-intensity="1"
            interaction-prompt="none"
            class="w-full h-full outline-none"
          ></model-viewer>`;
      }
    },
    { rootMargin: '300px' }
  );
  mvObserver.observe(trophySlot);
}

// ===== SCROLL CHOREOGRAPHY (BIO + 5-STEP PROCESS + NAV) =====
const bioLines = Array.from(document.querySelectorAll<HTMLElement>('.bio-line'));
const processRunway = document.getElementById('process')!;
const processSteps = Array.from(document.querySelectorAll<HTMLButtonElement>('.step-pill'));
const processSpinKeycap = document.getElementById('process-spin-keycap');
const mockupStatusBar = document.getElementById('mockup-status-bar')!;
const mockupBadge = document.getElementById('mockup-badge')!;
const processNotes = Array.from(document.querySelectorAll<HTMLElement>('.torn-note'));
const scanBeam = document.getElementById('scan-beam')!;
const polishedUiLayer = document.getElementById('polished-ui-layer')!;
const shipPrCard = document.getElementById('ship-pr-card')!;

let currentProcessStep = -1;

const STEP_META = [
  { status: 'yourbusiness.com · Step 01 / Understanding Your Goals', badge: '6 ideas' },
  { status: 'yourbusiness.com · Step 02 / Focusing on What Works', badge: '4 kept' },
  { status: 'yourbusiness.com · Step 03 / Designing & Building', badge: 'Building' },
  { status: 'yourbusiness.com · Step 04 / Launching Live', badge: 'Live ✓' },
  { status: 'yourbusiness.com · Step 05 / Real Business Results', badge: '99 Speed' },
];

function applyProcessStep(step: number): void {
  if (step === currentProcessStep) return;
  currentProcessStep = step;

  processSteps.forEach((btn, i) => btn.classList.toggle('is-active', i === step));
  mockupStatusBar.textContent = STEP_META[step].status;
  mockupBadge.textContent = STEP_META[step].badge;
  const mobileCounter = document.getElementById('process-mobile-counter');
  if (mobileCounter) mobileCounter.textContent = `Step ${step + 1} of 5`;

  processNotes.forEach((note) => {
    const keep = note.dataset.keep === 'true';
    const metric = note.querySelector('.note-metric');
    note.classList.toggle('is-cut', step >= 1 && !keep);
    note.classList.toggle('is-kept', step >= 1 && keep);
    if (metric) metric.classList.toggle('hidden', step !== 4);
  });

  if (step === 2) {
    scanBeam.style.opacity = '1';
    scanBeam.style.left = '100%';
    polishedUiLayer.style.clipPath = 'inset(0 0% 0 0)';
    shipPrCard.style.opacity = '0';
    shipPrCard.style.transform = 'translateY(10px)';
  } else if (step === 3) {
    scanBeam.style.opacity = '0';
    polishedUiLayer.style.clipPath = 'inset(0 0% 0 0)';
    shipPrCard.style.opacity = '1';
    shipPrCard.style.transform = 'translateY(0)';
  } else {
    scanBeam.style.opacity = '0';
    scanBeam.style.left = '0%';
    polishedUiLayer.style.clipPath = 'inset(0 100% 0 0)';
    shipPrCard.style.opacity = '0';
    shipPrCard.style.transform = 'translateY(10px)';
  }
}

processSteps.forEach((btn) => {
  btn.addEventListener('click', () => {
    playClick();
    const s = Number(btn.dataset.step || '0');
    applyProcessStep(s);
    if (window.innerWidth >= 1024) {
      const rect = processRunway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const maxOffset = Math.max(1, processRunway.offsetHeight - window.innerHeight);
      scrollToTarget(runwayTop + (s / 4.2) * maxOffset, 0, 0.7);
    }
  });
});

document.getElementById('process-prev-mobile')?.addEventListener('click', () => {
  playClick();
  applyProcessStep((currentProcessStep + 4) % 5);
});
document.getElementById('process-next-mobile')?.addEventListener('click', () => {
  playClick();
  applyProcessStep((currentProcessStep + 1) % 5);
});

// Clickable Process Spinning Keycap (advances step!)
processSpinKeycap?.addEventListener('click', () => {
  const next = (currentProcessStep + 1) % 5;
  applyProcessStep(next);
  spawnPopBubble(processSpinKeycap, `Step 0${next + 1} ✓`, '#ffe900', '#141414');
});

function getSectionProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const total = Math.max(1, el.offsetHeight - window.innerHeight);
  return Math.max(0, Math.min(1, -rect.top / total));
}

const sectionIds = ['about', 'process', 'craft', 'work', 'play'];

function onScrollUpdate(): void {
  updateHeroParallax();

  // Bio lines light up on scroll down and reverse cleanly when scrolling back up
  bioLines.forEach((line) => {
    const r = line.getBoundingClientRect();
    const active = r.top < window.innerHeight * 0.78 && r.bottom > window.innerHeight * 0.06;
    line.classList.toggle('is-lit', active);
  });

  // Process background tint + 5-step scrub (sticky scroll on desktop >= 1024px; interactive tabs on mobile)
  const procRect = processRunway.getBoundingClientRect();
  const inProcess = procRect.top < window.innerHeight * 0.45 && procRect.bottom > window.innerHeight * 0.45;
  document.body.classList.toggle('bg-tint', inProcess);

  if (window.innerWidth >= 1024) {
    const pp = getSectionProgress(processRunway);
    if (processSpinKeycap) {
      processSpinKeycap.style.transform = `rotate(${pp * 360}deg)`;
    }
    const stepIdx = Math.min(4, Math.floor(pp * 5));
    applyProcessStep(stepIdx);
  } else if (currentProcessStep < 0) {
    applyProcessStep(0);
  }

  // Active nav link
  let activeId = 'about';
  for (const id of sectionIds) {
    const sec = document.getElementById(id);
    if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      activeId = id;
    }
  }
  const match = navLinks.find((l) => l.dataset.nav === activeId);
  if (match && !match.classList.contains('is-active')) {
    moveNavHighlight(match);
  }
}

let scrollFrame = 0;
window.addEventListener(
  'scroll',
  () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      onScrollUpdate();
    });
  },
  { passive: true }
);
window.addEventListener('resize', onScrollUpdate);
applyProcessStep(0);
onScrollUpdate();

// ===== BENTO INTERACTIONS =====
// 01: Websites / Custom Apps switcher + diagonal spring tilt
const stackModeTitle = document.getElementById('stack-mode-title')!;
const stackModeDesc = document.getElementById('stack-mode-desc')!;
const stackMarqueeTilt = document.getElementById('stack-marquee-tilt');
document.querySelectorAll<HTMLButtonElement>('.stack-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playClick();
    document.querySelectorAll<HTMLButtonElement>('.stack-mode-btn').forEach((b) => {
      b.classList.remove('bg-[#141414]', 'text-white');
      b.classList.add('text-[#141414]');
    });
    btn.classList.add('bg-[#141414]', 'text-white');
    btn.classList.remove('text-[#141414]');

    if (btn.dataset.mode === 'code') {
      if (stackMarqueeTilt) stackMarqueeTilt.style.transform = 'rotate(8deg)';
      stackModeTitle.textContent = 'Custom Interactive Web Apps';
      stackModeDesc.textContent =
        'Fast custom web tools, live transit trackers, booking directories, and smooth animated experiences tailored from scratch.';
    } else {
      if (stackMarqueeTilt) stackMarqueeTilt.style.transform = 'rotate(-8deg)';
      stackModeTitle.textContent = 'Business Websites & Online Stores';
      stackModeDesc.textContent =
        'Clean, easy-to-update WordPress, Squarespace, Webflow, and Shopify stores built to rank on Google and turn visitors into customers.';
    }
  });
});

// 03: Sketch -> Build -> Live rich tactile mini-site morph
const dcsStage = document.getElementById('dcs-stage')!;
const DCS_VIEWS: Record<string, string> = {
  design: `
    <div class="w-full relative rounded-xl p-3 bg-[#f7f8ff] border border-[#d6dcff]">
      <div class="flex items-center justify-between mb-2.5">
        <span class="font-mono-code text-[10px] font-bold text-[#1f3dff]">WIREFRAME · 3-COLUMN LAYOUT</span>
        <span class="bg-[#e00062] text-white font-mono-code text-[10px] font-bold px-2 py-0.5 rounded-full shadow-[0_2px_0_#141414]">↖ Shivraj</span>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-lg border-2 border-dashed border-[#1f3dff]/70 bg-white p-2 space-y-1.5">
          <div class="h-2 w-10 bg-[#dbe2ff] rounded"></div>
          <div class="h-5 w-full bg-[#eef1ff] rounded"></div>
          <div class="h-2 w-8 bg-[#dbe2ff] rounded"></div>
        </div>
        <div class="rounded-lg border-2 border-[#1f3dff] bg-[#eef2ff] p-2 space-y-1.5 shadow-[0_3px_0_#1f3dff]">
          <div class="h-2 w-10 bg-[#1f3dff]/40 rounded"></div>
          <div class="h-5 w-full bg-[#1f3dff]/20 rounded"></div>
          <div class="h-2 w-12 bg-[#1f3dff]/50 rounded"></div>
        </div>
        <div class="rounded-lg border-2 border-dashed border-[#1f3dff]/70 bg-white p-2 space-y-1.5">
          <div class="h-2 w-10 bg-[#dbe2ff] rounded"></div>
          <div class="h-5 w-full bg-[#eef1ff] rounded"></div>
          <div class="h-2 w-8 bg-[#dbe2ff] rounded"></div>
        </div>
      </div>
    </div>`,
  code: `
    <div class="w-full relative rounded-xl p-3 bg-[#fafaf8] border-2 border-[#141414]">
      <div class="flex items-center justify-between mb-2.5">
        <span class="font-mono-code text-[10px] font-bold text-[#141414]">BRAND COLORS &amp; MOTION APPLIED</span>
        <span class="bg-[#ffe900] text-[#141414] border border-[#141414] font-mono-code text-[10px] font-bold px-2 py-0.5 rounded-full">Styling</span>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-lg border-2 border-[#141414] bg-white p-2 space-y-1">
          <div class="font-mono-code text-[9px] text-[#6e6e68]">BASIC</div>
          <div class="font-display font-bold text-sm text-[#141414]">Fast</div>
          <div class="h-3 rounded-full bg-[#f2f2f0] border border-[#141414]"></div>
        </div>
        <div class="rounded-lg border-2 border-[#141414] bg-[#ffe900] p-2 space-y-1 shadow-[0_3px_0_#141414] -translate-y-0.5">
          <div class="font-mono-code text-[9px] font-bold text-[#141414]">POPULAR</div>
          <div class="font-display font-bold text-sm text-[#141414]">Custom</div>
          <div class="h-3 rounded-full bg-[#141414]"></div>
        </div>
        <div class="rounded-lg border-2 border-[#141414] bg-[#00f5ff] p-2 space-y-1">
          <div class="font-mono-code text-[9px] font-bold text-[#141414]">SCALE</div>
          <div class="font-display font-bold text-sm text-[#141414]">Store</div>
          <div class="h-3 rounded-full bg-white border border-[#141414]"></div>
        </div>
      </div>
    </div>`,
  ship: `
    <div class="w-full relative rounded-xl overflow-hidden border-2 border-[#141414] bg-white shadow-[0_4px_0_#141414]">
      <div class="flex items-center justify-between px-3 py-1.5 bg-[#f2f2f0] border-b-2 border-[#141414]">
        <div class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-[#ff5f57]"></span>
          <span class="w-2 h-2 rounded-full bg-[#febc2e]"></span>
          <span class="w-2 h-2 rounded-full bg-[#28c840]"></span>
        </div>
        <span class="font-mono-code text-[10px] text-[#444440]">🔒 yourbrand.com</span>
        <span class="inline-flex items-center gap-1 font-mono-code text-[9px] font-bold text-[#15803d]">
          <span class="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse"></span> LIVE
        </span>
      </div>
      <div class="p-3 flex items-center justify-between gap-3">
        <div>
          <div class="font-display font-bold text-base text-[#141414]">Launched &amp; Ready!</div>
          <div class="text-[11px] text-[#575752] mt-0.5">99/100 Speed · Mobile Perfect · Google Ready</div>
        </div>
        <span class="bg-[#aadf37] text-[#141414] border-2 border-[#141414] rounded-full px-3 py-1 font-mono-code text-[10px] font-bold shadow-[0_2px_0_#141414] flex-shrink-0">
          ✓ Live
        </span>
      </div>
    </div>`,
};

function setDcsView(key: string): void {
  dcsStage.innerHTML = DCS_VIEWS[key] || DCS_VIEWS.design;
  document.querySelectorAll<HTMLButtonElement>('.dcs-btn').forEach((b) => {
    const active = b.dataset.dcs === key;
    b.classList.toggle('bg-[#141414]', active);
    b.classList.toggle('text-white', active);
    b.classList.toggle('text-[#141414]', !active);
  });
}
document.querySelectorAll<HTMLButtonElement>('.dcs-btn').forEach((b) => {
  b.addEventListener('click', () => setDcsView(b.dataset.dcs || 'design'));
});
setDcsView('design');

// 04: Tactile "Hold to launch" button
const holdBtn = document.getElementById('hold-ship-btn')!;
const holdLabel = document.getElementById('hold-ship-label')!;
const holdProgress = document.getElementById('hold-progress')!;
const holdStatus = document.getElementById('hold-status')!;
let holdRaf = 0;
let holdStart = 0;
const HOLD_MS = 850;

function resetHold(): void {
  cancelAnimationFrame(holdRaf);
  holdStart = 0;
  holdProgress.style.width = '0%';
}

function tickHold(): void {
  const pct = Math.min(100, ((performance.now() - holdStart) / HOLD_MS) * 100);
  holdProgress.style.width = `${pct}%`;
  if (pct >= 100) {
    holdBtn.classList.remove('is-dark');
    holdBtn.classList.add('is-ok');
    playSuccess();
    spawnConfettiBurst(holdBtn, 14);
    spawnPopBubble(holdBtn, '🚀 Boom — Your Site Is Live!', '#aadf37', '#141414');
    holdLabel.textContent = 'Launched Live ✓';
    holdStatus.textContent = 'ready for visitors!';
    setTimeout(() => {
      holdBtn.classList.remove('is-ok');
      holdBtn.classList.add('is-dark');
      holdLabel.textContent = 'Hold to launch';
      holdStatus.textContent = 'press & hold';
      holdProgress.style.width = '0%';
    }, 2200);
    return;
  }
  holdRaf = requestAnimationFrame(tickHold);
}

holdBtn.addEventListener('pointerdown', () => {
  cancelAnimationFrame(holdRaf);
  holdStart = performance.now();
  holdStatus.textContent = 'launching…';
  holdRaf = requestAnimationFrame(tickHold);
});
holdBtn.addEventListener('pointerup', resetHold);
holdBtn.addEventListener('pointerleave', resetHold);
holdBtn.addEventListener('pointercancel', resetHold);
holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());

// ===== SCROLL-TRIGGERED BI-DIRECTIONAL POP REVEALS =====
const revealObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
            } else if (entry.boundingClientRect.top > 0) {
              // Only reset cards that leave through the bottom. Resetting at the top edge
              // slides them back into view, which re-triggers them and makes them jiggle.
              entry.target.classList.remove('is-in');
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px -28px 0px' }
      )
    : null;

function initScrollReveals(): void {
  const targets = document.querySelectorAll<HTMLElement>(
    'section h2, #craft .grid > div, .tactile-card, #work-grid .work-card, #proof .deco-pop-btn, #proof article, .tz-card, #knoll-stage, .mascot-drawer'
  );
  targets.forEach((el, idx) => {
    if (el.dataset.revealReady) return;
    el.dataset.revealReady = '1';
    el.classList.add('scroll-pop');
    el.style.setProperty('--pop-delay', `${(idx % 4) * 60}ms`);
    const rect = el.getBoundingClientRect();
    if (!revealObserver) {
      el.classList.add('is-in');
    } else {
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        el.classList.add('is-in');
      }
      revealObserver.observe(el);
    }
  });
}

// ===== SELECTED WORK GRID =====
const workGrid = document.getElementById('work-grid')!;
const toggleProjectsBtn = document.getElementById('toggle-all-projects')!;
let showAllProjects = false;

function renderProjects(): void {
  const list = showAllProjects ? PROJECTS : PROJECTS.slice(0, 6);
  workGrid.innerHTML = list
    .map(
      (p) => `
    <article data-project-title="${p.title.replace(/"/g, '&quot;')}" class="work-card group rounded-2xl bg-white border-2 border-[#141414] overflow-hidden shadow-[0_6px_0_#141414] hover:shadow-[0_10px_0_#141414] flex flex-col cursor-pointer">
      <div class="aspect-[16/10] w-full overflow-hidden border-b-2 border-[#141414] relative" style="background:${p.accent}">
        <img src="${p.image}" alt="${p.title}" loading="lazy" width="512" height="320" class="w-full h-full ${p.image.includes('projects-3d') ? 'object-cover' : 'object-contain'} group-hover:scale-105 transition-transform duration-500" />
        <span class="absolute top-2.5 left-2.5 font-mono-code text-[10px] font-bold bg-white text-[#141414] border-2 border-[#141414] px-2 py-0.5 rounded-full">${p.index}</span>
        ${p.featured ? `<span class="absolute top-2.5 right-2.5 font-mono-code text-[10px] font-bold bg-[#ffe900] text-[#141414] border-2 border-[#141414] px-2 py-0.5 rounded-full">★ Featured</span>` : ''}
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div class="font-mono-code text-[10px] text-[#575752] uppercase tracking-wider">${p.stack}</div>
          <h3 class="font-display text-xl font-bold text-[#141414] mt-0.5">${p.title}</h3>
          <p class="text-xs sm:text-sm text-[#575752] mt-1 leading-relaxed">${p.summary}</p>
        </div>
        <div class="flex flex-wrap gap-2 pt-2 border-t border-[#e4e4df]">
          ${p.links
            .map(
              (l) => `
            <a href="${l.url}" ${l.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}
               class="inline-flex items-center gap-1 border-2 border-[#141414] rounded-full px-3.5 py-1.5 font-mono-code text-[11px] font-bold no-underline hover:-translate-y-0.5 transition-transform min-h-[36px]"
               style="background:${l.bg};color:${l.text}">
               ${l.label} ↗
            </a>`
            )
            .join('')}
        </div>
      </div>
    </article>`
    )
    .join('');

  const finePointer = window.matchMedia('(pointer: fine)').matches;
  workGrid.querySelectorAll<HTMLElement>('.work-card').forEach((card) => {
    const title = card.dataset.projectTitle || 'Project';
    if (finePointer) {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const rx = (e.clientX - rect.left) / rect.width - 0.5;
        const ry = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(850px) rotateX(${(-ry * 6).toFixed(2)}deg) rotateY(${(rx * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    }
    card.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      const primary = card.querySelector<HTMLAnchorElement>('a[href]');
      if (primary && primary.getAttribute('href') !== '#contact') {
        playClick();
        window.open(primary.href, '_blank', 'noopener');
        return;
      }
      card.style.transform = 'scale(0.97) rotate(-1deg)';
      setTimeout(() => {
        card.style.transform = '';
      }, 250);
      spawnPopBubble(card, `🚀 ${title}`, '#ffe900', '#141414');
    });
  });

  toggleProjectsBtn.textContent = showAllProjects ? 'Show top 6 featured' : `Show all ${PROJECTS.length} projects`;
  if (typeof initSwipeHints === 'function') {
    workGrid.scrollLeft = 0;
    initSwipeHints();
  }
  const countEl = document.getElementById('project-count');
  if (countEl) countEl.textContent = String(PROJECTS.length);
  initScrollReveals();
}

toggleProjectsBtn.addEventListener('click', () => {
  playClick();
  showAllProjects = !showAllProjects;
  renderProjects();
  if (!showAllProjects) {
    const work = document.getElementById('work');
    if (work && work.getBoundingClientRect().top < 0) scrollToTarget(work, -20, 0.8);
  }
});
whenIdle(() => renderProjects());

// ===== UNIFIED INTERACTIVE PLAYGROUND (12 REAL BRAND LOGOS + 8 3D OBJECTS IN ARTFUL ZERO-OVERLAP MESS!) =====
const knollStage = document.getElementById('knoll-stage')!;

let knollZ = 10;

// Mouse/pen: drag straight away. Touch: a quick swipe scrolls the page as normal;
// press and hold ~0.2s to pick an item up, then drag it. A short tap shows its note.
const HOLD_TO_DRAG_MS = 220;

function bindDraggable(item: HTMLElement, onTap?: () => void): void {
  let pressed = false; // finger/mouse is down on this item
  let dragging = false; // item is picked up and follows the pointer
  let moved = 0;
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let holdTimer = 0;
  let pointerId = 0;

  const pickUp = () => {
    dragging = true;
    playPickup();
    knollZ += 1;
    item.style.zIndex = String(knollZ);
    item.classList.add('is-dragging');
    try {
      item.setPointerCapture(pointerId);
    } catch {
      // pointer already gone
    }
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(12);
  };

  item.addEventListener('pointerdown', (e) => {
    pressed = true;
    dragging = false;
    moved = 0;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    const rect = item.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    clearTimeout(holdTimer);
    if (e.pointerType === 'touch') {
      holdTimer = window.setTimeout(() => {
        if (pressed) pickUp();
      }, HOLD_TO_DRAG_MS);
    } else {
      pickUp();
    }
  });

  item.addEventListener('pointermove', (e) => {
    if (!pressed) return;
    if (!dragging) {
      // Finger moved before the hold finished: it's a scroll, not a pick-up
      if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 10) {
        pressed = false;
        clearTimeout(holdTimer);
      }
      return;
    }
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    const stageRect = knollStage.getBoundingClientRect();
    const x = Math.max(0, Math.min(stageRect.width - item.offsetWidth, e.clientX - stageRect.left - offsetX));
    const y = Math.max(0, Math.min(stageRect.height - item.offsetHeight, e.clientY - stageRect.top - offsetY));
    item.style.left = `${x}px`;
    item.style.top = `${y}px`;
  });

  // Once an item is picked up by touch, stop the page from scrolling under the finger
  item.addEventListener(
    'touchmove',
    (e) => {
      if (dragging) e.preventDefault();
    },
    { passive: false }
  );
  item.addEventListener('contextmenu', (e) => e.preventDefault());

  const endDrag = (e: PointerEvent) => {
    clearTimeout(holdTimer);
    const wasPressed = pressed;
    const wasDragging = dragging;
    pressed = false;
    dragging = false;
    item.classList.remove('is-dragging');
    if (e.type === 'pointercancel') return;
    if (wasDragging && moved >= 8) playDrop();
    else if (wasPressed && moved < 8 && onTap) onTap();
  };
  item.addEventListener('pointerup', endDrag);
  item.addEventListener('pointercancel', endDrag);
}

function initKnoll(): void {
// Collect the 8 3D object items already in the DOM, then interleave them with the 12 real brand tiles
const graphicItems = Array.from(knollStage.querySelectorAll<HTMLElement>('.knoll-item[data-note]'));
graphicItems.forEach((el) => {
  bindDraggable(el, () => {
    spawnPopBubble(el, el.dataset.note || '✨', '#ffe900', '#141414');
  });
});

const toolItems: HTMLElement[] = TOOLS.map((tool) => {
  const wrap = document.createElement('div');
  wrap.className = 'knoll-item';
  const iconHtml = tool.iconSrc
    ? `<img src="${tool.iconSrc}" alt="${tool.name}" width="32" height="32" class="w-8 h-8 object-contain pointer-events-none ${tool.invertIcon ? 'brightness-0 invert' : ''}" loading="lazy" />`
    : tool.inlineSvg || '';

  wrap.innerHTML = `
    <div class="app-tile" style="background:${tool.bg};color:${tool.fg}">
      ${iconHtml}
      <span class="font-mono-code text-[10px] font-bold tracking-tight leading-none">${tool.name}</span>
    </div>`;

  bindDraggable(wrap, () => {
    spawnPopBubble(wrap, `${tool.name}: ${tool.note}`, '#141414', '#ffe900');
  });
  return wrap;
});

// Interleave 3D objects and brand tiles organically so every row has a lively mix of both!
const mixedKnollItems: HTMLElement[] = [];
let gi = 0;
let ti = 0;
while (gi < graphicItems.length || ti < toolItems.length) {
  if (ti < toolItems.length) mixedKnollItems.push(toolItems[ti++]);
  if (gi < graphicItems.length) mixedKnollItems.push(graphicItems[gi++]);
  if (ti < toolItems.length) mixedKnollItems.push(toolItems[ti++]);
}
knollStage.innerHTML = '';
mixedKnollItems.forEach((el, idx) => {
  el.style.setProperty('--bob-del', `${-((idx % 7) * 0.65).toFixed(2)}s`);
  knollStage.appendChild(el);
});

// Deterministic organic offsets & playful tilts so it looks naturally scattered ("mess")
// while mathematically guaranteeing ZERO overlap and 100% visibility at every viewport width!
const MESS_PATTERN: Array<[number, number, number]> = [
  [-0.32, -0.26, -7],
  [0.24, 0.22, 6],
  [-0.18, 0.28, -5],
  [0.30, -0.22, 8],
  [-0.25, 0.16, -6],
  [0.28, -0.18, 5],
  [-0.22, 0.25, 7],
  [0.18, -0.28, -8],
  [-0.30, -0.12, 4],
  [0.22, 0.26, -6],
  [0.26, -0.24, 7],
  [-0.28, 0.20, -5],
  [0.15, -0.26, 6],
  [-0.20, 0.24, -8],
  [0.30, 0.14, 5],
  [-0.26, -0.22, -4],
  [0.20, 0.28, 8],
  [-0.16, -0.26, -7],
  [0.28, -0.15, 6],
  [-0.22, 0.22, -5],
];

function layoutControlledMess(): void {
  const w = knollStage.clientWidth;
  if (w <= 0) return;

  const isNarrow = w < 460;
  const cols = w < 300 ? 3 : isNarrow ? 4 : w < 880 ? 4 : 6;
  const rows = Math.ceil(mixedKnollItems.length / cols);
  const padX = isNarrow ? 10 : 26;
  const padY = isNarrow ? 18 : 28;
  const cellW = (w - padX * 2) / cols;
  const cellH = isNarrow ? 96 : w < 880 ? 138 : 150;
  knollStage.style.minHeight = `${Math.max(isNarrow ? 300 : 420, rows * cellH + padY * 2)}px`;

  mixedKnollItems.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const itemsInRow = row === rows - 1 ? mixedKnollItems.length - row * cols : cols;
    const rowShiftX = ((cols - itemsInRow) * cellW) / 2;
    const itemW = item.offsetWidth || 84;
    const itemH = item.offsetHeight || 84;

    const scale = isNarrow ? 0.66 : 1;
    const visualW = itemW * scale;
    const visualH = itemH * scale;
    const freeX = Math.max(0, cellW - visualW - 18);
    const freeY = Math.max(0, cellH - visualH - 18);
    const [ox, oy, rot] = MESS_PATTERN[i % MESS_PATTERN.length];

    const centerX = padX + rowShiftX + col * cellW + (cellW - itemW) / 2;
    const centerY = padY + row * cellH + (cellH - itemH) / 2;
    const x = Math.max(6, Math.min(w - itemW - 6, centerX + ox * freeX));
    const y = Math.max(6, centerY + oy * freeY);

    item.style.left = `${Math.round(x)}px`;
    item.style.top = `${Math.round(y)}px`;
    item.style.transform = `rotate(${isNarrow ? Math.round(rot * 0.65) : rot}deg) scale(${scale})`;
  });
}

// Re-layout whenever any lazy image inside #knoll-stage finishes loading
knollStage.querySelectorAll('img').forEach((img) => {
  if (!img.complete) img.addEventListener('load', layoutControlledMess, { once: true });
});

window.addEventListener('resize', layoutControlledMess);
if (document.readyState === 'complete') layoutControlledMess();
else window.addEventListener('load', layoutControlledMess);
setTimeout(layoutControlledMess, 80);
setTimeout(layoutControlledMess, 400);
}
whenIdle(initKnoll);

// ===== LIVE TIMEZONES (FOOTER) =====
const tzEls = Array.from(document.querySelectorAll<HTMLElement>('[data-tz]'));
function updateClocks(): void {
  const now = new Date();
  tzEls.forEach((el) => {
    const tz = el.dataset.tz!;
    try {
      el.textContent = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: use12Hour,
      }).format(now);
    } catch {
      el.textContent = '--:--';
    }
  });
}
updateClocks();
setInterval(updateClocks, 15000);

// ===== GIANT STEPPED MEGA-WORDMARK =====
const mega = document.getElementById('mega-wordmark');
if (mega) {
  const word = mega.textContent || 'Shivrajsinh';
  mega.innerHTML = word
    .split('')
    .map((ch) => `<span class="mega-char">${ch}</span>`)
    .join('');
}

// ===== CUSTOM TACTILE 3D DESKTOP CURSOR =====
const szCursor = document.getElementById('sz-cursor');
const szCursorPill = document.getElementById('sz-cursor-pill');
if (szCursor && szCursorPill && window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
  let cursorReady = false;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!cursorReady) {
        cursorReady = true;
        document.body.classList.add('has-custom-cursor');
        szCursor.classList.add('is-visible');
      }
      szCursor.style.transform = `translate3d(${e.clientX - 4}px, ${e.clientY - 3}px, 0)`;

      const target = e.target as HTMLElement | null;
      let label = '';
      if (target?.closest('.knoll-item')) {
        label = 'Drag ✋';
      } else if (target?.closest('#copy-email-btn')) {
        label = 'Copy ✉';
      } else if (target?.closest('#work-grid article')) {
        label = 'View ↗';
      } else if (target?.closest('a[href]')) {
        label = 'Open ↗';
      } else if (target?.closest('button, .deco-pop-btn, .bio-pill, .portrait-card, .tz-card')) {
        label = 'Click ✦';
      }

      if (label) {
        szCursorPill.textContent = label;
        szCursorPill.classList.add('is-shown');
      } else {
        szCursorPill.classList.remove('is-shown');
      }
    },
    { passive: true }
  );

  window.addEventListener('pointerdown', () => szCursor.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => szCursor.classList.remove('is-down'), { passive: true });
  document.addEventListener('mouseleave', () => szCursor.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => {
    if (cursorReady) szCursor.classList.add('is-visible');
  });
}

// ===== KEEP THE FLOATING SOUND BUTTON OFF THE HERO BUTTONS ON PHONES =====
const heroCtas = document.getElementById('hero-ctas');
if (soundBtn && heroCtas && 'IntersectionObserver' in window) {
  const narrow = window.matchMedia('(max-width: 639px)');
  let ctasVisible = false;
  const sync = () => soundBtn.classList.toggle('is-tucked', narrow.matches && ctasVisible);
  new IntersectionObserver((entries) => {
    ctasVisible = entries.some((e) => e.isIntersecting);
    sync();
  }).observe(heroCtas);
  narrow.addEventListener('change', sync);
}

// ===== PHONE CARD STACKS: cards pin under the header and the next one slides over them =====
// Only rows whose cards all fit on screen stack; a taller card would have its bottom hidden.
const stackQuery = window.matchMedia('(max-width: 639px)');
function initSwipeHints(): void {
  document.querySelectorAll<HTMLElement>('.m-swipe').forEach((row) => {
    const cards = Array.from(row.children) as HTMLElement[];
    cards.forEach((card, i) => card.style.setProperty('--stack-i', String(Math.min(i, 5))));
    const room = window.innerHeight - 92 - Math.min(cards.length - 1, 5) * 12 - 16;
    const fits = cards.every((card) => card.offsetHeight <= room);
    row.classList.toggle('is-stack', stackQuery.matches && cards.length > 1 && fits);
  });
}
stackQuery.addEventListener('change', initSwipeHints);
// Footer reveal on phones: the footer trails the scroll at 60% speed while it comes into view,
// so it looks like it rises from behind the page, and lands in place at the very bottom.
const revealFooter = document.getElementById('contact');
const footerReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let footerRaf = 0;
function syncFooterReveal(): void {
  footerRaf = 0;
  if (!revealFooter) return;
  if (!stackQuery.matches || footerReduceMotion.matches) {
    revealFooter.style.transform = '';
    return;
  }
  const doc = document.documentElement;
  const left = Math.max(0, doc.scrollHeight - (window.scrollY + window.innerHeight));
  const span = revealFooter.offsetHeight + window.innerHeight;
  revealFooter.style.transform = left < span ? `translate3d(0, ${-0.4 * left}px, 0)` : '';
}
window.addEventListener(
  'scroll',
  () => {
    if (!footerRaf) footerRaf = requestAnimationFrame(syncFooterReveal);
  },
  { passive: true }
);
stackQuery.addEventListener('change', syncFooterReveal);
whenIdle(syncFooterReveal);

let stackResizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(stackResizeTimer);
  stackResizeTimer = window.setTimeout(() => {
    initSwipeHints();
    syncFooterReveal();
  }, 200);
});
whenIdle(initSwipeHints);

// ===== WEBMCP: TOOLS AI AGENTS IN THE BROWSER CAN CALL (feature-detected, read-only) =====
type WebMcpTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: Record<string, boolean>;
  execute: (input: Record<string, unknown>) => Promise<string>;
};
const modelContext = ((document as unknown as { modelContext?: { registerTool: (t: WebMcpTool) => unknown } }).modelContext ||
  (navigator as unknown as { modelContext?: { registerTool: (t: WebMcpTool) => unknown } }).modelContext) as
  | { registerTool: (t: WebMcpTool) => unknown }
  | undefined;

if (modelContext && typeof modelContext.registerTool === 'function') {
  const tools: WebMcpTool[] = [
    {
      name: 'list_projects',
      description: "List the websites and web apps in Shivrajsinh Zala's portfolio, with summary, tech stack and live links.",
      inputSchema: {
        type: 'object',
        properties: {
          featuredOnly: { type: 'boolean', description: 'Only return featured projects' },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async (input) => {
        const list = PROJECTS.filter((p) => !input.featuredOnly || p.featured).map((p) => ({
          title: p.title,
          summary: p.summary,
          stack: p.stack,
          links: p.links.filter((l) => l.url.startsWith('http')).map((l) => l.url),
        }));
        return JSON.stringify(list);
      },
    },
    {
      name: 'get_contact_details',
      description: 'Get how to reach Shivrajsinh Zala: email and social profiles.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () =>
        JSON.stringify({
          name: 'Shivrajsinh Zala',
          role: 'Frontend Developer, Just Digital Gurus, Rajkot, India',
          email: 'hello@shivrajsinh.in',
          resume: 'https://shivrajsinh.in/resume',
          github: 'https://github.com/shivrajsinhzala',
          linkedin: 'https://www.linkedin.com/in/shivrajsinh-zala/',
        }),
    },
    {
      name: 'show_section',
      description: 'Scroll the portfolio page to a section so the visitor can see it.',
      inputSchema: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            enum: ['about', 'process', 'craft', 'work', 'proof', 'play', 'contact'],
            description: 'Section id: about, process (how I work), craft (skills), work (projects), proof (Google results), play (tools desk), contact',
          },
        },
        required: ['section'],
      },
      execute: async (input) => {
        const el = document.getElementById(String(input.section));
        if (!el) return `No section called ${String(input.section)}.`;
        scrollToTarget(el, -20, 1.0);
        return `Showing the ${String(input.section)} section.`;
      },
    },
  ];
  tools.forEach((t) => {
    try {
      void modelContext.registerTool(t);
    } catch {
      // API shape changed or not allowed here; the page works without it
    }
  });
}
