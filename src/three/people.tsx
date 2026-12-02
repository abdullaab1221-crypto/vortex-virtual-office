/**
 * Procedural office staff: jointed figures with smooth anatomy, one merged
 * geometry per limb segment and a single shared material.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { PersonItem } from './builder';
import { materials } from './materials';

const SKIN = ['#e0ac85', '#c78b66', '#a86f4d', '#efc4a2', '#8a5a3d'];
const HAIR = ['#15100d', '#2c1c12', '#0e0e12', '#4a2f1d', '#5d5750'];
const TOP = ['#1d3260', '#d9e1ec', '#2a3548', '#245a96', '#6b7487', '#12233f', '#8fb0d4', '#233f45'];
const PANTS = ['#151b28', '#2b3241', '#0f1726', '#414959'];

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.02 });

type V3 = [number, number, number];
function part(g: THREE.BufferGeometry, color: string, p: V3 = [0, 0, 0], s: V3 = [1, 1, 1], r: V3 = [0, 0, 0]) {
  const geo = g.index ? g.toNonIndexed() : g;
  geo.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  geo.deleteAttribute('uv');
  geo.clearGroups();
  return geo;
}
const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list, false)!;
const ball = (r: number) => new THREE.SphereGeometry(r, 18, 14);
const limb = (top: number, bottom: number, len: number) => new THREE.CylinderGeometry(top, bottom, len, 14, 1, true);
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 22);

function makeBody(v: number) {
  const skin = SKIN[v % SKIN.length], hair = HAIR[(v * 3) % HAIR.length];
  const top = TOP[v % TOP.length], pants = PANTS[(v * 5) % PANTS.length];
  const long = v % 3 === 1;
  const jacket = v % 2 === 0;

  const torso = [
    part(lathe([[0.001, 0.03], [0.14, 0.04], [0.128, 0.16], [0.158, 0.33], [0.176, 0.43], [0.15, 0.495], [0.07, 0.535], [0.001, 0.54]]), top, [0, 0, 0], [1, 1, 0.66]),
    part(ball(0.068), top, [-0.162, 0.43, 0], [1, 0.9, 0.95]),
    part(ball(0.068), top, [0.162, 0.43, 0], [1, 0.9, 0.95]),
    part(limb(0.046, 0.052, 0.1), skin, [0, 0.55, 0]),
    part(new THREE.TorusGeometry(0.056, 0.013, 8, 20), jacket ? '#e8eef7' : top, [0, 0.527, 0], [1, 1, 1], [Math.PI / 2, 0, 0]),
  ];
  if (jacket) {
    torso.push(
      part(new THREE.ConeGeometry(0.052, 0.2, 3), '#e8eef7', [0, 0.405, -0.096], [1, 1, 0.22], [Math.PI - 0.08, 0, 0]),
      part(new THREE.BoxGeometry(0.018, 0.15, 0.008), '#2f6fd6', [0, 0.39, -0.112], [1, 1, 1], [-0.1, 0, 0]),
    );
  }
  const head = [
    part(ball(0.108), skin, [0, 0.105, 0], [0.92, 1.12, 0.98]),
    part(new THREE.SphereGeometry(0.115, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.122, 0.008], [0.97, 1.08, 1.04], [0.38, 0, 0]),
    part(ball(0.016), skin, [0, 0.09, -0.107], [0.8, 1.2, 1]),
    part(ball(0.0095), '#17110f', [-0.034, 0.118, -0.1]),
    part(ball(0.0095), '#17110f', [0.034, 0.118, -0.1]),
    part(new THREE.BoxGeometry(0.032, 0.006, 0.006), hair, [-0.035, 0.14, -0.102]),
    part(new THREE.BoxGeometry(0.032, 0.006, 0.006), hair, [0.035, 0.14, -0.102]),
    part(new THREE.BoxGeometry(0.036, 0.007, 0.006), '#7d4a42', [0, 0.052, -0.097]),
    part(ball(0.024), skin, [-0.101, 0.1, 0], [0.5, 1, 0.8]),
    part(ball(0.024), skin, [0.101, 0.1, 0], [0.5, 1, 0.8]),
  ];
  if (long) head.push(part(new THREE.CylinderGeometry(0.108, 0.128, 0.22, 20, 1, true, -Math.PI * 0.55, Math.PI * 1.1), hair, [0, 0.055, 0.012]), part(ball(0.06), hair, [0, 0.05, 0.07], [1.5, 1.5, 0.8]));

  const hips = merge([part(ball(0.15), pants, [0, 0.015, 0], [1, 0.62, 0.72]), part(limb(0.137, 0.137, 0.035), '#0a0c12', [0, 0.07, 0], [1, 1, 0.68])]);
  const upper = merge([part(limb(0.055, 0.042, 0.28), top, [0, -0.14, 0]), part(ball(0.043), top, [0, -0.28, 0])]);
  const fore = merge([
    part(limb(0.041, 0.029, 0.23), jacket ? top : skin, [0, -0.115, 0]),
    part(ball(0.037), skin, [0, -0.265, -0.004], [0.72, 1.25, 0.95]),
    part(ball(0.015), skin, [0, -0.245, -0.03], [0.8, 1.5, 0.8]),
  ]);
  const thigh = merge([part(ball(0.078), pants), part(limb(0.077, 0.056, 0.43), pants, [0, -0.215, 0]), part(ball(0.057), pants, [0, -0.43, 0])]);
  const shin = merge([
    part(limb(0.054, 0.04, 0.42), pants, [0, -0.21, 0]),
    part(new RoundedBoxGeometry(0.105, 0.075, 0.24, 3, 0.036), '#090b10', [0, -0.445, -0.05]),
  ]);
  return { torso: merge(torso), head: merge(head), hips, upper, fore, thigh, shin };
}

const bodies = new Map<number, ReturnType<typeof makeBody>>();
const body = (v: number) => bodies.get(v) ?? bodies.set(v, makeBody(v)).get(v)!;

function Person({ item, seed }: { item: PersonItem; seed: number }) {
  const b = useMemo(() => body(item.variant % 24), [item.variant]);
  const { pose } = item;
  const seated = pose === 'type' || pose === 'sit';
  const root = useRef<THREE.Group>(null);
  const pelvis = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const arms = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const elbows = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const legs = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const knees = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)];

  const route = useMemo(() => {
    if (!item.path) return null;
    const pts = item.path.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.25);
    return { curve, length: curve.getLength() };
  }, [item.path]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 7.31;
    const hip = seated ? 0.6 : 0.93;
    if (pelvis.current) pelvis.current.position.y = hip;
    torso.current!.rotation.x = (pose === 'type' ? -0.1 : seated ? 0.03 : 0) + Math.sin(t * 1.4) * 0.008;
    head.current!.rotation.y = Math.sin(t * 0.37) * Math.sin(t * 0.13 + seed) * (pose === 'type' ? 0.35 : 0.7);
    head.current!.rotation.x = pose === 'type' ? -0.08 + Math.sin(t * 0.6) * 0.03 : Math.sin(t * 0.9) * 0.04;

    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const a = arms[i].current!, e = elbows[i].current!, l = legs[i].current!, k = knees[i].current!;
      a.rotation.set(0, 0, s * 0.09);
      e.rotation.set(0.12, 0, 0);
      l.rotation.x = 0; k.rotation.x = 0;
      if (seated) { l.rotation.x = Math.PI / 2 - 0.03; k.rotation.x = -Math.PI / 2 + 0.05; }
      if (pose === 'type') {
        a.rotation.set(0.42, 0, s * 0.06);
        e.rotation.x = 1.12 + Math.sin(t * 11 + i * 2.4) * 0.045 * (Math.sin(t * 0.5 + i) > -0.5 ? 1 : 0);
        e.rotation.z = -s * 0.16;
      } else if (pose === 'sit') {
        a.rotation.set(0.28, 0, s * 0.08);
        e.rotation.x = 0.95 + (i ? Math.max(0, Math.sin(t * 0.5)) * 0.35 : 0);
      } else if (pose === 'talk') {
        const g = Math.max(0, Math.sin(t * 0.8 + i * 2.6));
        a.rotation.set(0.1 + g * 0.35, 0, s * 0.12);
        e.rotation.x = 0.3 + g * (0.8 + Math.sin(t * 3.2) * 0.18);
      } else if (pose === 'present' && i === 1) {
        a.rotation.set(0.45 + Math.sin(t * 0.9) * 0.15, 0, 1.05);
        e.rotation.x = 0.35 + Math.sin(t * 1.7) * 0.2;
      }
    }

    if (pose === 'walk' && route && root.current) {
      const speed = item.speed ?? 0.9;
      const u = (((t * speed) / route.length) % 1 + 1) % 1;
      route.curve.getPointAt(u, root.current.position);
      const dir = route.curve.getTangentAt(u);
      root.current.rotation.y = Math.atan2(-dir.x, -dir.z);
      const stride = t * speed * 4.6;
      for (let i = 0; i < 2; i++) {
        const w = Math.sin(stride + i * Math.PI);
        legs[i].current!.rotation.x = w * 0.45;
        knees[i].current!.rotation.x = -Math.max(0, Math.cos(stride + i * Math.PI)) * 0.75;
        arms[i].current!.rotation.x = -w * 0.34;
        elbows[i].current!.rotation.x = 0.3 - w * 0.12;
      }
      pelvis.current!.position.y = 0.915 + Math.abs(Math.cos(stride)) * 0.028;
    }
  });

  const mesh = (g: THREE.BufferGeometry) => <mesh geometry={g} material={material} castShadow />;
  return (
    <group ref={root} position={item.position} rotation-y={item.rotation}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} material={materials().shadow}>
        <planeGeometry args={[0.85, 0.85]} />
      </mesh>
      <group ref={pelvis} position-y={seated ? 0.6 : 0.93}>
        {mesh(b.hips)}
        <group ref={torso}>
          {mesh(b.torso)}
          <group ref={head} position-y={0.575}>{mesh(b.head)}</group>
          {[-1, 1].map((s, i) => (
            <group key={s} ref={arms[i]} position={[s * 0.205, 0.43, 0]}>
              {mesh(b.upper)}
              <group ref={elbows[i]} position-y={-0.28}>{mesh(b.fore)}</group>
            </group>
          ))}
        </group>
        {[-1, 1].map((s, i) => (
          <group key={s} ref={legs[i]} position={[s * 0.088, -0.01, 0]}>
            {mesh(b.thigh)}
            <group ref={knees[i]} position-y={-0.43}>{mesh(b.shin)}</group>
          </group>
        ))}
      </group>
    </group>
  );
}

export function People({ items, lite }: { items: PersonItem[]; lite: boolean }) {
  const shown = lite ? items.filter((p) => p.key) : items;
  return <>{shown.map((p, i) => <Person key={`${p.position.join()}-${i}`} item={p} seed={i + p.variant * 0.37} />)}</>;
}
