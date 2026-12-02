import { TOUR_ORDER } from '../data/rooms';
import { useStore } from '../store';

export function startTour() {
  useStore.getState().set({ tour: { active: true, step: 0, playing: true }, demo: null, contact: false, panelOpen: false });
  useStore.getState().go(TOUR_ORDER[0]);
}

export function stopTour() {
  useStore.getState().set({ tour: { active: false, step: 0, playing: false }, panelOpen: window.innerWidth >= 820 });
}

/** Manual navigation always ends a running tour. */
export function visit(view: Parameters<ReturnType<typeof useStore.getState>['go']>[0]) {
  const s = useStore.getState();
  if (s.tour.active) stopTour();
  s.go(view);
  if (window.innerWidth >= 820) s.set({ panelOpen: true });
}

export function tourStep(step: number) {
  const s = useStore.getState();
  if (step >= TOUR_ORDER.length) { stopTour(); s.go('overview'); return; }
  const next = Math.max(0, step);
  s.set({ tour: { ...s.tour, step: next } });
  s.go(TOUR_ORDER[next]);
}
