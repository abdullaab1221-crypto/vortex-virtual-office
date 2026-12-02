import { TorusGeometry } from 'three';
import type { Builder } from '../builder';
import { chair, pendant, plant, roundTable, rug, sofa } from '../furniture';
import { rng } from '../textures';
import { HD, shell } from './shell';

const PI = Math.PI;

export function cafe(b: Builder) {
  shell(b, 'walnut', 'VORTEX CAFETERIA', { tile: 4 });
  const r = rng(41);

  // Back bar
  b.soft('marbleDark', [8.4, 3.9, 0.1], [-3.8, 2.1, -HD + 0.14], 0.03);
  b.display('menu', 3.8, 1.75, [-5.4, 2.7, -HD + 0.25]);
  b.sign({ title: 'VORTEX CAFÉ', sub: 'Coffee · Conversation', mark: true }, 3.2, 0.72, [-1.5, 3.15, -HD + 0.21]);
  for (const y of [1.55, 2.15]) {
    b.box('walnut', [3, 0.05, 0.32], [-1.4, y, -HD + 0.35]);
    b.box('ledWarm', [2.9, 0.012, 0.02], [-1.4, y - 0.035, -HD + 0.48]);
    for (let x = -2.75; x < 0; x += 0.24) {
      const h = 0.14 + r() * 0.2;
      b.cyl((['white', 'bookC', 'silver', 'bookA'] as const)[Math.floor(r() * 4)], 0.065, 0.07, h, [x, y + 0.025 + h / 2, -HD + 0.35], undefined, 16);
    }
  }
  b.soft('white', [7.6, 0.9, 0.6], [-3.8, 0.45, -HD + 0.5], 0.04);

  // Front counter
  b.shadow(-3.8, -4.4, 8.4, 2);
  b.soft('black', [6.6, 0.98, 0.8], [-3.8, 0.5, -4.4], 0.05);
  for (let x = -7; x <= -0.6; x += 0.2) b.soft('walnut', [0.09, 0.82, 0.05], [x, 0.55, -3.98], 0.02);
  b.soft('marbleLight', [6.85, 0.08, 1.02], [-3.8, 1.04, -4.38], 0.03);
  b.box('ledWarm', [6.6, 0.035, 0.04], [-3.8, 0.1, -3.98]);
  // Espresso machine
  b.soft('silver', [1.05, 0.5, 0.55], [-5.6, 1.35, -4.45], 0.07);
  b.soft('black', [0.9, 0.12, 0.1], [-5.6, 1.45, -4.16], 0.03);
  for (const dx of [-0.25, 0.25]) {
    b.cyl('chrome', 0.065, 0.065, 0.1, [-5.6 + dx, 1.31, -4.14]);
    b.cyl('white', 0.045, 0.038, 0.08, [-5.6 + dx, 1.125, -4.1], undefined, 16);
  }
  for (let i = 0; i < 5; i++) b.cyl('white', 0.045, 0.035, 0.09, [-4.4 + i * 0.13, 1.125, -4.3], undefined, 16);
  // Pastry case
  b.soft('glass', [1.4, 0.38, 0.55], [-2, 1.27, -4.35], 0.06);
  b.box('silver', [1.45, 0.03, 0.6], [-2, 1.095, -4.35]);
  for (let i = 0; i < 8; i++) b.soft('oak', [0.12, 0.08, 0.12], [-2.5 + (i % 4) * 0.33, 1.15, -4.5 + Math.floor(i / 4) * 0.25], 0.04);
  for (const x of [-6, -4.4, -2.8, -1.2]) pendant(b, x, -4.3, 2.55, 0.24);
  for (const x of [-5.8, -4.3, -2.8, -1.3]) {
    b.cyl('leather', 0.21, 0.21, 0.09, [x, 0.76, -3.35]);
    b.rod('chrome', [x, 0.04, -3.35], [x, 0.72, -3.35], 0.035);
    b.cyl('steel', 0.24, 0.27, 0.035, [x, 0.02, -3.35]);
    b.geo('chrome', new TorusGeometry(0.16, 0.014, 8, 32), [x, 0.3, -3.35], [PI / 2, 0, 0]);
  }
  b.person('talk', 16, -3.5, -5.35, PI, { key: true });
  b.person('stand', 3, -4.35, -3.2, 0.1, { key: true });

  // Tables
  rug(b, -3.4, 2.2, 9.6, 6.6, 'carpetGrey');
  const tables: [number, number][] = [[-6.2, 0.4], [-2.4, 1], [1.4, 0], [-5.4, 4], [-0.8, 4.4]];
  tables.forEach(([x, z], i) => {
    roundTable(b, x, z, 0.62, i % 2 ? 'oak' : 'marbleLight');
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * PI * 2 + i * 0.9;
      const cx = x + Math.sin(a) * 1.02, cz = z + Math.cos(a) * 1.02;
      chair(b, cx, cz, a, i % 2 ? 'fabricBlue' : 'fabricSand');
      if ((i + k) % 3 !== 1) {
        b.person('sit', i * 4 + k + 2, cx, cz - 0.01, a, { key: k === 0 });
        b.cyl('white', 0.042, 0.034, 0.09, [x + Math.sin(a) * 0.35, 0.83, z + Math.cos(a) * 0.35], undefined, 14);
      }
    }
    pendant(b, x, z, 2.75, 0.34);
  });

  // Booths
  for (const z of [-4.2, -0.6, 3]) {
    sofa(b, 7.5, z - 1.15, PI, 2, 'fabricBlue');
    sofa(b, 7.5, z + 1.15, 0, 2, 'fabricBlue');
    roundTable(b, 7.5, z, 0.5, 'walnut');
    b.box('ledWarm', [0.03, 0.03, 2.4], [8.85, 2.2, z]);
  }
  b.person('sit', 19, 7.2, -1.7, PI, { key: true });
  b.person('sit', 8, 7.8, 0.5, 0);
  b.person('sit', 13, 7.4, 4.1, 0);
  b.person('walk', 22, 0, 0, 0, { path: [[3.8, -5], [4.6, -1], [4, 5.6], [2.4, 2.6], [2.6, -2.6]], speed: 0.6, key: true });

  plant(b, 1.4, -6.1, 1.35, 1);
  plant(b, -8.3, -6.1, 1.2, 2);
  plant(b, -8.25, 6.15, 1.3, 3);
  plant(b, 4.6, -6.1, 1.2, 4);
  plant(b, 8.3, 6.2, 1.1, 5);

  b.hit('bar', [-3.8, 0.8, -4.4], [6.8, 1.5, 1.1]);
  b.hit('booth', [7.6, 0.8, -0.6], [2.2, 1.6, 7.8]);
}

