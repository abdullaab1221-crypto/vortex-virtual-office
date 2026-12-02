import type { Builder } from '../builder';
import { desk, plant, ring } from '../furniture';
import { rng } from '../textures';
import { HD, shell } from './shell';

const PI = Math.PI;

function rack(b: Builder, x: number, z: number, seed: number) {
  const r = rng(seed * 71);
  b.at(x, 0, z, -PI / 2, () => {
    b.shadow(0, 0, 1.5, 1.4);
    b.soft('black', [0.92, 2.5, 0.8], [0, 1.27, 0], 0.04);
    for (let i = 0; i < 12; i++) {
      const y = 0.32 + i * 0.17;
      b.box('steel', [0.8, 0.125, 0.02], [0, y, 0.405]);
      for (let k = 0; k < 5; k++)
        if (r() > 0.35) b.box(r() > 0.75 ? 'ledViolet' : 'ledCyan', [0.032, 0.018, 0.012], [-0.3 + k * 0.07, y, 0.42]);
    }
    b.box('ledBlue', [0.94, 0.03, 0.82], [0, 2.54, 0]);
  });
}

export function ailab(b: Builder) {
  shell(b, 'tech', 'AI INNOVATION LAB', { tile: 6 });

  // Hologram plinth (the animated network floats above it)
  b.shadow(0, -0.8, 5.4, 5.4);
  b.cyl('black', 1.45, 1.65, 0.28, [0, 0.14, -0.8], undefined, 64);
  b.cyl('marbleDark', 1.22, 1.3, 0.2, [0, 0.38, -0.8], undefined, 64);
  ring(b, 'ledCyan', 1.34, 0.026, [0, 0.34, -0.8]);
  ring(b, 'ledViolet', 1.67, 0.02, [0, 0.07, -0.8]);
  b.cyl('ledCyan', 0.45, 0.45, 0.02, [0, 0.49, -0.8], undefined, 48);
  ring(b, 'ledBlue', 3.2, 0.014, [0, 0.025, -0.8]);
  ring(b, 'ledBlue', 3.55, 0.008, [0, 0.025, -0.8]);
  ring(b, 'silver', 1.8, 0.05, [0, 4.0, -0.8]);
  ring(b, 'ledViolet', 1.68, 0.025, [0, 3.98, -0.8]);

  b.sign({ title: 'AI INNOVATION LAB', sub: 'Agents · Automation · Research', mark: true, accent: '#8a7aff' }, 4.6, 0.8, [-3.6, 3.55, -HD + 0.13]);
  b.display('neural', 4.4, 2.2, [-3, 1.75, -HD + 0.18]);
  b.display('workflow', 5, 2.75, [3.4, 2.1, -HD + 0.18]);

  // Researcher benches
  desk(b, -5.6, 0.6, PI / 2, { screens: ['neural', 'code'], top: 'black', person: 7, key: true });
  desk(b, -5.6, 3.6, PI / 2, { screens: ['metrics', 'terminal'], top: 'black', person: 20 });
  desk(b, 5.2, 0.2, -PI / 2, { screens: ['workflow', 'metrics'], top: 'black', person: 15, key: true });
  desk(b, 5.2, 3.2, -PI / 2, { screens: ['code', 'neural'], top: 'black', person: 2 });

  // Agent demonstration kiosk
  b.at(-7, 0, -4.4, 0.65, () => {
    b.shadow(0, 0, 3, 1.6);
    b.cyl('steel', 0.85, 0.95, 0.12, [0, 0.06, 0], undefined, 40);
    ring(b, 'ledCyan', 0.9, 0.018, [0, 0.13, 0]);
    b.soft('black', [2.25, 1.38, 0.12], [0, 1.55, 0], 0.05);
    b.screen('agent', 2.12, 1.22, [0, 1.55, 0.066]);
    b.rod('silver', [0, 0.1, -0.08], [0, 0.95, -0.08], 0.07);
    b.sign({ title: 'VORTEX AI AGENT' }, 2, 0.28, [0, 2.42, 0.06]);
  });
  b.person('talk', 18, -5.7, -3.1, 0.75, { key: true });

  for (let i = 0; i < 4; i++) rack(b, 8.35, -5.9 + i * 1.02, i + 1);
  b.person('stand', 11, 6.9, -4.4, -PI / 2);
  b.person('talk', 22, 2.9, -5.5, 0.35, { key: true });
  b.person('walk', 17, 0, 0, 0, { path: [[-2.8, 2.4], [0, 4.4], [2.8, 2.4], [2.9, -2.6], [0, -4.1], [-2.9, -2.4]], speed: 0.55 });

  plant(b, -8.2, 6.1, 1.2, 1);
  plant(b, 8.2, 6.1, 1.2, 2);

  b.hit('core', [0, 1.9, -0.8], [2.6, 2.8, 2.6]);
  b.hit('agent', [-7, 1.55, -4.4], [2, 1.6, 1.2]);
  b.hit('pipeline', [3.4, 2.1, -HD + 0.3], [5, 2.8, 0.2]);
}
