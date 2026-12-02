import { create } from 'zustand';
import type { DemoId, RoomId } from './data/rooms';

export type Quality = 'high' | 'lite';
export type View = RoomId | 'overview';

/** `?quality=high` or `?quality=lite` overrides automatic detection. */
const detectQuality = (): Quality => {
  const asked = new URLSearchParams(location.search).get('quality');
  if (asked === 'high' || asked === 'lite') return asked;
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820 ? 'lite' : 'high';
};

interface State {
  view: View;
  spot: string | null;
  /** Bumped on every navigation so the camera re-flies even to the same place. */
  nav: number;
  flying: boolean;
  tour: { active: boolean; step: number; playing: boolean };
  demo: DemoId | null;
  contact: boolean;
  quality: Quality;
  ready: boolean;
  panelOpen: boolean;
  go: (view: View, spot?: string | null) => void;
  set: (patch: Partial<State>) => void;
}

export const useStore = create<State>((set) => ({
  view: 'overview',
  spot: null,
  nav: 0,
  flying: false,
  tour: { active: false, step: 0, playing: false },
  demo: null,
  contact: false,
  quality: detectQuality(),
  ready: false,
  panelOpen: window.innerWidth >= 820,
  go: (view, spot = null) => set((s) => ({ view, spot, nav: s.nav + 1 })),
  set: (patch) => set(patch),
}));
