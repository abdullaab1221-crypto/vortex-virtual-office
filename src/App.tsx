import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { COMPANY_NAME } from './data/config';
import { ROOMS, TOUR_ORDER } from './data/rooms';
import { useStore } from './store';
import { AgentDemo } from './ui/AgentDemo';
import { visit } from './ui/actions';
import { Dock } from './ui/Dock';
import { FloorNav } from './ui/FloorNav';
import { GetStarted } from './ui/GetStarted';
import { Loader } from './ui/Loader';
import { Modal } from './ui/Modal';
import { RestaurantDemo } from './ui/RestaurantDemo';
import { RoomPanel } from './ui/RoomPanel';
import { TopBar } from './ui/TopBar';
import { Tour } from './ui/Tour';

const Scene = lazy(() => import('./three/Scene'));

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

/** Plain directory shown if 3D graphics are unavailable. */
function Fallback() {
  return (
    <div className="fallback">
      <h1>{COMPANY_NAME}</h1>
      <p>The 3D office could not start on this device. Please enable hardware acceleration or try a recent version of Chrome, Edge, Firefox or Safari. The department directory is below.</p>
      {ROOMS.map((r) => <section key={r.id}><h2>{r.name}</h2><p>{r.intro}</p></section>)}
    </div>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}

export default function App() {
  const { ready, demo, contact, set } = useStore();
  const [webgl] = useState(hasWebGL);
  const [fonts, setFonts] = useState(false);
  const [entered, setEntered] = useState(false);
  const [toast, setToast] = useState('');

  // Signage is drawn on canvas, so wait briefly for the brand fonts.
  useEffect(() => {
    const load = Promise.all(['500', '700'].map((w) => document.fonts.load(`${w} 40px Sora`))).catch(() => {});
    Promise.race([load, new Promise((r) => setTimeout(r, 2000))]).then(() => setFonts(true));
  }, []);
  useEffect(() => { if (ready) setEntered(true); }, [ready]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(id);
  }, [toast]);

  const close = useCallback(() => set({ demo: null, contact: false }), [set]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = useStore.getState();
      if (e.key === 'Escape') {
        if (s.demo || s.contact) close();
        else if (s.spot) s.go(s.view);
        else visit('overview');
        return;
      }
      if (s.demo || s.contact || (e.target as HTMLElement).closest('input, textarea, select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= TOUR_ORDER.length) visit(ROOMS[n - 1].id);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [close]);

  if (!webgl) return <Fallback />;

  return (
    <SceneBoundary>
      <main className="app">
        <div className="stage" aria-label="Interactive 3D model of the Vortex office">
          {fonts && <Suspense fallback={null}><Scene /></Suspense>}
        </div>
        <TopBar notify={setToast} />
        <FloorNav />
        <RoomPanel />
        <Dock />
        <Tour />
        <AnimatePresence>
          {demo && (
            <Modal key={demo} wide kicker="Interface demonstration · sample data" title={demo === 'agent' ? 'Vortex AI Agent' : 'Vortex Restaurant OS'} onClose={close}>
              {demo === 'agent' ? <AgentDemo /> : <RestaurantDemo />}
            </Modal>
          )}
          {contact && <Modal key="contact" kicker={COMPANY_NAME} title="Get started with Vortex" onClose={close}><GetStarted /></Modal>}
        </AnimatePresence>
        <AnimatePresence>
          {toast && <motion.div className="toast glass" role="status" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast}</motion.div>}
        </AnimatePresence>
        <Loader done={entered} />
      </main>
    </SceneBoundary>
  );
}
