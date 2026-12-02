import { useMemo } from 'react';
import * as THREE from 'three';
import type { Built } from './builder';
import { materials, type MatKey } from './materials';
import { liveScreen } from './screens';
import { signTexture } from './textures';

const NO_CAST = new Set<MatKey>(['glass', 'shadow', 'ceiling', 'marbleLight', 'marbleDark', 'carpet', 'carpetGrey', 'tech', 'stone', 'oak', 'water', 'ledBlue', 'ledCyan', 'ledWhite', 'ledWarm', 'ledViolet']);
const noRaycast = () => null;
const plane = new THREE.PlaneGeometry(1, 1);

/** Renders everything a Builder collected: merged meshes, displays and signage. */
export function BuiltGroup({ built, shadows = true }: { built: Built; shadows?: boolean }) {
  const signs = useMemo(
    () => built.signs.map((s) => ({
      ...s,
      material: new THREE.MeshBasicMaterial({ map: signTexture(s, s.w, s.h), transparent: true, depthWrite: false }),
    })),
    [built],
  );
  return (
    <group>
      {built.meshes.map(({ mat, geometry }) => (
        <mesh
          key={mat}
          geometry={geometry}
          material={materials()[mat]}
          castShadow={shadows && !NO_CAST.has(mat)}
          receiveShadow={shadows && mat !== 'glass' && mat !== 'shadow'}
          renderOrder={mat === 'glass' ? 3 : mat === 'shadow' ? 1 : 0}
          raycast={noRaycast}
        />
      ))}
      {built.screens.map((s, i) => (
        <mesh key={i} geometry={plane} material={liveScreen(s.kind).material} matrix={s.matrix.clone().scale(new THREE.Vector3(s.w, s.h, 1))} matrixAutoUpdate={false} raycast={noRaycast} />
      ))}
      {signs.map((s, i) => (
        <mesh key={i} geometry={plane} material={s.material} matrix={s.matrix.clone().scale(new THREE.Vector3(s.w, s.h, 1))} matrixAutoUpdate={false} renderOrder={2} raycast={noRaycast} />
      ))}
    </group>
  );
}
