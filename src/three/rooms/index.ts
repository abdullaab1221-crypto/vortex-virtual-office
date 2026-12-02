import { Builder, type Built } from '../builder';
import type { RoomId } from '../../data/rooms';
import { academy } from './academy';
import { ailab } from './ailab';
import { cafe } from './cafe';
import { campus } from './campus';
import { conference } from './conference';
import { demo } from './demo';
import { enterprise } from './enterprise';
import { lobby } from './lobby';
import { ceiling } from './shell';
import { software } from './software';

const ROOM_BUILDERS: Record<RoomId, (b: Builder) => void> = {
  lobby, academy, ailab, software, enterprise, conference, demo, cafe,
};

function run(fn: (b: Builder) => void): Built {
  const b = new Builder();
  fn(b);
  return b.build();
}

let cache: { rooms: Record<RoomId, Built>; campus: Built; ceiling: Built } | null = null;

export function office() {
  return (cache ??= {
    rooms: Object.fromEntries(Object.entries(ROOM_BUILDERS).map(([id, fn]) => [id, run(fn)])) as Record<RoomId, Built>,
    campus: run(campus),
    ceiling: run(ceiling),
  });
}
