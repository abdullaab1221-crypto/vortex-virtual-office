import * as THREE from 'three';
import type { Builder } from './builder';
import type { MatKey } from './materials';
import type { ScreenKind } from './screens';
import { rng } from './textures';

const PI = Math.PI;

/** Curved slab, used for chair backs and booth seating. */
function curved(w: number, h: number, t: number, bend: number) {
  const g = new THREE.BoxGeometry(w, h, t, 14, 6, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i) / (w / 2), ny = p.getY(i) / (h / 2);
    p.setZ(i, p.getZ(i) - bend * nx * nx);
    // Round the silhouette at the top and bottom corners
    p.setX(i, p.getX(i) * (1 - 0.16 * Math.pow(Math.abs(ny), 4)));
  }
  g.computeVertexNormals();
  return g;
}

/** Swivel chair. The sitter faces -z. */
export function chair(b: Builder, x: number, z: number, ry = 0, mat: MatKey = 'leather') {
  b.at(x, 0, z, ry, () => {
    b.shadow(0, 0, 0.95, 0.95);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      const ex = Math.cos(a) * 0.3, ez = Math.sin(a) * 0.3;
      b.rod('chrome', [0, 0.11, 0], [ex, 0.07, ez], 0.022);
      b.geo('black', new THREE.SphereGeometry(0.038, 10, 8), [ex, 0.04, ez]);
    }
    b.cyl('chrome', 0.03, 0.036, 0.32, [0, 0.28, 0], undefined, 14);
    b.soft(mat, [0.52, 0.09, 0.5], [0, 0.47, 0], 0.045);
    b.geo(mat, curved(0.5, 0.64, 0.07, 0.085), [0, 0.91, 0.29], [0.09, 0, 0]);
    b.rod('chrome', [0, 0.44, 0.18], [0, 0.72, 0.31], 0.024);
    for (const s of [-1, 1]) {
      b.rod('steel', [s * 0.28, 0.46, 0.08], [s * 0.3, 0.68, 0.08], 0.018);
      b.soft('black', [0.07, 0.035, 0.28], [s * 0.3, 0.69, 0.03], 0.017);
    }
  });
}

export interface DeskOpts {
  screens?: ScreenKind[];
  person?: number;
  key?: boolean;
  top?: MatKey;
  chairMat?: MatKey;
}

/** Workstation. The user sits on the +z side looking toward -z. */
export function desk(b: Builder, x: number, z: number, ry: number, o: DeskOpts = {}) {
  const screens = o.screens ?? ['code', 'dashboard'];
  b.at(x, 0, z, ry, () => {
    b.shadow(0, 0.1, 2.5, 1.5);
    b.soft(o.top ?? 'white', [1.9, 0.055, 0.88], [0, 0.755, 0], 0.025);
    for (const s of [-1, 1]) {
      b.soft('silver', [0.06, 0.73, 0.07], [s * 0.86, 0.365, -0.28], 0.02);
      b.soft('silver', [0.06, 0.04, 0.74], [s * 0.86, 0.03, 0], 0.015);
      b.soft('silver', [0.06, 0.05, 0.66], [s * 0.86, 0.7, 0], 0.015);
    }
    b.box('panel', [1.66, 0.34, 0.025], [0, 0.52, -0.34]);
    b.box('ledBlue', [1.5, 0.012, 0.012], [0, 0.352, -0.325]);
    const n = screens.length;
    screens.forEach((kind, i) => {
      const off = (i - (n - 1) / 2) * 0.76;
      const turn = n > 1 ? -Math.sign(off) * 0.22 : 0;
      b.at(off, 0, -0.24 + Math.abs(off) * 0.08, turn, () => {
        b.soft('silver', [0.24, 0.012, 0.17], [0, 0.788, 0], 0.005);
        b.rod('silver', [0, 0.79, -0.04], [0, 1.02, -0.045], 0.016);
        b.soft('black', [0.72, 0.43, 0.028], [0, 1.12, -0.012], 0.012);
        b.screen(kind, 0.69, 0.395, [0, 1.12, 0.0035]);
      });
    });
    b.soft('black', [0.46, 0.022, 0.15], [-0.04, 0.795, 0.19], 0.008);
    b.soft('silver', [0.07, 0.028, 0.11], [0.36, 0.797, 0.2], 0.013);
    b.cyl('white', 0.042, 0.036, 0.1, [-0.68, 0.833, 0.12], undefined, 16);
    chair(b, 0.02, 0.76, 0, o.chairMat);
    if (o.person !== undefined) b.person('type', o.person, 0.02, 0.72, 0, { key: o.key });
  });
}

function leaf(len: number, width: number, droop: number) {
  const g = new THREE.PlaneGeometry(width, len, 4, 8);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / len + 0.5;
    const nx = p.getX(i) / (width / 2);
    p.setX(i, p.getX(i) * Math.pow(Math.sin(PI * Math.min(0.98, t * 0.92 + 0.04)), 0.75));
    p.setY(i, t * len);
    p.setZ(i, droop * t * t * len - Math.abs(nx) * width * 0.16);
  }
  g.computeVertexNormals();
  return g;
}

/** Potted indoor plant. */
export function plant(b: Builder, x: number, z: number, s = 1, seed = 1) {
  const r = rng(Math.round(seed * 97 + (x + 40) * 31 + (z + 40) * 7) + 5);
  b.at(x, 0, z, r() * PI, () => {
    b.shadow(0, 0, 1.2 * s, 1.2 * s);
    const pts = [[0, 0], [0.2, 0], [0.24, 0.06], [0.31, 0.5], [0.33, 0.55], [0.29, 0.55], [0.27, 0.5]]
      .map(([px, py]) => new THREE.Vector2(px * s, py * s));
    b.geo(seed % 2 ? 'white' : 'steel', new THREE.LatheGeometry(pts, 28));
    b.cyl('soil', 0.27 * s, 0.27 * s, 0.03, [0, 0.49 * s, 0]);
    b.cyl('silver', 0.318 * s, 0.314 * s, 0.025, [0, 0.46 * s, 0], undefined, 28, true);
    const count = 34;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const yaw = i * 2.39996 + r() * 0.4;
      const h = (0.5 + t * 0.85 + r() * 0.1) * s;
      const reach = (0.07 + r() * 0.08) * s;
      const ox = Math.sin(yaw) * reach, oz = Math.cos(yaw) * reach;
      b.rod('leaf', [0, 0.5 * s, 0], [ox, h, oz], 0.006 * s, 5);
      b.geo(
        r() > 0.55 ? 'leafLight' : 'leaf',
        leaf((0.38 + r() * 0.3) * s * (1 - t * 0.3), (0.15 + r() * 0.08) * s, 0.25 + r() * 0.3),
        [ox, h, oz],
        [0.25 + (1 - t) * 0.85 + r() * 0.2, yaw, 0],
      );
    }
  });
}

export function sofa(b: Builder, x: number, z: number, ry: number, w = 2.6, mat: MatKey = 'fabric') {
  b.at(x, 0, z, ry, () => {
    b.shadow(0, 0, w + 0.8, 1.7);
    b.soft('steel', [w, 0.07, 0.9], [0, 0.14, 0], 0.03);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      b.cyl('chrome', 0.025, 0.018, 0.12, [sx * (w / 2 - 0.12), 0.06, sz * 0.34]);
    const seats = Math.max(1, Math.round((w - 0.4) / 0.8));
    const sw = (w - 0.34) / seats;
    for (let i = 0; i < seats; i++) {
      const sx = -(w - 0.34) / 2 + sw * (i + 0.5);
      b.soft(mat, [sw - 0.02, 0.28, 0.74], [sx, 0.32, -0.06], 0.1);
      b.soft(mat, [sw - 0.02, 0.5, 0.24], [sx, 0.66, 0.3], 0.11, [0.13, 0, 0]);
    }
    for (const s of [-1, 1]) b.soft(mat, [0.19, 0.46, 0.9], [s * (w / 2 - 0.08), 0.4, 0], 0.085);
  });
}

export function coffeeTable(b: Builder, x: number, z: number, r = 0.6) {
  b.at(x, 0, z, 0, () => {
    b.shadow(0, 0, r * 2.8, r * 2.8);
    b.cyl('marbleDark', r, r, 0.05, [0, 0.43, 0], undefined, 48);
    b.cyl('silver', r + 0.008, r + 0.008, 0.02, [0, 0.41, 0], undefined, 48, true);
    b.cyl('chrome', 0.05, 0.05, 0.4, [0, 0.21, 0]);
    b.cyl('silver', r * 0.55, r * 0.6, 0.025, [0, 0.015, 0], undefined, 40);
    b.cyl('white', 0.05, 0.04, 0.09, [r * 0.35, 0.5, 0.1]);
    b.soft('bookA', [0.3, 0.035, 0.22], [-r * 0.3, 0.475, -0.05], 0.008, [0, 0.4, 0]);
  });
}

/** Café or meeting table on a pedestal. */
export function roundTable(b: Builder, x: number, z: number, r = 0.65, mat: MatKey = 'oak') {
  b.at(x, 0, z, 0, () => {
    b.shadow(0, 0, r * 2.6, r * 2.6);
    b.cyl(mat, r, r, 0.05, [0, 0.75, 0], undefined, 40);
    b.cyl('silver', 0.045, 0.06, 0.72, [0, 0.38, 0]);
    b.cyl('steel', 0.32, 0.36, 0.035, [0, 0.02, 0], undefined, 32);
  });
}

/** Framed glass wall from (x1,z1) to (x2,z2). */
export function glassWall(b: Builder, x1: number, z1: number, x2: number, z2: number, h = 3.4, pane = 1.8) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ry = Math.atan2(-(z2 - z1), x2 - x1);
  b.at((x1 + x2) / 2, 0, (z1 + z2) / 2, ry, () => {
    b.box('glass', [len, h - 0.1, 0.02], [0, h / 2, 0]);
    b.box('silver', [len, 0.07, 0.07], [0, h, 0]);
    b.box('silver', [len, 0.08, 0.07], [0, 0.04, 0]);
    b.box('silver', [len, 0.018, 0.035], [0, 1.05, 0]);
    const n = Math.max(1, Math.round(len / pane));
    for (let i = 0; i <= n; i++) b.box('silver', [0.045, h, 0.065], [-len / 2 + (len * i) / n, h / 2, 0]);
  });
}

/** Glass office pod with a doorway on its +z face. */
export function cabin(b: Builder, x: number, z: number, w: number, d: number, label: string, spot: string) {
  const h = 2.75, door = 1.25;
  const hw = w / 2, hd = d / 2;
  b.at(x, 0, z, 0, () => {
    b.floor('walnut', w, d, 0, 0.018, 0, 3);
    glassWall(b, -hw, -hd, hw, -hd, h, 1.4);
    glassWall(b, -hw, -hd, -hw, hd, h, 1.4);
    glassWall(b, hw, -hd, hw, hd, h, 1.4);
    glassWall(b, -hw, hd, -door / 2, hd, h, 1.4);
    glassWall(b, door / 2, hd, hw, hd, h, 1.4);
    for (const sz of [-hd, hd]) {
      b.box('steel', [w + 0.1, 0.16, 0.12], [0, h + 0.08, sz]);
      b.box('ledBlue', [w, 0.022, 0.13], [0, h - 0.01, sz]);
    }
    for (const sx of [-hw, hw]) b.box('steel', [0.12, 0.16, d], [sx, h + 0.08, 0]);
    b.rod('chrome', [door / 2 - 0.12, 0.9, hd + 0.08], [door / 2 - 0.12, 1.4, hd + 0.08], 0.022);
    b.sign({ title: label }, Math.min(w - 0.4, 2.8), 0.34, [0, h + 0.36, hd + 0.07]);
  });
  b.hit(spot, [x, h / 2, z], [w, h, d]);
}

export function bookshelf(b: Builder, x: number, z: number, ry: number, w = 3, h = 2.4, seed = 3) {
  const r = rng(seed * 131);
  b.at(x, 0, z, ry, () => {
    b.shadow(0, 0, w + 0.5, 1);
    b.box('walnut', [w, h, 0.04], [0, h / 2, -0.18]);
    for (const s of [-1, 1]) b.box('walnut', [0.06, h, 0.4], [(s * w) / 2, h / 2, 0]);
    const rows = 4;
    for (let i = 0; i <= rows; i++) {
      const y = 0.05 + (i * (h - 0.1)) / rows;
      b.box('walnut', [w, 0.05, 0.4], [0, y, 0]);
      if (i === rows) continue;
      b.box('ledWarm', [w - 0.15, 0.012, 0.02], [0, y + (h - 0.1) / rows - 0.04, 0.13]);
      let px = -w / 2 + 0.12;
      while (px < w / 2 - 0.2) {
        const bw = 0.04 + r() * 0.07, bh = 0.25 + r() * 0.2;
        if (r() > 0.18) {
          const m = (['bookA', 'bookB', 'bookC', 'steel'] as const)[Math.floor(r() * 4)];
          b.box(m, [bw, bh, 0.26], [px + bw / 2, y + 0.025 + bh / 2, 0]);
          px += bw + 0.008;
        } else px += 0.22;
      }
    }
  });
}

export function pendant(b: Builder, x: number, z: number, y = 2.7, r = 0.32) {
  b.rod('steel', [x, y + 0.2, z], [x, 4.15, z], 0.008, 6);
  b.cyl('steel', r * 0.35, r, 0.26, [x, y + 0.08, z], undefined, 32, true);
  b.cyl('ledWarm', r * 0.93, r * 0.93, 0.012, [x, y - 0.045, z], undefined, 32);
}

export function ring(b: Builder, mat: MatKey, radius: number, tube: number, p: [number, number, number], r: [number, number, number] = [PI / 2, 0, 0]) {
  b.geo(mat, new THREE.TorusGeometry(radius, tube, 10, 80), p, r);
}

export function rug(b: Builder, x: number, z: number, w: number, d: number, mat: MatKey = 'carpet') {
  b.floor(mat, w, d, x, 0.022, z, 2);
}
