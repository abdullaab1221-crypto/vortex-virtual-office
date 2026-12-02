import { OctahedronGeometry } from 'three';
import type { Builder } from '../builder';
import { bookshelf, cabin, chair, desk, plant, ring, roundTable, rug } from '../furniture';
import { HD, shell } from './shell';

const PI = Math.PI;

export function enterprise(b: Builder) {
  shell(b, 'walnut', 'ENTERPRISE SOLUTIONS', { tile: 4 });

  b.sign({ title: 'VORTEX ENTERPRISE', sub: 'ERP · Automation · Custom software', mark: true }, 4.4, 0.75, [-4.4, 3.65, -HD + 0.13]);
  b.display('erp', 5.4, 2.65, [-1.4, 1.82, -HD + 0.18]);
  b.display('services', 2.6, 1.5, [-6.4, 1.85, -HD + 0.18]);
  b.display('workflow', 2, 1.15, [2.5, 1.85, -HD + 0.18]);

  // Interactive process table
  rug(b, -3.6, 1.2, 6.2, 5);
  b.at(-3.6, 0, 1.1, 0, () => {
    b.shadow(0, 0, 4.6, 3);
    b.soft('black', [3.4, 0.14, 1.9], [0, 0.88, 0], 0.06);
    b.screen('workflow', 3.05, 1.6, [0, 0.953, 0], [-PI / 2, 0, 0]);
    b.box('ledCyan', [3.3, 0.02, 1.93], [0, 0.82, 0]);
    for (const x of [-1.25, 1.25]) b.soft('silver', [0.16, 0.82, 1.2], [x, 0.41, 0], 0.05);
  });
  b.person('talk', 0, -5.9, 1.1, -PI / 2, { key: true });
  b.person('stand', 9, -4.2, 2.55, 0, { key: true });
  b.person('talk', 14, -2.8, -0.35, PI);
  b.person('stand', 5, -1.35, 1.4, PI / 2);

  cabin(b, 6, -4.3, 4.8, 4.2, 'CONSULTATION', 'cabin');
  roundTable(b, 6, -4.3, 0.85, 'walnut');
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2 + 0.5;
    const x = 6 + Math.sin(a) * 1.3, z = -4.3 + Math.cos(a) * 1.3;
    chair(b, x, z, a);
    b.person('sit', 10 + i * 3, x, z - 0.02, a, { key: i === 0 });
  }
  b.display('dashboard', 1.9, 1.08, [6, 1.8, -HD + 0.2]);

  // Consultant workstations
  desk(b, 3, 2, 0, { screens: ['erp', 'dashboard'], top: 'walnut', person: 3, key: true });
  desk(b, 6.2, 2, 0, { screens: ['erp', 'services'], top: 'walnut', person: 18 });
  desk(b, 3, 4.5, 0, { screens: ['dashboard', 'erp'], top: 'walnut' });
  desk(b, 6.2, 4.5, 0, { screens: ['workflow', 'erp'], top: 'walnut', person: 23 });
  bookshelf(b, 8.65, 0.3, -PI / 2, 2.4, 2.1, 8);

  // Module pillars
  ['ERP', 'AUTOMATION', 'CUSTOM'].forEach((name, i) => {
    const z = -2.6 + i * 2.1;
    b.shadow(-8.1, z, 1.2, 1.2);
    b.soft('marbleDark', [0.7, 1.15, 0.7], [-8.1, 0.575, z], 0.04);
    b.box('ledCyan', [0.72, 0.03, 0.72], [-8.1, 1.08, z]);
    ring(b, 'ledBlue', 0.24, 0.025, [-8.1, 1.52, z], [0, PI / 2, 0]);
    b.geo('chrome', new OctahedronGeometry(0.13, 0), [-8.1, 1.52, z]);
    b.sign({ title: name }, 0.66, 0.2, [-7.74, 0.72, z], [0, PI / 2, 0]);
  });
  b.person('walk', 7, 0, 0, 0, { path: [[0.6, -5], [1.2, 0], [0.4, 5.4], [-3, 5.6], [-0.2, 3], [0, -2.4]], speed: 0.6 });

  plant(b, -8.2, -6.1, 1.25, 1);
  plant(b, 8.2, 6.15, 1.25, 2);
  plant(b, -8.2, 5.9, 1.2, 3);

  b.hit('erp', [-1.4, 1.82, -HD + 0.3], [5.4, 2.7, 0.2]);
  b.hit('process', [-3.6, 0.8, 1.1], [3.4, 0.8, 1.9]);
}

