import type { Builder } from '../builder';
import { chair, coffeeTable, glassWall, plant, ring, rug, sofa } from '../furniture';
import { HD, HW, shell } from './shell';

const PI = Math.PI;

export function lobby(b: Builder) {
  shell(b, 'marbleLight', 'VORTEX DIGITAL SOLUTIONS', { backWall: false, tile: 5 });

  // Brand wall with openings to the atrium on either side
  b.soft('marbleDark', [11.4, 4.35, 0.3], [0, 2.18, -HD], 0.05);
  for (const s of [-1, 1]) {
    glassWall(b, s * 7.9, -HD, s * HW, -HD, 3.5);
    for (let i = 0; i < 5; i++) {
      b.soft('silver', [0.07, 4.35, 0.12], [s * (4.35 + i * 0.3), 2.18, -HD + 0.2], 0.02);
      if (i % 2 === 0) b.box('ledBlue', [0.035, 4.1, 0.02], [s * (4.5 + i * 0.3), 2.18, -HD + 0.17]);
    }
  }
  b.box('ledCyan', [11.4, 0.04, 0.05], [0, 4.37, -HD + 0.1]);
  b.sign({ title: 'VORTEX', sub: 'DIGITAL SOLUTIONS PRIVATE LIMITED', mark: true }, 7.4, 1.7, [0, 2.85, -HD + 0.18]);
  ['ACADEMY', 'SOFTWARE', 'ENTERPRISE'].forEach((title, i) => {
    const x = (i - 1) * 2.6;
    b.soft('panel', [2.35, 0.48, 0.06], [x, 1.58, -HD + 0.18], 0.025);
    b.box('ledBlue', [1.8, 0.016, 0.02], [x, 1.35, -HD + 0.22]);
    b.sign({ title }, 2.1, 0.34, [x, 1.58, -HD + 0.22]);
  });

  // Curved reception counter
  const R = 3.1, cz = -5.7;
  for (let i = -7; i <= 7; i++) {
    const a = i * 0.108;
    b.at(Math.sin(a) * R, 0, cz + Math.cos(a) * R, a, () => {
      b.box('white', [0.34, 0.98, 0.16], [0, 0.55, 0]);
      b.box('marbleDark', [0.345, 0.62, 0.025], [0, 0.57, 0.09]);
      b.box('ledBlue', [0.35, 0.045, 0.02], [0, 0.17, 0.095]);
      b.box('ledCyan', [0.35, 0.014, 0.02], [0, 0.91, 0.095]);
      b.box('marbleLight', [0.37, 0.065, 0.5], [0, 1.08, -0.08]);
      b.box('black', [0.34, 0.08, 0.14], [0, 0.04, -0.02]);
    });
  }
  b.shadow(0, -2.9, 6.6, 2);
  b.sign({ title: 'RECEPTION' }, 1.8, 0.3, [0, 0.62, cz + R + 0.12]);
  for (const s of [-1, 1]) {
    b.at(s * 1.15, 0, -3.28, s * 0.36, () => {
      b.soft('black', [0.62, 0.37, 0.03], [0, 1.36, 0], 0.012);
      b.screen('dashboard', 0.58, 0.33, [0, 1.36, -0.019], [0, PI, 0]);
      b.rod('silver', [0, 1.1, 0], [0, 1.2, 0], 0.018);
    });
    chair(b, s * 1.15, -4.3, PI);
    b.person(s < 0 ? 'sit' : 'talk', s < 0 ? 1 : 6, s * 1.15, s < 0 ? -4.26 : -3.9, PI, { key: true });
  }
  b.person('talk', 2, 1.5, -1.55, 0.1, { key: true });

  // Floor medallion
  ring(b, 'ledBlue', 2.35, 0.022, [0, 0.025, 1.7]);
  ring(b, 'silver', 2.7, 0.03, [0, 0.02, 1.7]);
  b.sign({ title: '', mark: true }, 2.6, 2.6, [1.2, 0.03, 1.7], [-PI / 2, 0, 0]);

  // Visitor lounge
  rug(b, 6, 1.2, 5, 5.2);
  sofa(b, 7.8, 1.2, PI / 2, 2.8);
  sofa(b, 5.6, -1.2, 0, 2.4, 'fabricBlue');
  coffeeTable(b, 5.7, 1.2, 0.65);
  b.person('sit', 4, 7.72, 0.6, PI / 2, { key: true });
  b.person('sit', 9, 5.3, -1.16, PI);

  // Digital directory and second lounge
  b.at(-6.2, 0, -0.6, 0.42, () => {
    b.shadow(0, 0, 2.4, 1);
    b.soft('black', [1.9, 2.5, 0.16], [0, 1.35, 0], 0.05);
    b.screen('welcome', 1.75, 1.01, [0, 1.95, 0.085]);
    b.screen('course', 1.75, 1.01, [0, 0.82, 0.085]);
    b.box('ledCyan', [1.95, 0.03, 0.18], [0, 2.63, 0]);
    b.box('silver', [2.1, 0.08, 0.5], [0, 0.04, 0]);
  });
  rug(b, -6.2, 3.8, 4, 3.4, 'carpetGrey');
  sofa(b, -7.9, 3.8, -PI / 2, 2.4, 'fabricSand');
  coffeeTable(b, -6.1, 3.8, 0.5);

  for (const s of [-1, 1]) {
    plant(b, s * 8.2, -5.9, 1.45, 1);
    plant(b, s * 4.8, -6.1, 1.1, 2);
    plant(b, s * 3.6, 6.2, 1.15, 3);
    plant(b, s * 8.25, 6.15, 1.35, 4);
  }
  b.person('walk', 3, 0, 0, 0, { path: [[-3.8, 4.6], [-3.4, -0.4], [-6, -3.6], [-6.9, -5.2], [-4, -2], [-1, 4.4]], speed: 0.75, key: true });
  b.person('walk', 12, 0, 0, 0, { path: [[2.7, 5.8], [3.2, 0], [4.5, -3.8], [7.2, -4.4], [3.6, -2.4], [1.6, 3.6]], speed: 0.65 });

  b.hit('desk', [0, 0.7, -2.9], [5.2, 1.4, 1.2]);
  b.hit('wall', [0, 2.9, -HD + 0.25], [8, 2, 0.2]);
}
