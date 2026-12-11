// Lightweight Web Audio API tactile sound engine (0 KB external audio, instant response)

let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem('sz_sound_muted') === '1';
} catch {
  muted = false;
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function toggleSoundMute(): boolean {
  muted = !muted;
  try {
    localStorage.setItem('sz_sound_muted', muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  if (!muted) playPop();
  return muted;
}

// Soft mechanical UI click
export function playClick(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

// Chunky mechanical keycap "thock"
export function playKeycap(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  // Low thock body
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(75, now + 0.07);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.085);

  // Crisp top snap
  const snap = c.createOscillator();
  const snapGain = c.createGain();
  snap.type = 'triangle';
  snap.frequency.setValueAtTime(1250, now);
  snap.frequency.exponentialRampToValueAtTime(420, now + 0.025);
  snapGain.gain.setValueAtTime(0.07, now);
  snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  snap.connect(snapGain).connect(c.destination);
  snap.start(now);
  snap.stop(now + 0.035);
}

// Playful rising bubble pop for 3D stickers & objects
export function playPop(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.085);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

// Soft pickup sound when dragging a playground item
export function playPickup(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(290, now);
  osc.frequency.exponentialRampToValueAtTime(460, now + 0.05);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

// Soft drop thud when releasing a playground item
export function playDrop(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.06);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

// Warm 2-note success chime (Copy Email / Hold-to-Launch complete)
export function playSuccess(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  [523.25, 783.99].forEach((freq, idx) => {
    const start = now + idx * 0.085;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
    osc.connect(gain).connect(c.destination);
    osc.start(start);
    osc.stop(start + 0.25);
  });
}
