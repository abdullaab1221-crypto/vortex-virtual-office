import { PlaneGeometry } from 'three';
import type { Builder } from '../builder';
import type { MatKey } from '../materials';
import { glassWall } from '../furniture';
import { ROOM_D, ROOM_W, WALL_H } from '../../data/rooms';

export const HW = ROOM_W / 2;
export const HD = ROOM_D / 2;

/** Floor, feature wall, glazing, columns and architectural light lines. */
export function shell(b: Builder, floor: MatKey, title: string, opts: { backWall?: boolean; tile?: number } = {}) {
  const { backWall = true, tile = 4 } = opts;
  b.floor(floor, ROOM_W, ROOM_D, 0, 0.006, 0, tile);
  for (const s of [-1, 1]) {
    b.box('ledBlue', [ROOM_W, 0.03, 0.05], [0, 0.025, s * (HD + 0.12)]);
    b.box('ledBlue', [0.05, 0.03, ROOM_D], [s * (HW + 0.12), 0.025, 0]);
    glassWall(b, s * HW, -HD, s * HW, HD, 3.5, 2);
    b.box('steel', [0.14, 0.14, ROOM_D], [s * HW, WALL_H, 0]);
    b.box('ledWhite', [0.03, 0.02, ROOM_D - 0.5], [s * (HW - 0.09), WALL_H - 0.05, 0]);
    for (const z of [-HD, HD]) {
      b.cyl('silver', 0.14, 0.14, WALL_H + 0.1, [s * HW, WALL_H / 2, z]);
      b.cyl('ledCyan', 0.148, 0.148, 0.05, [s * HW, 3.62, z]);
    }
    // Front glazing, leaving a wide entrance
    glassWall(b, s * 2.8, HD, s * HW, HD, 3.5, 2.1);
    b.box('silver', [0.12, WALL_H, 0.14], [s * 2.8, WALL_H / 2, HD]);
    b.box('ledBlue', [0.03, 3.4, 0.16], [s * 2.72, 1.75, HD]);
  }
  b.box('steel', [ROOM_W, 0.14, 0.14], [0, WALL_H, HD]);
  b.box('panel', [5.7, 0.58, 0.16], [0, 3.86, HD]);
  b.sign({ title, mark: true }, 5.3, 0.46, [0, 3.86, HD + 0.09]);

  if (!backWall) return;
  b.box('wall', [ROOM_W, WALL_H, 0.22], [0, WALL_H / 2, -HD - 0.02]);
  b.box('steel', [ROOM_W, 0.1, 0.28], [0, WALL_H + 0.03, -HD]);
  b.box('ledBlue', [ROOM_W - 0.4, 0.025, 0.02], [0, 0.16, -HD + 0.11]);
  b.box('ledWhite', [ROOM_W - 0.4, 0.02, 0.02], [0, WALL_H - 0.14, -HD + 0.11]);
  // Acoustic fins at both ends of the wall
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) b.soft('panel', [0.11, WALL_H - 0.5, 0.09], [s * (HW - 0.4 - i * 0.24), WALL_H / 2, -HD + 0.13], 0.025);
}

/** Open architectural ceiling, shown only while the camera is inside a room. */
export function ceiling(b: Builder) {
  const y = WALL_H + 0.09;
  b.geo('ceiling', new PlaneGeometry(ROOM_W, ROOM_D), [0, y + 0.02, 0], [Math.PI / 2, 0, 0]);
  for (const x of [-6, -2, 2, 6]) {
    b.box('black', [0.3, 0.07, ROOM_D - 1.6], [x, y - 0.02, 0]);
    b.box('ledWhite', [0.14, 0.015, ROOM_D - 2.2], [x, y - 0.062, 0]);
  }
  for (const z of [-5.2, 0, 5.2]) b.box('steel', [ROOM_W - 0.4, 0.1, 0.12], [0, y - 0.04, z]);
  for (const x of [-4, 4])
    for (const z of [-3, 2.6]) {
      b.cyl('silver', 0.17, 0.17, 0.05, [x, y - 0.03, z]);
      b.cyl('ledWhite', 0.11, 0.11, 0.02, [x, y - 0.065, z]);
    }
}
