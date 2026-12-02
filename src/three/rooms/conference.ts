import type { Builder } from '../builder';
import { chair, plant, rug } from '../furniture';
import { HD, shell } from './shell';

const PI = Math.PI;

export function conference(b: Builder) {
  shell(b, 'carpet', 'CONFERENCE ROOM', { tile: 3 });

  b.soft('walnut', [8.6, 3.9, 0.1], [0, 2.1, -HD + 0.14], 0.03);
  b.display('deck', 5.2, 2.55, [0, 1.95, -HD + 0.27]);
  b.sign({ title: 'THE BOARDROOM', mark: true }, 3, 0.44, [0, 3.72, -HD + 0.21]);
  b.display('video', 2.5, 1.45, [-6, 1.95, -HD + 0.18]);
  b.display('dashboard', 2.5, 1.45, [6, 1.95, -HD + 0.18]);

  rug(b, 0, 0.5, 7, 10.4, 'carpetGrey');
  b.shadow(0, 0.5, 4.8, 8.8);
  b.soft('marbleDark', [2.5, 0.09, 6.8], [0, 0.765, 0.5], 0.045);
  b.box('silver', [2.42, 0.03, 6.7], [0, 0.71, 0.5]);
  b.box('ledBlue', [0.03, 0.012, 5.8], [0, 0.813, 0.5]);
  for (const z of [-1.7, 2.7]) {
    b.soft('steel', [1.2, 0.66, 0.35], [0, 0.37, z], 0.06);
    b.box('ledCyan', [1.22, 0.02, 0.37], [0, 0.09, z]);
  }
  let v = 0;
  for (let i = 0; i < 5; i++) {
    const z = -2.2 + i * 1.35;
    for (const s of [-1, 1]) {
      chair(b, s * 1.65, z, (s * PI) / 2);
      if ((i * 2 + (s > 0 ? 1 : 0)) % 4 !== 2) b.person('sit', (v += 5), s * 1.6, z, (s * PI) / 2, { key: i % 2 === 0 });
      b.soft('black', [0.36, 0.014, 0.26], [s * 0.82, 0.818, z], 0.006);
      b.screen(i % 2 ? 'deck' : 'dashboard', 0.32, 0.22, [s * 0.82, 0.828, z], [-PI / 2, (s * PI) / 2, 0]);
      b.cyl('glass', 0.032, 0.028, 0.12, [s * 0.75, 0.87, z + 0.4], undefined, 12);
    }
  }
  chair(b, 0, 4.55, 0);
  b.person('present', 8, 3.5, -5.5, PI - 0.4, { key: true });

  // Linear light over the table
  b.soft('black', [0.46, 0.09, 5.6], [0, 3.18, 0.5], 0.04);
  b.box('ledWhite', [0.36, 0.014, 5.4], [0, 3.128, 0.5]);
  for (const z of [-2, 3]) b.rod('steel', [0, 3.2, z], [0, 4.2, z], 0.008);

  // Credenza
  for (const s of [-1, 1]) {
    b.shadow(s * 8.2, 0, 1.4, 5);
    b.soft('walnut', [0.65, 0.82, 4], [s * 8.4, 0.45, 0], 0.04);
    b.box('marbleLight', [0.7, 0.04, 4.1], [s * 8.4, 0.88, 0]);
    b.box('ledBlue', [0.02, 0.016, 3.8], [s * 8.06, 0.1, 0]);
    for (const z of [-1.3, 0, 1.3]) b.cyl(z ? 'silver' : 'white', 0.09, 0.13, 0.34, [s * 8.4, 1.07, z]);
    plant(b, s * 8.15, -5.9, 1.4, s > 0 ? 1 : 2);
    plant(b, s * 8.15, 5.9, 1.25, s > 0 ? 3 : 4);
  }
  b.hit('screen', [0, 1.95, -HD + 0.45], [5.2, 2.6, 0.2]);
  b.hit('table', [0, 0.8, 0.5], [2.5, 0.4, 6.8]);
}
