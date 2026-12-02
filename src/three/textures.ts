import * as THREE from 'three';

export const FONT = '"Sora", "Manrope", "Segoe UI", system-ui, sans-serif';

/** Small seeded random generator so the office looks identical on every load. */
export function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

export function toTexture(c: HTMLCanvasElement, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function marble(base: string, vein: string, seed: number, tiles = 2) {
  const [c, g] = canvas(1024, 1024);
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 200;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(10,20,40,0.07)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.strokeStyle = vein;
  g.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    let x = r() * 1024, y = r() * 1024, a = r() * Math.PI * 2;
    const main = i < 7;
    g.globalAlpha = main ? 0.5 : 0.22;
    for (let s = 0; s < (main ? 90 : 45); s++) {
      g.lineWidth = (main ? 2.6 : 1) * (0.35 + r());
      g.beginPath();
      g.moveTo(x, y);
      a += (r() - 0.5) * 0.9;
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      g.lineTo(x, y);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  // Tile joints
  g.strokeStyle = 'rgba(8,14,28,0.35)';
  g.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    const p = (i * 1024) / tiles;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke();
  }
  return toTexture(c, true);
}

export function wood(base: [number, number, number], seed: number) {
  const [c, g] = canvas(1024, 1024);
  const r = rng(seed);
  const planks = 8, ph = 1024 / planks;
  for (let p = 0; p < planks; p++) {
    const shade = 0.82 + r() * 0.32;
    g.fillStyle = `rgb(${base.map((v) => Math.round(v * shade)).join(',')})`;
    g.fillRect(0, p * ph, 1024, ph);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = r() > 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,220,180,0.07)';
      g.lineWidth = 0.6 + r() * 2;
      const y = p * ph + r() * ph;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(300, y + (r() - 0.5) * 14, 700, y + (r() - 0.5) * 14, 1024, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.fillRect(0, p * ph, 1024, 2);
    g.fillRect(r() * 1024, p * ph, 2, ph);
  }
  return toTexture(c, true);
}

export function weave(base: string, seed: number) {
  const [c, g] = canvas(256, 256);
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.12)';
    g.fillRect(r() * 256, r() * 256, 2, 1 + r() * 2);
  }
  return toTexture(c, true);
}

/** Soft radial falloff used for contact shadows under furniture and people. */
export function softShadow() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.3)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return toTexture(c);
}

export function windows(seed: number) {
  const [c, g] = canvas(128, 256);
  const r = rng(seed);
  g.fillStyle = '#050c1c';
  g.fillRect(0, 0, 128, 256);
  for (let y = 6; y < 250; y += 10)
    for (let x = 6; x < 122; x += 12) {
      const v = r();
      if (v > 0.72) {
        g.fillStyle = v > 0.93 ? '#ffd9a0' : v > 0.82 ? '#7fc4ff' : '#2b5da8';
        g.fillRect(x, y, 7, 4);
      }
    }
  return toTexture(c);
}

/** The Vortex mark: a folded V inside two sweeping arcs. */
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.scale(s / 100, s / 100);
  const grad = g.createLinearGradient(-50, -40, 50, 50);
  grad.addColorStop(0, '#8fe3ff');
  grad.addColorStop(1, '#1f6dff');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(-34, -26); g.lineTo(-14, -26); g.lineTo(0, 10); g.lineTo(14, -26); g.lineTo(34, -26);
  g.lineTo(9, 32); g.lineTo(-9, 32); g.closePath();
  g.fill();
  g.strokeStyle = grad;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, 47, Math.PI * 0.62, Math.PI * 1.22); g.stroke();
  g.beginPath(); g.arc(0, 0, 47, -Math.PI * 0.38, Math.PI * 0.22); g.stroke();
  g.restore();
}

export interface SignSpec { title: string; sub?: string; mark?: boolean; accent?: string }

export function signTexture({ title, sub, mark, accent = '#3aa0ff' }: SignSpec, w: number, h: number) {
  const px = 180;
  const [c, g] = canvas(Math.round(w * px), Math.round(h * px));
  const W = c.width, H = c.height;
  const left = mark ? H * 1.05 : W / 2;
  if (mark) drawMark(g, H * 0.52, H * 0.5, H * 0.82);
  g.textAlign = mark ? 'left' : 'center';
  g.textBaseline = 'middle';
  const maxW = mark ? W - left - 12 : W - 24;
  const fit = (text: string, size: number, weight: number) => {
    let s = size;
    do { g.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (g.measureText(text).width > maxW && s > 8);
  };
  g.fillStyle = '#f2f7ff';
  g.shadowColor = accent;
  g.shadowBlur = H * 0.08;
  fit(title, H * (sub ? 0.44 : 0.6), 700);
  g.fillText(title, left, sub ? H * 0.36 : H * 0.52);
  if (sub) {
    g.shadowBlur = 0;
    g.fillStyle = '#a9c8ee';
    fit(sub, H * 0.21, 500);
    g.fillText(sub, left, H * 0.75);
  }
  return toTexture(c);
}
