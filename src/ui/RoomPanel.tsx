import { AnimatePresence, motion } from 'framer-motion';
import { COMPANY_NAME } from '../data/config';
import { ROOM_MAP, ROOMS } from '../data/rooms';
import { useStore } from '../store';
import { startTour, visit } from './actions';
import { Icon } from './Icons';

export function RoomPanel() {
  const { view, spot, panelOpen, tour, set, go } = useStore();
  if (tour.active) return null;
  const room = view === 'overview' ? null : ROOM_MAP[view];
  const active = room?.spots.find((s) => s.id === spot);

  return (
    <>
      <AnimatePresence>
        {!panelOpen && (
          <motion.button key="open" className="panel-open glass" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} onClick={() => set({ panelOpen: true })}>
            <Icon name="info" size={16} /> {room ? `${room.short} details` : 'About this office'}
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {panelOpen && (
          <motion.aside
            key={view}
            className="panel glass"
            aria-label="Room information"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
          >
            <button className="panel-close" onClick={() => set({ panelOpen: false })} aria-label="Hide panel"><Icon name="close" size={16} /></button>
            <div className="panel-scroll">
              {!room ? (
                <>
                  <p className="kicker">Virtual office</p>
                  <h1>Step inside Vortex</h1>
                  <p className="lede">Explore the offices of {COMPANY_NAME}. Select a room on the floor, rotate the view and open the hotspots inside.</p>
                  <div className="cta-row">
                    <button className="btn primary wide" onClick={startTour}><Icon name="play" size={13} />Take a Virtual Tour</button>
                    <button className="btn ghost wide" onClick={() => visit('lobby')}>Enter the Lobby</button>
                  </div>
                  <ul className="room-list">
                    {ROOMS.map((r) => (
                      <li key={r.id}><button onClick={() => visit(r.id)}><b>{r.name}</b><small>{r.tagline}</small></button></li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p className="kicker" style={{ color: room.accent }}>{room.tagline}</p>
                  <h1>{room.name}</h1>
                  <p className="lede">{room.intro}</p>

                  <h2>Explore this room</h2>
                  <div className="chips">
                    {room.spots.map((s) => (
                      <button key={s.id} className={spot === s.id ? 'is-active' : ''} onClick={() => { go(room.id, s.id); if (window.innerWidth < 820) set({ panelOpen: false }); }}>{s.label}</button>
                    ))}
                    {spot && <button className="reset" onClick={() => go(room.id)}>Room view</button>}
                  </div>
                  {active && (
                    <motion.div key={active.id} className="spot-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <b>{active.label}</b>
                      <p>{active.description}</p>
                      {active.demo && <button className="btn primary" onClick={() => set({ demo: active.demo })}>Open demo</button>}
                    </motion.div>
                  )}

                  {(room.id === 'demo' || room.id === 'software' || room.id === 'ailab') && (
                    <div className="demo-buttons">
                      <button className="btn primary wide" onClick={() => set({ demo: 'agent' })}><Icon name="spark" size={15} />Try Vortex AI Agent</button>
                      {room.id !== 'ailab' && <button className="btn ghost wide" onClick={() => set({ demo: 'restaurant' })}><Icon name="grid" size={15} />Try Vortex Restaurant OS</button>}
                    </div>
                  )}

                  {room.sections.map((sec) => (
                    <section key={sec.title}>
                      <h2>{sec.title}</h2>
                      <dl>{sec.items.map((i) => <div key={i.name}><dt>{i.name}</dt><dd>{i.text}</dd></div>)}</dl>
                    </section>
                  ))}
                  {room.note && <p className="note">{room.note}</p>}
                  <div className="cta-row">
                    <button className="btn primary wide" onClick={() => set({ contact: true })}>Get Started</button>
                    {room.id !== 'lobby' && <button className="btn ghost wide" onClick={() => visit('lobby')}>Return to Lobby</button>}
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
