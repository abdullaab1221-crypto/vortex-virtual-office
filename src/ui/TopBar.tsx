import { useEffect, useState } from 'react';
import type { RoomId } from '../data/rooms';
import { useStore } from '../store';
import { startTour, visit } from './actions';
import { Mark } from './Brand';
import { Icon } from './Icons';

const LINKS: [string, RoomId][] = [['Academy', 'academy'], ['Software', 'software'], ['AI Lab', 'ailab'], ['Enterprise', 'enterprise'], ['Products', 'demo']];

type FsDoc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };

export function TopBar({ notify }: { notify: (m: string) => void }) {
  const { view, quality, set, go } = useStore();
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => setFull(!!(document.fullscreenElement || (document as FsDoc).webkitFullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => { document.removeEventListener('fullscreenchange', sync); document.removeEventListener('webkitfullscreenchange', sync); };
  }, []);

  const toggleFull = async () => {
    const d = document as FsDoc;
    const el = document.documentElement as FsEl;
    try {
      if (d.fullscreenElement) await d.exitFullscreen();
      else if (d.webkitFullscreenElement) d.webkitExitFullscreen?.();
      else if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else notify('Fullscreen is not supported by this browser.');
    } catch {
      notify('Fullscreen is blocked in this window. Open the site directly in a browser tab to use it.');
    }
  };

  return (
    <header className="topbar glass">
      <button className="brand" onClick={() => visit('overview')} aria-label="Vortex building overview">
        <Mark />
        <span><b>VORTEX</b><small>DIGITAL SOLUTIONS PRIVATE LIMITED</small></span>
      </button>
      <nav aria-label="Departments">
        {LINKS.map(([label, id]) => (
          <button key={id} className={view === id ? 'is-active' : ''} onClick={() => visit(id)}>{label}</button>
        ))}
      </nav>
      <div className="actions">
        <button className="btn ghost tour-btn" onClick={startTour}><Icon name="play" size={13} /><span>Take a Virtual Tour</span></button>
        <button
          className="btn icon quality"
          title="Switch graphics quality"
          onClick={() => { set({ quality: quality === 'high' ? 'lite' : 'high', ready: false }); go(useStore.getState().view); }}
        >
          {quality === 'high' ? 'HD' : 'Lite'}
        </button>
        <button className="btn icon" onClick={toggleFull} aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} title={full ? 'Exit fullscreen' : 'Fullscreen'}>
          <Icon name={full ? 'exit' : 'full'} />
        </button>
        <button className="btn primary" onClick={() => set({ contact: true })}>Get Started</button>
      </div>
    </header>
  );
}
