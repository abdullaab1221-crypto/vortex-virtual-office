import { useState } from 'react';

const MENU = [
  ['Chicken burger', 650], ['Grilled platter', 1450], ['Margherita pizza', 1100], ['Biryani', 550],
  ['Green salad', 380], ['Mint lemonade', 250], ['Cappuccino', 420], ['Brownie', 300],
] as const;

type Lines = Record<string, number>;
interface Ticket { id: number; table: number; lines: Lines; stage: 0 | 1 | 2 }
const STAGE = ['New', 'Cooking', 'Ready'] as const;
const price = (name: string) => MENU.find((m) => m[0] === name)![1];
const total = (l: Lines) => Object.entries(l).reduce((s, [n, q]) => s + price(n) * q, 0);

export function RestaurantDemo() {
  const [tab, setTab] = useState<'tables' | 'order' | 'kitchen'>('tables');
  const [table, setTable] = useState(2);
  const [carts, setCarts] = useState<Record<number, Lines>>({ 2: { 'Chicken burger': 2, 'Mint lemonade': 2 } });
  const [tickets, setTickets] = useState<Ticket[]>([
    { id: 101, table: 5, lines: { Biryani: 3, 'Green salad': 1 }, stage: 1 },
    { id: 102, table: 7, lines: { 'Margherita pizza': 1, Cappuccino: 2 }, stage: 2 },
  ]);
  const [nextId, setNextId] = useState(103);
  const cart = carts[table] ?? {};

  const change = (name: string, d: number) => setCarts((c) => {
    const lines = { ...(c[table] ?? {}) };
    lines[name] = (lines[name] ?? 0) + d;
    if (lines[name] <= 0) delete lines[name];
    return { ...c, [table]: lines };
  });
  const send = () => {
    setTickets((t) => [...t, { id: nextId, table, lines: cart, stage: 0 }]);
    setNextId(nextId + 1);
    setCarts((c) => ({ ...c, [table]: {} }));
    setTab('kitchen');
  };
  const advance = (id: number) => setTickets((t) => t.flatMap((k) => (k.id !== id ? [k] : k.stage === 2 ? [] : [{ ...k, stage: (k.stage + 1) as 1 | 2 }])));
  const status = (n: number) => (tickets.some((t) => t.table === n) ? 'In kitchen' : Object.keys(carts[n] ?? {}).length ? 'Ordering' : 'Free');

  return (
    <div className="resto">
      <div className="tabs" role="tablist">
        {([['tables', 'Tables'], ['order', `Order · Table ${table}`], ['kitchen', `Kitchen (${tickets.length})`]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'tables' && (
        <div className="table-grid">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <button key={n} className={status(n).replace(' ', '-').toLowerCase()} onClick={() => { setTable(n); setTab('order'); }}>
              <b>Table {n}</b><small>{status(n)}</small>
            </button>
          ))}
        </div>
      )}

      {tab === 'order' && (
        <div className="order">
          <div className="menu-grid">
            {MENU.map(([name, p]) => <button key={name} onClick={() => change(name, 1)}><b>{name}</b><small>{p}</small></button>)}
          </div>
          <div className="bill">
            <h3>Table {table}</h3>
            {Object.keys(cart).length === 0 ? <p className="empty">Tap menu items to add them.</p> : (
              <ul>
                {Object.entries(cart).map(([n, q]) => (
                  <li key={n}>
                    <span>{n}</span>
                    <span className="qty">
                      <button onClick={() => change(n, -1)} aria-label={`Remove one ${n}`}>−</button>{q}
                      <button onClick={() => change(n, 1)} aria-label={`Add one ${n}`}>+</button>
                    </span>
                    <b>{price(n) * q}</b>
                  </li>
                ))}
              </ul>
            )}
            <p className="total"><span>Total</span><b>{total(cart)}</b></p>
            <button className="btn primary wide" disabled={!Object.keys(cart).length} onClick={send}>Send to kitchen</button>
          </div>
        </div>
      )}

      {tab === 'kitchen' && (
        <div className="tickets">
          {tickets.length === 0 && <p className="empty">The kitchen queue is clear.</p>}
          {tickets.map((t) => (
            <article key={t.id} data-stage={t.stage}>
              <header><b>Table {t.table}</b><small>#{t.id} · {STAGE[t.stage]}</small></header>
              <ul>{Object.entries(t.lines).map(([n, q]) => <li key={n}>{q}× {n}</li>)}</ul>
              <button className="btn ghost wide" onClick={() => advance(t.id)}>{['Start cooking', 'Mark ready', 'Mark served'][t.stage]}</button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
