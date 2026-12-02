import { ROOM_D, ROOM_W, ROOMS } from '../data/rooms';
import { useStore } from '../store';
import { visit } from './actions';

/** Clickable floor plan plus the room directory. Becomes a chip rail on phones. */
export function FloorNav() {
  const view = useStore((s) => s.view);
  return (
    <nav className="floornav glass" aria-label="Office floor navigation">
      <p className="floornav-title">Floor plan</p>
      <svg className="plan" viewBox="-31 -25.5 62 51" role="group" aria-label="Floor map">
        <rect x="-30.5" y="-25" width="61" height="50" rx="2" className="plan-base" />
        <circle r="3.4" className="plan-water" />
        {ROOMS.map((r, i) => (
          <g key={r.id} className={`plan-room${view === r.id ? ' is-active' : ''}`} onClick={() => visit(r.id)}>
            <title>{r.name}</title>
            <rect x={r.pos[0] - ROOM_W / 2} y={r.pos[1] - ROOM_D / 2} width={ROOM_W} height={ROOM_D} rx="1.4" />
            <text x={r.pos[0]} y={r.pos[1] + 2.1}>{i + 1}</text>
          </g>
        ))}
      </svg>
      <ul>
        <li>
          <button className={view === 'overview' ? 'is-active' : ''} onClick={() => visit('overview')} aria-current={view === 'overview'}>
            <b>◇</b><span>Building overview</span>
          </button>
        </li>
        {ROOMS.map((r, i) => (
          <li key={r.id}>
            <button
              className={view === r.id ? 'is-active' : ''}
              aria-current={view === r.id}
              onClick={(e) => { visit(r.id); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }}
            >
              <b>{i + 1}</b><span>{r.short}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
