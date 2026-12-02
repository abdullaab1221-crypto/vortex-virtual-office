import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ROOM_MAP, TOUR_ORDER } from '../data/rooms';
import { useStore } from '../store';
import { stopTour, tourStep } from './actions';
import { Icon } from './Icons';

const DWELL = 7;

export function Tour() {
  const { tour, flying, demo, contact, set } = useStore();
  const running = tour.active && tour.playing && !flying && !demo && !contact;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => tourStep(useStore.getState().tour.step + 1), DWELL * 1000);
    return () => clearTimeout(id);
  }, [running, tour.step]);

  const room = ROOM_MAP[TOUR_ORDER[tour.step]];
  const last = tour.step === TOUR_ORDER.length - 1;
  return (
    <AnimatePresence>
      {tour.active && (
        <motion.div className="tour glass" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
          <div className="tour-progress">
            {TOUR_ORDER.map((id, i) => (
              <button key={id} onClick={() => tourStep(i)} aria-label={`Go to ${ROOM_MAP[id].short}`} className={i < tour.step ? 'done' : ''}>
                {i === tour.step && <span key={`${i}-${running}`} className={running ? 'run' : ''} style={{ animationDuration: `${DWELL}s` }} />}
              </button>
            ))}
          </div>
          <p className="kicker">Stop {tour.step + 1} of {TOUR_ORDER.length}</p>
          <h2>{room.name}</h2>
          <p className="tour-text">{room.tour}</p>
          <div className="tour-controls">
            <button className="btn icon" disabled={tour.step === 0} onClick={() => tourStep(tour.step - 1)} aria-label="Previous stop"><Icon name="prev" /></button>
            <button className="btn icon" onClick={() => set({ tour: { ...tour, playing: !tour.playing } })} aria-label={tour.playing ? 'Pause tour' : 'Resume tour'}><Icon name={tour.playing ? 'pause' : 'play'} size={15} /></button>
            <button className="btn primary" onClick={() => tourStep(tour.step + 1)}>{last ? 'Finish tour' : 'Next stop'}</button>
            <button className="btn ghost" onClick={() => { stopTour(); set({ panelOpen: true }); }}>Explore here</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
