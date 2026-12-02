import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { ROOM_D, ROOM_MAP, ROOM_W, ROOMS, WALL_H } from '../data/rooms';
import { useStore } from '../store';
import { BuiltGroup } from './BuiltGroup';
import { CameraRig } from './CameraRig';
import { AtriumSculpture, Dust, NeuralCore, ProductCube, Skyline } from './Effects3D';
import { Overview, RoomSpots } from './Hotspots';
import { office } from './rooms';
import { People } from './people';
import { liveScreen, type ScreenKind } from './screens';

/** Repaints only the interfaces that are likely to be on screen. */
function ScreenTicker() {
  const last = useRef(0);
  const turn = useRef(0);
  useFrame(({ clock }) => {
    const { view, quality } = useStore.getState();
    const gap = view === 'overview' ? 0.5 : quality === 'high' ? 0.09 : 0.2;
    if (clock.elapsedTime - last.current < gap) return;
    last.current = clock.elapsedTime;
    const built = office();
    const items = view === 'overview' ? Object.values(built.rooms).flatMap((r) => r.screens) : built.rooms[view].screens;
    const kinds = [...new Set<ScreenKind>(items.map((s) => s.kind))];
    if (!kinds.length) return;
    // Round-robin two per tick to keep texture uploads light.
    for (let i = 0; i < 2; i++) liveScreen(kinds[turn.current++ % kinds.length]).paint(clock.elapsedTime);
  });
  return null;
}

/** Ceiling of the current room, visible only from inside it. */
function Ceiling() {
  const ref = useRef<THREE.Group>(null);
  const view = useStore((s) => s.view);
  useFrame(({ camera }) => {
    const g = ref.current!;
    if (view === 'overview') { g.visible = false; return; }
    const [x, z] = ROOM_MAP[view].pos;
    g.position.set(x, 0, z);
    g.visible = camera.position.y < WALL_H && Math.abs(camera.position.x - x) < ROOM_W / 2 && Math.abs(camera.position.z - z) < ROOM_D / 2;
  });
  return <group ref={ref} visible={false}><BuiltGroup built={office().ceiling} shadows={false} /></group>;
}

/** Three accent lights that follow the visitor from room to room. */
function Lighting({ lite }: { lite: boolean }) {
  const view = useStore((s) => s.view);
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const accent = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    const inside = view !== 'overview';
    const [x, z] = inside ? ROOM_MAP[view].pos : [0, 0];
    accent.set(inside ? ROOM_MAP[view].accent : '#3a8cff');
    const k = 1 - Math.exp(-dt * 4);
    const spec = [[-4.5, 3.4, 1, 13], [4.5, 3.4, 1, 13], [0, 2.6, -3.6, 11]];
    lights.current.forEach((l, i) => {
      if (!l) return;
      const [dx, dy, dz, power] = spec[i];
      l.position.set(x + dx, dy, z + dz);
      l.intensity += ((inside ? power : i === 2 ? 40 : 0) - l.intensity) * k;
      if (i === 2) l.color.lerp(accent, k);
    });
  });
  return (
    <>
      <hemisphereLight args={['#bcd6ff', '#101a30', 0.95]} />
      <directionalLight
        position={[22, 46, 30]} intensity={1.55} color="#e4efff" castShadow={!lite}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.00025} shadow-normalBias={0.03}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={36} shadow-camera-bottom={-36}
        shadow-camera-near={10} shadow-camera-far={110}
      />
      <directionalLight position={[-30, 18, -20]} intensity={0.45} color="#3d7dff" />
      {[0, 1, 2].map((i) => (
        <pointLight key={i} ref={(l) => { lights.current[i] = l; }} color={i === 2 ? '#3a8cff' : '#eaf2ff'} distance={17} decay={1.7} intensity={0} />
      ))}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#0a1530']} />
        <Lightformer form="rect" intensity={2.2} color="#dcebff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#2f8bff" position={[-9, 2, 0]} rotation-y={Math.PI / 2} scale={[12, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9fd8ff" position={[9, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, 3, 10]} rotation-y={Math.PI} scale={[8, 1.5, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#4fd8ff" position={[3, 4, -9]} scale={3} />
      </Environment>
    </>
  );
}

/** Signals the loader once the scene has drawn a few frames. */
function Ready() {
  const n = useRef(0);
  const { gl, scene, camera } = useThree();
  useEffect(() => { gl.compile(scene, camera); }, [gl, scene, camera]);
  useFrame(() => { if (++n.current === 3) useStore.getState().set({ ready: true }); });
  return null;
}

function World({ lite }: { lite: boolean }) {
  const built = office();
  const view = useStore((s) => s.view);
  return (
    <>
      <color attach="background" args={['#040a18']} />
      <fog attach="fog" args={['#040a18', 120, 260]} />
      <Lighting lite={lite} />
      <BuiltGroup built={built.campus} shadows={!lite} />
      <People items={built.campus.people} lite={lite} />
      <AtriumSculpture />
      {ROOMS.map((room) => (
        <group key={room.id} position={[room.pos[0], 0, room.pos[1]]}>
          <BuiltGroup built={built.rooms[room.id]} shadows={!lite} />
          <People items={built.rooms[room.id].people} lite={lite} />
          {room.id === 'ailab' && <NeuralCore />}
          {room.id === 'demo' && <ProductCube />}
        </group>
      ))}
      <Ceiling />
      {view === 'overview' ? <Overview /> : <RoomSpots key={view} roomId={view} hits={built.rooms[view].hits} />}
      {!lite && <Dust />}
      <Skyline />
      <ScreenTicker />
      <CameraRig />
      <Ready />
    </>
  );
}

/** `?adaptive=off` keeps full effects regardless of frame rate. */
const adaptive = new URLSearchParams(location.search).get('adaptive') !== 'off';

export default function Scene() {
  const quality = useStore((s) => s.quality);
  const lite = quality === 'lite';
  // Lower resolution first, then effects, if the device cannot keep up.
  const [level, setLevel] = useState(2);
  useEffect(() => setLevel(2), [quality]);
  const dpr = lite ? Math.min(devicePixelRatio, level < 1 ? 1 : 1.35) : Math.min(devicePixelRatio, [1, 1.25, 1.7][level]);
  return (
    <Canvas
      key={quality}
      shadows={lite ? false : 'soft'}
      dpr={dpr}
      gl={{ antialias: lite, powerPreference: 'high-performance' }}
      camera={{ fov: 40, near: 0.15, far: 400, position: [0, 68, 76] }}
    >
      {adaptive && <PerformanceMonitor bounds={() => [30, 55]} flipflops={3} onDecline={() => setLevel((l) => Math.max(0, l - 1))} onIncline={() => setLevel((l) => Math.min(2, l + 1))} />}
      <World lite={lite} />
      {!lite && level > 0 && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.62} luminanceThreshold={1} luminanceSmoothing={0.2} />
          <Vignette offset={0.22} darkness={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}
