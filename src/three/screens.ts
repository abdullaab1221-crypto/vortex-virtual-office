/**
 * Software interfaces drawn on canvas and shown on the office displays.
 * All figures are illustrative placeholders, not company data.
 */
import * as THREE from 'three';
import { canvas, drawMark, FONT, rng, toTexture } from './textures';

type G = CanvasRenderingContext2D;
const W = 640, H = 368;

const C = {
  bg: '#07142b', panel: '#0e2147', line: '#1d3a6e', text: '#e6f1ff', dim: '#7f9cc7',
  blue: '#2f8bff', cyan: '#3fe0ff', green: '#3ee6a8', amber: '#ffc15e', violet: '#9a8bff',
};

function rr(g: G, x: number, y: number, w: number, h: number, fill: string, r = 8) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function tx(g: G, s: string, x: number, y: number, size = 14, color = C.text, weight = 500, align: CanvasTextAlign = 'left') {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
function head(g: G, title: string, tag: string, color = C.blue) {
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#0b1c3d'; g.fillRect(0, 0, W, 42);
  g.fillStyle = color; g.fillRect(0, 41, W, 2);
  drawMark(g, 24, 21, 28);
  tx(g, title, 48, 22, 17, C.text, 700);
  tx(g, tag, W - 16, 22, 13, C.dim, 500, 'right');
}
function chart(g: G, x: number, y: number, w: number, h: number, t: number, color: string, seed: number) {
  g.beginPath();
  for (let i = 0; i <= 30; i++) {
    const v = 0.5 + 0.28 * Math.sin(i * 0.42 + t * 0.9 + seed) + 0.14 * Math.sin(i * 1.3 + seed * 3 - t * 0.5);
    const px = x + (w * i) / 30, py = y + h - v * h;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.strokeStyle = color; g.lineWidth = 3; g.stroke();
  g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath();
  g.globalAlpha = 0.16; g.fillStyle = color; g.fill(); g.globalAlpha = 1;
}
function bars(g: G, x: number, y: number, w: number, h: number, n: number, t: number, color: string) {
  const bw = w / n;
  for (let i = 0; i < n; i++) {
    const v = 0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 0.4));
    rr(g, x + i * bw + 3, y + h - v * h, bw - 6, v * h, color, 3);
  }
}
function rows(g: G, x: number, y: number, widths: number[], data: string[][], rowH = 30, hi = -1) {
  data.forEach((row, i) => {
    const ry = y + i * rowH;
    if (i === hi) rr(g, x - 8, ry - rowH / 2 + 2, widths.reduce((a, b) => a + b, 0) + 8, rowH - 4, '#163569', 6);
    let cx = x;
    row.forEach((cell, j) => {
      tx(g, cell, cx, ry, 13, i === 0 ? C.dim : C.text, i === 0 ? 600 : 500);
      cx += widths[j];
    });
  });
}

const SOURCE: Record<string, string[]> = {
  code: [
    "import { createAgent } from '@vortex/agent';", '', 'export const support = createAgent({',
    "  name: 'support',", '  tools: [orders, calendar, knowledge],', '  approve: (action) => action.risk > 0,', '});', '',
    'support.on("message", async (ctx) => {', '  const intent = await ctx.understand();', '  const plan = await ctx.plan(intent);',
    '  return ctx.act(plan);', '});',
  ],
  api: [
    'router.post("/orders", auth, async (req, res) => {', '  const order = OrderSchema.parse(req.body);',
    '  const saved = await db.orders.create(order);', '  await queue.publish("kitchen", saved.id);',
    '  res.status(201).json(saved);', '});', '', 'router.get("/tables", async (_req, res) => {',
    '  const tables = await db.tables.findMany();', '  res.json(tables);', '});',
  ],
};

function codeScreen(g: G, t: number, key: 'code' | 'api') {
  head(g, key === 'code' ? 'agent.ts' : 'orders.routes.ts', 'Vortex Studio');
  g.fillStyle = '#0a1936'; g.fillRect(0, 43, 120, H);
  ['src', '  agents', '  routes', '  ui', '  data', 'tests', 'package.json'].forEach((f, i) => tx(g, f, 14, 66 + i * 24, 12, i === 1 ? C.cyan : C.dim));
  const lines = SOURCE[key];
  const total = lines.join('').length + 30;
  let budget = Math.floor((t * 26) % total) + total * 0.45;
  lines.forEach((l, i) => {
    const y = 62 + i * 22;
    tx(g, String(i + 1), 142, y, 11, '#47628f', 500, 'right');
    const shown = l.slice(0, Math.max(0, budget));
    budget -= l.length;
    g.font = '500 13px ui-monospace, Menlo, Consolas, monospace';
    g.textAlign = 'left';
    let x = 154;
    for (const part of shown.split(/(\b(?:import|from|export|const|await|async|return)\b|'[^']*'?|"[^"]*"?)/)) {
      g.fillStyle = /^(import|from|export|const|await|async|return)$/.test(part) ? C.violet : /^['"]/.test(part) ? C.green : C.text;
      g.fillText(part, x, y); x += g.measureText(part).width;
    }
  });
}

const draw: Record<string, (g: G, t: number) => void> = {
  code: (g, t) => codeScreen(g, t, 'code'),
  api: (g, t) => codeScreen(g, t, 'api'),
  terminal: (g, t) => {
    head(g, 'Terminal', 'build pipeline', C.green);
    const log = ['$ npm run test', 'running unit tests…', '✓ orders.spec', '✓ tables.spec', '✓ agent.tools.spec', '$ npm run build', 'compiling modules…', '✓ bundle ready', '$ deploy --env staging', 'uploading artefacts…', '✓ staging updated', '$ monitor --watch', 'health checks passing'];
    const n = Math.floor(t * 1.6) % log.length;
    for (let i = 0; i < 12; i++) {
      const line = log[(n + i + 2) % log.length];
      g.font = '500 15px ui-monospace, Menlo, Consolas, monospace';
      g.textAlign = 'left';
      g.fillStyle = line.startsWith('✓') ? C.green : line.startsWith('$') ? C.cyan : C.dim;
      g.fillText(line, 22, 70 + i * 24);
    }
  },
  dashboard: (g, t) => {
    head(g, 'Operations dashboard', 'sample view');
    ['Requests', 'Response', 'Uptime'].forEach((n, i) => {
      rr(g, 14 + i * 208, 56, 196, 78, C.panel);
      tx(g, n, 28 + i * 208, 76, 13, C.dim);
      chart(g, 28 + i * 208, 90, 168, 32, t + i, [C.blue, C.cyan, C.green][i], i * 2);
    });
    rr(g, 14, 146, 400, 208, C.panel); tx(g, 'Activity', 30, 168, 13, C.dim);
    chart(g, 30, 186, 368, 150, t * 0.7, C.cyan, 4);
    rr(g, 426, 146, 200, 208, C.panel); tx(g, 'Workload', 442, 168, 13, C.dim);
    bars(g, 440, 186, 172, 150, 7, t, C.blue);
  },
  kanban: (g, t) => {
    head(g, 'Delivery board', 'current sprint', C.cyan);
    const cols = [['To do', 'Invoice export', 'Table merge', 'Role settings'], ['Building', 'Agent tools', 'Kitchen view'], ['Testing', 'Login flow', 'Reports API'], ['Done', 'Menu editor', 'Audit log', 'Search']];
    cols.forEach((c, i) => {
      const x = 12 + i * 156;
      rr(g, x, 56, 148, 298, '#0b1b3a');
      tx(g, c[0], x + 12, 76, 14, C.text, 700);
      c.slice(1).forEach((card, j) => {
        const y = 94 + j * 66;
        rr(g, x + 8, y, 132, 56, C.panel);
        g.fillStyle = [C.amber, C.blue, C.violet, C.green][i]; g.fillRect(x + 8, y + 8, 3, 40);
        tx(g, card, x + 20, y + 20, 12);
        rr(g, x + 20, y + 36, 40 + 40 * Math.abs(Math.sin(j + i + t * 0.2)), 5, C.line, 2);
      });
    });
  },
  erp: (g, t) => {
    head(g, 'Vortex ERP workspace', 'sample data', C.cyan);
    g.fillStyle = '#0a1936'; g.fillRect(0, 43, 136, H);
    const mods = ['Overview', 'Finance', 'Inventory', 'Sales', 'HR', 'Procurement', 'Reports'];
    const active = Math.floor(t / 2.5) % mods.length;
    mods.forEach((m, i) => { if (i === active) rr(g, 8, 56 + i * 38, 120, 30, C.blue, 6); tx(g, m, 20, 71 + i * 38, 13, i === active ? '#fff' : C.dim, 600); });
    rr(g, 148, 56, 238, 134, C.panel); tx(g, `${mods[active]} trend`, 162, 76, 13, C.dim); chart(g, 162, 92, 210, 84, t, C.blue, active);
    rr(g, 396, 56, 230, 134, C.panel); tx(g, 'By department', 410, 76, 13, C.dim); bars(g, 408, 92, 204, 86, 6, t + active, C.cyan);
    rr(g, 148, 200, 478, 154, C.panel);
    rows(g, 164, 220, [110, 170, 100, 80], [['Reference', 'Item', 'Status', 'Owner'], ['PO-1042', 'Workstation order', 'Approved', 'Ops'], ['INV-2210', 'Supplier invoice', 'Review', 'Finance'], ['SO-0871', 'Software licence', 'Open', 'Sales'], ['LV-0093', 'Leave request', 'Approved', 'HR']], 29, 1 + (Math.floor(t) % 4));
  },
  workflow: (g, t) => {
    head(g, 'Automation pipeline', 'illustrative', C.violet);
    const nodes = ['Trigger', 'Understand', 'Decide', 'Approve', 'Act'];
    const pos: [number, number][] = [[70, 130], [195, 232], [320, 130], [445, 232], [570, 130]];
    g.strokeStyle = C.line; g.lineWidth = 4;
    g.beginPath(); pos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    const p = (t * 0.55) % 4, i = Math.floor(p), f = p - i;
    const dx = pos[i][0] + (pos[i + 1][0] - pos[i][0]) * f, dy = pos[i][1] + (pos[i + 1][1] - pos[i][1]) * f;
    g.shadowColor = C.cyan; g.shadowBlur = 18; g.fillStyle = C.cyan; g.beginPath(); g.arc(dx, dy, 9, 0, 7); g.fill(); g.shadowBlur = 0;
    pos.forEach(([x, y], k) => {
      rr(g, x - 54, y - 28, 108, 56, k <= p ? '#14448f' : C.panel, 14);
      tx(g, nodes[k], x, y, 14, C.text, 700, 'center');
    });
    tx(g, 'Sensitive actions pause for human approval', W / 2, 320, 15, C.dim, 500, 'center');
  },
  agent: (g, t) => {
    head(g, 'Vortex AI Agent', 'demo conversation', C.cyan);
    const msgs: [boolean, string][] = [[true, 'Can you check the status of my order?'], [false, 'Sure. Looking up the latest order…'], [false, 'It is packed and ready for dispatch.'], [true, 'Please send me a confirmation.'], [false, 'Draft ready. Waiting for approval.']];
    const n = 1 + (Math.floor(t * 0.7) % msgs.length);
    msgs.slice(0, n).forEach(([me, m], i) => {
      g.font = `500 14px ${FONT}`;
      const w = g.measureText(m).width + 28;
      const x = me ? 452 - w : 18;
      rr(g, x, 56 + i * 56, w, 40, me ? '#1759c4' : C.panel, 14);
      tx(g, m, x + 14, 76 + i * 56, 14);
    });
    rr(g, 468, 56, 158, 298, C.panel);
    tx(g, 'Agent steps', 482, 78, 13, C.dim, 600);
    ['Understand', 'Search', 'Draft', 'Approval'].forEach((s, i) => {
      const done = i < n - 1;
      g.fillStyle = done ? C.green : C.line; g.beginPath(); g.arc(488, 116 + i * 40, 7, 0, 7); g.fill();
      tx(g, s, 504, 117 + i * 40, 13, done ? C.text : C.dim);
    });
    for (let i = 0; i < 18; i++) rr(g, 482 + i * 7.4, 320 - Math.abs(Math.sin(t * 3 + i * 0.7)) * 30, 4, Math.abs(Math.sin(t * 3 + i * 0.7)) * 30 + 3, C.cyan, 2);
  },
  neural: (g, t) => {
    head(g, 'Research · network activity', 'visualisation', C.violet);
    const layers = [4, 6, 7, 5, 3];
    const pts = layers.map((n, i) => Array.from({ length: n }, (_, j) => [70 + i * 125, 205 + (j - (n - 1) / 2) * 42] as [number, number]));
    for (let i = 0; i < pts.length - 1; i++)
      pts[i].forEach((a, j) => pts[i + 1].forEach((b, k) => {
        const v = Math.sin(t * 1.8 - i * 1.3 + j * 2.1 + k * 0.9);
        g.strokeStyle = v > 0.75 ? 'rgba(63,224,255,0.8)' : 'rgba(80,120,200,0.18)';
        g.lineWidth = v > 0.75 ? 2 : 1;
        g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
      }));
    pts.forEach((l, i) => l.forEach(([x, y], j) => {
      g.fillStyle = Math.sin(t * 2 - i + j) > 0.4 ? C.cyan : C.blue;
      g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
    }));
  },
  metrics: (g, t) => {
    head(g, 'Evaluation runs', 'illustrative', C.violet);
    rr(g, 14, 56, 612, 142, C.panel); chart(g, 28, 74, 584, 108, t * 0.5, C.violet, 1); chart(g, 28, 74, 584, 108, t * 0.5, C.cyan, 5);
    rr(g, 14, 208, 300, 146, C.panel); bars(g, 28, 224, 272, 116, 10, t, C.violet);
    rr(g, 324, 208, 302, 146, C.panel);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 12; x++) rr(g, 338 + x * 23, 222 + y * 24, 19, 20, `rgba(63,${150 + Math.round(70 * Math.sin(x + y * 2 + t))},255,${0.25 + 0.7 * Math.abs(Math.sin(x * 0.7 + y + t * 0.6))})`, 3);
  },
  pos: (g, t) => {
    head(g, 'Vortex Restaurant OS', 'point of sale · demo');
    const items = ['Grilled platter', 'Chicken burger', 'Margherita', 'Biryani', 'Green salad', 'Mint lemonade', 'Cappuccino', 'Brownie'];
    items.forEach((n, i) => {
      const x = 14 + (i % 2) * 190, y = 56 + Math.floor(i / 2) * 76;
      rr(g, x, y, 180, 66, i === Math.floor(t) % 8 ? '#1759c4' : C.panel);
      tx(g, n, x + 14, y + 26, 14, C.text, 600); tx(g, 'Tap to add', x + 14, y + 48, 11, C.dim);
    });
    rr(g, 400, 56, 226, 298, C.panel);
    tx(g, 'Table 6', 416, 78, 15, C.text, 700);
    items.slice(0, 1 + (Math.floor(t * 0.6) % 5)).forEach((n, i) => { tx(g, `1×  ${n}`, 416, 112 + i * 30, 13); });
    rr(g, 416, 300, 194, 40, C.blue); tx(g, 'Send to kitchen', 513, 321, 14, '#fff', 700, 'center');
  },
  kitchen: (g, t) => {
    head(g, 'Kitchen queue', 'Restaurant OS · demo', C.amber);
    for (let i = 0; i < 6; i++) {
      const x = 14 + (i % 3) * 206, y = 56 + Math.floor(i / 3) * 152;
      const state = (Math.floor(t * 0.4) + i) % 3;
      rr(g, x, y, 196, 142, C.panel);
      rr(g, x, y, 196, 32, ['#7a5410', '#14448f', '#0f6a4b'][state]);
      tx(g, `Table ${i + 2}`, x + 12, y + 17, 14, '#fff', 700);
      tx(g, ['New', 'Cooking', 'Ready'][state], x + 184, y + 17, 12, '#fff', 600, 'right');
      ['2× Burger', '1× Salad', '2× Lemonade'].forEach((s, j) => tx(g, s, x + 12, y + 58 + j * 24, 13));
    }
  },
  course: (g, t) => {
    head(g, 'Vortex Academy', 'sample programmes', C.cyan);
    const c = [['Web Development', C.blue], ['Python & AI', C.violet], ['UI/UX Design', C.cyan], ['Digital Business', C.green]];
    c.forEach(([n, col], i) => {
      const x = 16 + (i % 2) * 308, y = 58 + Math.floor(i / 2) * 150;
      rr(g, x, y, 298, 138, C.panel, 12);
      g.fillStyle = col; g.fillRect(x, y + 14, 5, 110);
      tx(g, n, x + 22, y + 34, 21, C.text, 700);
      tx(g, 'Lessons · Practice · Project', x + 22, y + 66, 13, C.dim);
      rr(g, x + 22, y + 96, 250, 9, C.line, 4);
      rr(g, x + 22, y + 96, 40 + 180 * (0.5 + 0.5 * Math.sin(t * 0.25 + i * 1.7)), 9, col, 4);
    });
  },
  lesson: (g, t) => {
    head(g, 'Lesson: Components & state', 'live classroom', C.cyan);
    tx(g, 'Building with React', 28, 82, 28, C.text, 700);
    ['Break the screen into components', 'Keep state close to where it is used', 'Pass data down, send events up', 'Practice: build a task list'].forEach((s, i) => {
      const on = i === Math.floor(t / 2) % 4;
      g.fillStyle = on ? C.cyan : C.line; g.beginPath(); g.arc(36, 134 + i * 48, 7, 0, 7); g.fill();
      tx(g, s, 56, 135 + i * 48, 18, on ? C.text : C.dim);
    });
    rr(g, 446, 118, 80, 44, C.blue); tx(g, 'App', 486, 141, 15, '#fff', 700, 'center');
    g.strokeStyle = C.line; g.lineWidth = 3;
    [410, 486, 562].forEach((x, i) => { g.beginPath(); g.moveTo(486, 162); g.lineTo(x, 224); g.stroke(); rr(g, x - 34, 224, 68, 40, C.panel); tx(g, ['List', 'Form', 'Nav'][i], x, 245, 14, C.text, 600, 'center'); });
  },
  deck: (g, t) => {
    head(g, 'Project review', 'boardroom', C.blue);
    tx(g, 'Roadmap', 30, 88, 34, C.text, 700);
    const phase = Math.floor(t / 2.5) % 4;
    g.fillStyle = C.line; g.fillRect(40, 216, 560, 5);
    g.fillStyle = C.cyan; g.fillRect(40, 216, 70 + phase * 150, 5);
    ['Discover', 'Design', 'Build', 'Launch'].forEach((s, i) => {
      const x = 70 + i * 160;
      g.fillStyle = i <= phase ? C.cyan : C.panel; g.beginPath(); g.arc(x, 218, 17, 0, 7); g.fill();
      tx(g, s, x, 262, 18, i <= phase ? C.text : C.dim, 700, 'center');
    });
    tx(g, 'Agree scope, owners and next steps for each stage', W / 2, 322, 15, C.dim, 500, 'center');
  },
  video: (g, t) => {
    head(g, 'Video meeting', 'preview', C.green);
    for (let i = 0; i < 4; i++) {
      const x = 14 + (i % 2) * 308, y = 54 + Math.floor(i / 2) * 154;
      const speaking = Math.floor(t / 3) % 4 === i;
      rr(g, x, y, 300, 146, speaking ? C.cyan : C.line, 12); rr(g, x + 3, y + 3, 294, 140, '#102650', 10);
      g.fillStyle = ['#4a6ea8', '#5b7fb9', '#3f5f97', '#6a8cc4'][i];
      g.beginPath(); g.arc(x + 150, y + 60, 27, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 150, y + 136, 62, 40, 0, Math.PI, 0); g.fill();
      tx(g, ['Design', 'Engineering', 'Client', 'Operations'][i], x + 16, y + 126, 13, C.text, 600);
    }
  },
  services: (g, t) => {
    head(g, 'Enterprise services', 'Vortex Enterprise', C.cyan);
    const s = ['ERP systems', 'Automation', 'Custom software', 'Integration', 'Dashboards', 'Support'];
    s.forEach((n, i) => {
      const x = 16 + (i % 3) * 206, y = 62 + Math.floor(i / 3) * 148;
      const on = Math.floor(t / 1.6) % 6 === i;
      rr(g, x, y, 196, 136, on ? '#14448f' : C.panel, 14);
      g.strokeStyle = on ? C.cyan : C.blue; g.lineWidth = 3; g.beginPath(); g.arc(x + 98, y + 50, 24, 0, Math.PI * (on ? 2 : 1.5)); g.stroke();
      tx(g, String(i + 1), x + 98, y + 51, 18, C.text, 700, 'center');
      tx(g, n, x + 98, y + 106, 15, C.text, 600, 'center');
    });
  },
  menu: (g) => {
    head(g, 'Vortex Café', 'today', C.amber);
    [['Coffee', 'Espresso · Cappuccino · Latte'], ['Tea', 'Karak · Green · Mint'], ['Cold', 'Lemonade · Iced coffee'], ['Kitchen', 'Sandwiches · Salads · Brownies']].forEach(([a, b], i) => {
      tx(g, a, 40, 92 + i * 70, 24, C.amber, 700); tx(g, b, 190, 92 + i * 70, 18, C.text);
      g.fillStyle = C.line; g.fillRect(40, 122 + i * 70, 560, 1);
    });
  },
  welcome: (g, t) => {
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#06122a'); grad.addColorStop(1, '#0d3374');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(63,224,255,${0.05 + i * 0.012})`; g.lineWidth = 2; g.beginPath(); g.ellipse(W / 2, 140, 60 + i * 34, 30 + i * 13, t * 0.12 + i * 0.35, 0, 7); g.stroke(); }
    drawMark(g, W / 2, 136, 130);
    tx(g, 'Welcome to Vortex', W / 2, 262, 40, C.text, 700, 'center');
    tx(g, ['Vortex Academy', 'Vortex Software', 'Vortex Enterprise'][Math.floor(t / 3) % 3], W / 2, 312, 20, C.cyan, 600, 'center');
  },
};

export type ScreenKind = 'code' | 'api' | 'terminal' | 'dashboard' | 'kanban' | 'erp' | 'workflow' | 'agent' | 'neural' | 'metrics' | 'pos' | 'kitchen' | 'course' | 'lesson' | 'deck' | 'video' | 'services' | 'menu' | 'welcome';

interface Live { texture: THREE.CanvasTexture; material: THREE.MeshBasicMaterial; paint: (t: number) => void }
const cache = new Map<ScreenKind, Live>();

/** One shared canvas per interface type, reused by every display that shows it. */
export function liveScreen(kind: ScreenKind): Live {
  let s = cache.get(kind);
  if (!s) {
    const [c, g] = canvas(W, H);
    const offset = rng(kind.length * 977 + kind.charCodeAt(0))() * 12;
    const texture = toTexture(c);
    const paint = (t: number) => { draw[kind](g, t + offset); texture.needsUpdate = true; };
    paint(0);
    s = { texture, paint, material: new THREE.MeshBasicMaterial({ map: texture, color: '#d9e4f2' }) };
    cache.set(kind, s);
  }
  return s;
}
