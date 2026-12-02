import type { Builder } from '../builder';
import { plant, ring } from '../furniture';
import { HD, shell } from './shell';

const PI = Math.PI;

export function demo(b: Builder) {
  shell(b, 'tech', 'PRODUCT DEMONSTRATION', { tile: 6 });

  ([[-4.2, 'agent', 'VORTEX AI AGENT', 'ledCyan'], [4.2, 'pos', 'VORTEX RESTAURANT OS', 'ledBlue']] as const).forEach(
    ([x, kind, name, light]) => {
      b.soft('black', [6.4, 4, 0.12], [x, 2.08, -HD + 0.14], 0.04);
      for (const s of [-1, 1]) b.box(light, [0.05, 3.9, 0.03], [x + s * 3.15, 2.08, -HD + 0.22]);
      b.sign({ title: name, sub: 'Interface demonstration', mark: true }, 5.2, 0.74, [x, 3.6, -HD + 0.22]);
      b.display(kind, 4.7, 2.52, [x, 1.78, -HD + 0.28]);
      b.shadow(x, -5, 7, 4);
      b.cyl('steel', 2.1, 2.2, 0.13, [x, 0.065, -5], [0, PI / 2, 0], 64);
      b.cyl('marbleDark', 2, 2, 0.03, [x, 0.145, -5], undefined, 64);
      ring(b, light, 2.1, 0.025, [x, 0.14, -5]);
      // Touch kiosk
      const kx = x + Math.sign(x) * 1.35;
      b.rod('silver', [kx, 0, -2.2], [kx, 1.05, -2.2], 0.045);
      b.cyl('steel', 0.34, 0.38, 0.04, [kx, 0.02, -2.2]);
      b.soft('black', [0.9, 0.06, 0.62], [kx, 1.1, -2.2], 0.025, [0.5, 0, 0]);
      b.screen(kind, 0.82, 0.54, [kx, 1.133, -2.182], [-PI / 2 + 0.5, 0, 0]);
      b.hit(kind === 'agent' ? 'agent' : 'restaurant', [x, 1.8, -HD + 0.5], [4.8, 2.6, 0.3]);
      b.hit(kind === 'agent' ? 'agent' : 'restaurant', [kx, 1.1, -2.2], [1, 0.6, 0.8]);
    },
  );
  b.person('present', 12, -1.15, -4.7, PI + 0.5, { key: true });
  b.person('talk', 1, 6.5, -4.1, PI - 0.9, { key: true });

  // Audience benches
  for (const x of [-4.2, 4.2])
    for (const z of [0.9, 3.1]) {
      b.shadow(x, z, 4.4, 1.3);
      b.soft('leather', [3.6, 0.22, 0.7], [x, 0.42, z], 0.1);
      for (const s of [-1, 1]) b.soft('silver', [0.1, 0.32, 0.55], [x + s * 1.45, 0.16, z], 0.03);
      b.box('ledBlue', [3.3, 0.02, 0.5], [x, 0.29, z]);
    }
  b.person('sit', 6, -5.2, 0.9, 0, { key: true });
  b.person('sit', 15, -3.4, 0.9, 0);
  b.person('sit', 10, 4.8, 3.1, 0);
  b.person('sit', 21, 3.4, 0.9, 0, { key: true });
  b.person('talk', 4, 0.9, 1.9, 2.4);
  b.person('stand', 17, -0.4, 1, -0.5);

  b.display('kitchen', 2.8, 1.58, [8.75, 1.9, 0.6], -PI / 2);
  b.display('metrics', 2.8, 1.58, [-8.75, 1.9, 0.6], PI / 2);
  for (const s of [-1, 1]) {
    plant(b, s * 8.2, 6.1, 1.3, s > 0 ? 1 : 2);
    plant(b, s * 8.2, -5.9, 1.1, s > 0 ? 3 : 4);
  }
  ring(b, 'ledViolet', 1.1, 0.02, [0, 0.025, -2.6]);
  b.cyl('marbleDark', 0.55, 0.62, 0.95, [0, 0.48, -2.6], undefined, 40);
  ring(b, 'ledCyan', 0.57, 0.02, [0, 0.9, -2.6]);
}
