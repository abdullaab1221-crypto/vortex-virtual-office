import type { Builder } from '../builder';
import { cabin, chair, desk, pendant, plant, rug } from '../furniture';
import type { ScreenKind } from '../screens';
import { HD, shell } from './shell';

const PI = Math.PI;

export function software(b: Builder) {
  shell(b, 'carpetGrey', 'SOFTWARE DEVELOPMENT', { tile: 3 });

  b.sign({ title: 'VORTEX SOFTWARE', sub: 'Software Development Department', mark: true }, 4.4, 0.75, [2.6, 3.55, -HD + 0.13]);
  b.display('kanban', 4.2, 2.35, [-4.1, 2.05, -HD + 0.18]);
  b.display('terminal', 2.7, 1.55, [-0.2, 1.85, -HD + 0.18]);
  b.display('dashboard', 2.2, 1.26, [2.6, 1.85, -HD + 0.18]);

  // Back-to-back engineering pods
  const sets: ScreenKind[][] = [['code', 'terminal'], ['api', 'dashboard'], ['code', 'kanban'], ['api', 'terminal']];
  let n = 0;
  [-4.8, 0.1].forEach((cx, c) =>
    [-2.2, 2.7].forEach((cz, r) => {
      rug(b, cx, cz, 4.5, 3.9, 'carpet');
      for (const s of [-1, 1])
        for (const side of [1, -1]) {
          const present = !(c === 1 && r === 1 && s === 1 && side === 1);
          desk(b, cx + s * 0.97, cz + side * 0.45, side > 0 ? 0 : PI, {
            screens: sets[n % 4], person: present ? n + 1 : undefined, key: s < 0 && side > 0,
          });
          n++;
        }
      b.box('panel', [3.8, 0.34, 0.05], [cx, 0.9, cz]);
      b.box('ledCyan', [3.8, 0.016, 0.06], [cx, 1.08, cz]);
      pendant(b, cx - 1, cz, 2.85, 0.28);
      pendant(b, cx + 1, cz, 2.85, 0.28);
    }),
  );

  // Team lead cabin
  cabin(b, 6.2, -4.3, 4.6, 4.2, 'TEAM LEAD', 'cabin');
  desk(b, 6.4, -4.7, 0, { screens: ['dashboard', 'code', 'kanban'], top: 'walnut', person: 6, key: true });
  chair(b, 5, -2.9, PI + 0.4, 'fabricBlue');
  b.display('metrics', 1.9, 1.05, [6.2, 2, -HD + 0.2]);

  // Product showcase
  ([['agent', 'AI AGENT', 1.1], ['pos', 'RESTAURANT OS', 3.9]] as const).forEach(([kind, name, z]) => {
    b.at(7.4, 0, z, -PI / 2 - 0.12, () => {
      b.shadow(0, 0, 2.6, 1.2);
      b.soft('black', [2.1, 1.28, 0.1], [0, 1.5, 0], 0.04);
      b.screen(kind, 1.98, 1.14, [0, 1.5, 0.056]);
      b.rod('silver', [0, 0, -0.05], [0, 0.9, -0.05], 0.06);
      b.cyl('steel', 0.48, 0.55, 0.07, [0, 0.035, 0]);
      b.box('panel', [1.9, 0.3, 0.06], [0, 2.34, 0]);
      b.sign({ title: name }, 1.75, 0.24, [0, 2.34, 0.04]);
    });
  });
  b.person('talk', 21, 5.9, 2.5, -PI / 2 - 0.3, { key: true });
  b.person('walk', 4, 0, 0, 0, { path: [[-7.8, -5.2], [-2.4, -5.3], [2.7, -4.4], [3.2, 0], [2.8, 5.6], [-2.4, 5.9], [-7.8, 5.2], [-7.9, 0]], speed: 0.7 });

  plant(b, -8.25, -6.15, 1.3, 1);
  plant(b, 3.2, -6.15, 0.9, 2);
  plant(b, 8.2, 6.15, 1.3, 3);
  plant(b, 4, 6.2, 1, 4);

  b.hit('board', [-4.1, 2.05, -HD + 0.3], [4.2, 2.4, 0.2]);
  b.hit('pods', [-2.35, 0.8, -2.2], [8.6, 1.1, 3]);
}
