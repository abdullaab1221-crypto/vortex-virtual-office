import * as THREE from 'three';
import type { Builder } from '../builder';
import { glassWall, plant, ring, sofa } from '../furniture';

const PI = Math.PI;

/** The building plinth, corridors and central atrium. World coordinates. */
export function campus(b: Builder) {
  b.floor('stone', 64, 53, 0, -0.012, 0, 6);
  b.box('wall', [64.4, 0.7, 53.4], [0, -0.38, 0]);
  for (const s of [-1, 1]) {
    b.box('ledBlue', [64.5, 0.06, 0.06], [0, -0.14, s * 26.74]);
    b.box('ledBlue', [0.06, 0.06, 53.5], [s * 32.24, -0.14, 0]);
    // Corridor guide lights
    b.box('ledCyan', [58, 0.012, 0.045], [0, 0.002, s * 8.25]);
    b.box('ledCyan', [0.045, 0.012, 47], [s * 10, 0.002, 0]);
    glassWall(b, -31.5, s * 26, 31.5, s * 26, 1.1, 3);
    glassWall(b, s * 31.5, -26, s * 31.5, 26, 1.1, 3);
    for (const z of [-21, -12, -2, 2, 12, 21]) plant(b, s * 30.4, z, 1.7, Math.abs(z) + (s > 0 ? 1 : 0));
    for (const x of [-22, -12, 12, 22]) plant(b, x, s * 24.8, 1.5, Math.abs(x) + 3);
  }

  // Atrium
  b.floor('marbleDark', 18, 14, 0, 0.004, 0, 4.5);
  b.shadow(0, 0, 10, 10);
  b.cyl('silver', 3.45, 3.55, 0.32, [0, 0.16, 0], undefined, 80, true);
  b.geo('marbleLight', new THREE.RingGeometry(3.05, 3.55, 80), [0, 0.325, 0], [-PI / 2, 0, 0]);
  b.cyl('water', 3.08, 3.08, 0.05, [0, 0.23, 0], undefined, 80);
  ring(b, 'ledCyan', 3.04, 0.025, [0, 0.27, 0]);
  ring(b, 'ledBlue', 3.6, 0.02, [0, 0.04, 0]);
  ring(b, 'ledBlue', 5.1, 0.012, [0, 0.025, 0]);
  b.cyl('marbleDark', 1.1, 1.3, 0.75, [0, 0.38, 0], undefined, 64);
  ring(b, 'ledCyan', 1.13, 0.022, [0, 0.72, 0]);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      plant(b, sx * 7.7, sz * 5.6, 2.1, sx + sz + 5);
      plant(b, sx * 5.8, sz * 6, 1.2, sx - sz + 4);
    }
    sofa(b, sx * 6.6, 0, (-sx * PI) / 2, 3.2, sx > 0 ? 'fabricBlue' : 'fabric');
    glassWall(b, sx * 9, -4.2, sx * 9, 4.2, 1.1, 1.4);
  }
  b.person('sit', 5, -6.54, -0.7, -PI / 2, { key: true });
  b.person('sit', 14, 6.54, 0.8, PI / 2);
  b.person('talk', 11, 4.4, -4.4, 0.7);
  b.person('talk', 20, 5.3, -5.1, -2.45);

  const loop: [number, number][] = [[-10, -8.25], [0, -8.25], [10, -8.25], [10, 0], [10, 8.25], [0, 8.25], [-10, 8.25], [-10, 0]];
  const reversed = [...loop].reverse();
  b.person('walk', 2, 0, 0, 0, { path: loop, speed: 1, key: true });
  b.person('walk', 9, 0, 0, 0, { path: reversed, speed: 0.85 });
  b.person('walk', 15, 0, 0, 0, { path: [[-4.9, -2], [0, -5], [4.9, -2], [4.9, 2], [0, 5], [-4.9, 2]], speed: 0.7, key: true });
  b.person('walk', 18, 0, 0, 0, { path: [[-29.8, -8.2], [-12, -8.4], [-10.2, -22], [-9.8, -8.4], [-12, -7.9]], speed: 0.9 });
  b.person('walk', 7, 0, 0, 0, { path: [[29.8, 8.2], [12, 8.4], [10.2, 22], [9.8, 8.4], [12, 7.9]], speed: 0.8 });
}
