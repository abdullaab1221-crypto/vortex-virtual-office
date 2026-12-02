import type { Builder } from '../builder';
import { bookshelf, cabin, chair, desk, glassWall, plant, roundTable, rug, sofa } from '../furniture';
import { HD, shell } from './shell';

const PI = Math.PI;

export function academy(b: Builder) {
  shell(b, 'oak', 'VORTEX ACADEMY', { tile: 5 });

  // Smart classroom
  b.display('lesson', 5.6, 2.72, [-3, 1.95, -HD + 0.18]);
  b.sign({ title: 'VORTEX ACADEMY', sub: 'Learn by building', mark: true }, 4.2, 0.72, [3.2, 3.55, -HD + 0.13]);
  b.display('course', 3.1, 1.78, [2, 1.9, -HD + 0.18]);
  // Instructor podium
  b.soft('walnut', [0.7, 1.05, 0.5], [-6.5, 0.53, -5], 0.06);
  b.box('ledCyan', [0.72, 0.03, 0.52], [-6.5, 0.14, -5]);
  b.screen('lesson', 0.5, 0.3, [-6.5, 1.065, -5], [-PI / 2, 0, 0]);
  b.person('present', 8, 0.35, -5.35, PI + 0.35, { key: true });

  rug(b, -2.5, 1.1, 8.4, 8);
  const screens = ['code', 'lesson', 'api'] as const;
  [-2.1, 0.5, 3.1].forEach((z, r) =>
    [-5.1, -2.5, 0.1].forEach((x, c) => {
      const present = (r + c * 2) % 4 !== 3;
      desk(b, x, z, 0, {
        screens: [screens[(r + c) % 3]], top: 'oak', chairMat: 'fabricBlue',
        person: present ? 3 + r * 3 + c : undefined, key: c === 1,
      });
    }),
  );

  // Mentoring cabin
  cabin(b, 6, -4.3, 4.8, 4.2, 'PRACTICE LAB', 'cabin');
  roundTable(b, 6, -4.3, 0.75);
  chair(b, 4.85, -4.3, -PI / 2);
  chair(b, 7.15, -4.3, PI / 2);
  b.person('sit', 5, 4.9, -4.3, -PI / 2, { key: true });
  b.person('sit', 14, 7.1, -4.3, PI / 2);
  b.display('code', 1.8, 1.03, [6, 1.7, -HD + 0.2]);

  // Second classroom
  glassWall(b, 3, -0.6, 3, 5.4, 2.7, 1.5);
  b.display('course', 3.4, 1.9, [8.75, 1.95, 2.4], -PI / 2);
  desk(b, 6.3, 1.4, -PI / 2, { screens: ['code'], top: 'oak', chairMat: 'fabricBlue', person: 16, key: true });
  desk(b, 6.3, 3.9, -PI / 2, { screens: ['lesson'], top: 'oak', chairMat: 'fabricBlue', person: 19 });
  desk(b, 4.15, 2.65, -PI / 2, { screens: ['api'], top: 'oak', chairMat: 'fabricBlue' });
  b.person('talk', 10, 7.75, 0.1, 2.6);
  b.sign({ title: 'CLASSROOM B' }, 2, 0.32, [3, 3, 2.4], [0, PI / 2, 0]);

  // Library corner
  bookshelf(b, -8.65, 1.1, PI / 2, 3.2, 2.5, 4);
  sofa(b, -7.5, 4.9, -PI / 2, 1.7, 'fabricSand');
  b.person('sit', 13, -7.5, 4.9, -PI / 2);

  plant(b, -8.2, -6.1, 1.3, 1);
  plant(b, 3.1, -6.1, 1, 2);
  plant(b, 8.2, 6.1, 1.3, 3);
  plant(b, -3.5, 6.2, 1, 4);

  b.hit('board', [-3, 1.95, -HD + 0.3], [5.6, 2.8, 0.2]);
  b.hit('library', [-8.5, 1.3, 1.1], [0.7, 2.5, 3.2]);
}
