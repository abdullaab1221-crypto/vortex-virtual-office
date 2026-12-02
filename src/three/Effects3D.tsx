/** Animated set pieces: holograms, the atrium sculpture, dust and the skyline. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { materials } from './materials';
import { rng, windows } from './textures';

const additive = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

export function NeuralCore() {
  const spin = useRef<THREE.Group>(null);
  const pulses = useRef<THREE.InstancedMesh>(null);
  const { nodes, lines, links } = useMemo(() => {
    const counts = [5, 8, 10, 8, 5];
    const layers = counts.map((n, i) =>
      Array.from({ length: n }, (_, j) => {
        const a = (j / n) * Math.PI * 2 + i * 0.5;
        const rad = 0.28 + n * 0.062;
        return new THREE.Vector3((i - 2) * 0.55, Math.sin(a) * rad, Math.cos(a) * rad);
      }));
    const r = rng(9);
    const links: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < layers.length - 1; i++)
      for (const a of layers[i]) for (const b of layers[i + 1]) if (r() > 0.62) links.push([a, b]);
    const lines = new THREE.BufferGeometry().setFromPoints(links.flat());
    return { nodes: layers.flat(), lines, links };
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (spin.current) {
      spin.current.rotation.y = t * 0.28;
      spin.current.position.y = 2 + Math.sin(t * 0.8) * 0.07;
    }
    const m = pulses.current;
    if (!m) return;
    for (let i = 0; i < 40; i++) {
      const phase = t * 0.7 + i * 0.37;
      const [a, b] = links[(i * 13 + Math.floor(phase) * 7) % links.length];
      dummy.position.lerpVectors(a, b, phase % 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, 0, -0.8]}>
      <mesh position-y={1.35} material={useMemo(() => additive('#2b7bff', 0.05), [])}>
        <cylinderGeometry args={[1.35, 0.5, 1.7, 48, 1, true]} />
      </mesh>
      <group ref={spin} position-y={2} scale={0.95}>
        {nodes.map((p, i) => (
          <mesh key={i} position={p} material={materials()[i % 3 ? 'ledCyan' : 'ledViolet']}>
            <sphereGeometry args={[0.048, 14, 10]} />
          </mesh>
        ))}
        <lineSegments geometry={lines}>
          <lineBasicMaterial color="#3d8cff" transparent opacity={0.42} depthWrite={false} />
        </lineSegments>
        <instancedMesh ref={pulses} args={[undefined, undefined, 40]} material={materials().ledWhite} frustumCulled={false}>
          <sphereGeometry args={[0.025, 8, 6]} />
        </instancedMesh>
      </group>
    </group>
  );
}

/** Floating product cube used in the demonstration room. */
export function ProductCube() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current!.rotation.set(t * 0.35, t * 0.5, 0.4);
    ref.current!.position.y = 1.6 + Math.sin(t) * 0.08;
  });
  return (
    <group ref={ref} position={[0, 1.6, -2.6]}>
      <mesh material={materials().ledBlue}><octahedronGeometry args={[0.2]} /></mesh>
      <lineSegments>
        <edgesGeometry args={[useMemo(() => new THREE.BoxGeometry(0.62, 0.62, 0.62), [])]} />
        <lineBasicMaterial color="#6fe4ff" />
      </lineSegments>
      <mesh material={materials().ledCyan}><torusGeometry args={[0.55, 0.008, 8, 64]} /></mesh>
    </group>
  );
}

export function AtriumSculpture() {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const core = useRef<THREE.Group>(null);
  const emblem = useMemo(() => {
    const s = new THREE.Shape();
    const pts = [[-0.9, 0.7], [-0.38, 0.7], [0, -0.24], [0.38, 0.7], [0.9, 0.7], [0.24, -0.82], [-0.24, -0.82]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3 });
    g.center();
    return g;
  }, []);
  const blue = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4d9dff', metalness: 0.85, roughness: 0.16, emissive: '#0d4fd0', emissiveIntensity: 0.75 }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    core.current!.rotation.y = t * 0.35;
    core.current!.position.y = 2.45 + Math.sin(t * 0.7) * 0.1;
    rings.current.forEach((r, i) => r?.rotation.set(t * (0.16 + i * 0.07) + i, t * (0.1 + i * 0.05), i * 0.9));
  });
  return (
    <group>
      <group ref={core} position-y={2.45}><mesh geometry={emblem} material={blue} castShadow /></group>
      {[1.35, 1.62, 1.9].map((r, i) => (
        <mesh key={r} ref={(m) => { rings.current[i] = m; }} position-y={2.45} material={i === 1 ? materials().ledCyan : materials().chrome}>
          <torusGeometry args={[r, i === 1 ? 0.012 : 0.022, 10, 100]} />
        </mesh>
      ))}
      <mesh position-y={1.2} material={useMemo(() => additive('#1f78ff', 0.07), [])}>
        <cylinderGeometry args={[0.75, 1.02, 0.95, 48, 1, true]} />
      </mesh>
    </group>
  );
}

export function Dust({ count = 260 }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const r = rng(77);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) a.set([(r() - 0.5) * 62, 0.4 + r() * 8, (r() - 0.5) * 52], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, [count]);
  useFrame(({ clock }) => { ref.current!.position.y = Math.sin(clock.elapsedTime * 0.18) * 0.35; });
  return (
    <points ref={ref} geometry={geometry} raycast={() => null}>
      <pointsMaterial color="#79bfff" size={0.045} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/** Night skyline around the office, drawn with a single instanced mesh. */
export function Skyline() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ map: windows(3), color: '#4d6694' }), []);
  const setup = (m: THREE.InstancedMesh | null) => {
    if (!m) return;
    const r = rng(1234);
    const d = new THREE.Object3D();
    for (let i = 0; i < 130; i++) {
      const a = (i / 130) * Math.PI * 2 + r() * 0.05;
      const dist = 78 + r() * 55;
      const h = 6 + r() * r() * 30;
      d.position.set(Math.sin(a) * dist, h / 2 - 26, Math.cos(a) * dist);
      d.scale.set(4 + r() * 6, h, 4 + r() * 6);
      d.rotation.y = r() * Math.PI;
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  };
  return (
    <group>
      <instancedMesh ref={(m) => { ref.current = m; setup(m); }} args={[undefined, undefined, 130]} material={material} raycast={() => null}>
        <boxGeometry />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-26} raycast={() => null}>
        <circleGeometry args={[220, 64]} />
        <meshBasicMaterial color="#040a18" />
      </mesh>
      <gridHelper args={[300, 60, '#12336b', '#0a1d40']} position-y={-25.9} />
    </group>
  );
}
