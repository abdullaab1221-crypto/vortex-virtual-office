import { useStore } from '../store';
import { startTour, visit } from './actions';
import { Icon } from './Icons';

export function Dock() {
  const { view, tour, flying } = useStore();
  if (tour.active) return null;
  return (
    <div className="dock">
      <p className="hint" aria-live="polite">
        {flying ? 'Moving…' : view === 'overview' ? 'Drag to rotate · Scroll or pinch to zoom · Select a room' : 'Drag to look around · W A S D or arrows to walk · Select the hotspots'}
      </p>
      <div className="dock-bar glass">
        <button onClick={() => visit('lobby')} className={view === 'lobby' ? 'is-active' : ''}><Icon name="home" size={16} />Return to Lobby</button>
        <button onClick={() => visit('overview')} className={view === 'overview' ? 'is-active' : ''}><Icon name="grid" size={16} />Overview</button>
        <button onClick={startTour}><Icon name="play" size={13} />Tour</button>
      </div>
    </div>
  );
}
