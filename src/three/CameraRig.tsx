import { useCallback, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import { ROOM_D, ROOM_MAP, ROOM_W, WALL_H } from '../data/rooms';
import { useStore } from '../store';

// Flights follow real time, so slow devices arrive on schedule too.
gsap.ticker.lagSmoothing(0);

const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 1.5);

/** Camera destination for the current view, adapted to the screen shape. */
function pose(aspect: number) {
  const { view, spot } = useStore.getState();
  if (view === 'overview') {
    // On tall screens look along the long side so the whole floor fits.
    if (aspect < 0.85) {
      const k = THREE.MathUtils.clamp(0.86 / aspect, 1, 2.1);
      return { pos: new THREE.Vector3(60 * k, 74 * k, 12 * k), look: new THREE.Vector3(0, 0, 0), fov: 52 };
    }
    const k = THREE.MathUtils.clamp(1.55 / aspect, 0.9, 1.7);
    return { pos: new THREE.Vector3(0, 47 * k, 52 * k), look: OVERVIEW_TARGET.clone(), fov: 40 };
  }
  const room = ROOM_MAP[view];
  const origin = new THREE.Vector3(room.pos[0], 0, room.pos[1]);
  const s = room.spots.find((p) => p.id === spot);
  const pos = new THREE.Vector3(...(s ? s.cam : ([2.2, 2.85, 6.35] as const))).add(origin);
  const look = new THREE.Vector3(...(s ? s.look : ([-0.2, 1.25, -1.2] as const))).add(origin);
  const fov = aspect >= 1.3 ? 58 : THREE.MathUtils.clamp(58 + (1.3 - aspect) * 24, 58, 78);
  return { pos, look, fov };
}

export function CameraRig() {
  const controls = useRef<Controls>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const nav = useStore((s) => s.nav);
  const tween = useRef<gsap.core.Tween | null>(null);
  const first = useRef(true);
  const offset = useRef({ x: 0, y: 0 });
  const keys = useRef(new Set<string>());

  const applyLimits = useCallback(() => {
    const c = controls.current!;
    const overview = useStore.getState().view === 'overview';
    c.minDistance = overview ? 24 : 1.2;
    c.maxDistance = overview ? 150 : 12;
    c.minPolarAngle = overview ? 0.12 : 0.7;
    c.maxPolarAngle = overview ? 1.22 : 1.72;
    c.zoomSpeed = overview ? 0.8 : 0.6;
  }, []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const to = pose(size.width / size.height);
    tween.current?.kill();

    if (first.current) {
      first.current = false;
      // Opening move: glide down toward the building.
      camera.position.copy(to.pos).multiplyScalar(1.45);
      c.target.copy(to.look);
    }
    const from = { pos: camera.position.clone(), look: c.target.clone(), fov: camera.fov };
    const flat = Math.hypot(to.pos.x - from.pos.x, to.pos.z - from.pos.z);
    // Travel between rooms rises above the walls instead of passing through them.
    const lift = flat > 11 && from.pos.y < 20 && to.pos.y < 20 ? 22 : 0;
    const c1 = from.pos.clone().add(new THREE.Vector3(0, lift || (to.pos.y - from.pos.y) / 3, 0));
    const c2 = to.pos.clone().add(new THREE.Vector3(0, lift || (from.pos.y > 20 && to.pos.y < 20 ? 20 : (from.pos.y - to.pos.y) / 3), 0));
    if (!lift) {
      c1.x += (to.pos.x - from.pos.x) / 3; c1.z += (to.pos.z - from.pos.z) / 3;
      c2.x -= (to.pos.x - from.pos.x) / 3; c2.z -= (to.pos.z - from.pos.z) / 3;
    }
    const curve = new THREE.CubicBezierCurve3(from.pos, c1, c2, to.pos);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const proxy = { t: 0 };
    c.enabled = false;
    c.minDistance = 0; c.maxDistance = Infinity; c.minPolarAngle = 0; c.maxPolarAngle = Math.PI;
    useStore.getState().set({ flying: true });
    tween.current = gsap.to(proxy, {
      t: 1,
      duration: calm ? 0.01 : flat < 11 && !(from.pos.y > 20) ? 1.4 : 2.4,
      ease: 'power2.inOut',
      onUpdate: () => {
        curve.getPoint(proxy.t, camera.position);
        c.target.lerpVectors(from.look, to.look, Math.min(1, proxy.t * 1.12));
        camera.fov = THREE.MathUtils.lerp(from.fov, to.fov, proxy.t);
        camera.updateProjectionMatrix();
        camera.lookAt(c.target);
      },
      onComplete: () => {
        applyLimits();
        c.enabled = true;
        c.update();
        useStore.getState().set({ flying: false });
      },
    });
    // Re-frame only on navigation, not on every resize.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav]);

  const aspectClass = size.width / size.height < 0.85;
  useEffect(() => {
    if (!first.current) useStore.setState((s) => ({ nav: s.nav + 1 }));
  }, [aspectClass]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      keys.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => keys.current.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); };
  }, []);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const { view, flying, tour, panelOpen, demo, contact } = useStore.getState();

    // Centre the scene in the space not covered by panels.
    const wide = size.width >= 820;
    const tx = wide ? ((panelOpen ? 360 : 0) - (size.width >= 1100 ? 230 : 0)) / 2 : 0;
    const ty = !wide ? (panelOpen ? size.height * 0.2 : size.height * 0.04) : 0;
    const k = 1 - Math.exp(-dt * 5);
    offset.current.x += (tx - offset.current.x) * k;
    offset.current.y += (ty - offset.current.y) * k;
    camera.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);

    c.autoRotate = tour.active && tour.playing && !flying;
    c.autoRotateSpeed = 0.45;

    if (flying || view === 'overview') return;
    const room = ROOM_MAP[view];
    const [rx, rz] = room.pos;

    // WASD / arrow keys walk around inside a room.
    if (!demo && !contact && keys.current.size) {
      const held = (a: string, b: string) => (keys.current.has(a) || keys.current.has(b) ? 1 : 0);
      const f = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
      const r = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
      if (f || r) {
        const dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
        const move = dir.clone().multiplyScalar(f).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(r)).multiplyScalar(dt * 3.6);
        const next = c.target.clone().add(move);
        next.x = THREE.MathUtils.clamp(next.x, rx - ROOM_W / 2 + 1, rx + ROOM_W / 2 - 1);
        next.z = THREE.MathUtils.clamp(next.z, rz - ROOM_D / 2 + 1, rz + ROOM_D / 2 - 1);
        camera.position.add(next.clone().sub(c.target));
        c.target.copy(next);
      }
    }

    // Keep the camera inside the room.
    const p = camera.position;
    p.x = THREE.MathUtils.clamp(p.x, rx - ROOM_W / 2 + 0.35, rx + ROOM_W / 2 - 0.35);
    p.z = THREE.MathUtils.clamp(p.z, rz - ROOM_D / 2 + 0.45, rz + ROOM_D / 2 - 0.3);
    p.y = THREE.MathUtils.clamp(p.y, 0.8, WALL_H - 0.35);
    camera.lookAt(c.target);
  });

  return <OrbitControls ref={controls as never} makeDefault enableDamping dampingFactor={0.08} enablePan={false} rotateSpeed={0.55} />;
}
