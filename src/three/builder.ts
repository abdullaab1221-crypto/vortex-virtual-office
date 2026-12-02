import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { MatKey } from './materials';
import type { SignSpec } from './textures';
import type { ScreenKind } from './screens';

export interface ScreenItem { kind: ScreenKind; matrix: THREE.Matrix4; w: number; h: number }
export interface SignItem extends SignSpec { matrix: THREE.Matrix4; w: number; h: number }
export type Pose = 'type' | 'sit' | 'talk' | 'stand' | 'walk' | 'present';
export interface PersonItem {
  pose: Pose;
  variant: number;
  position: [number, number, number];
  rotation: number;
  path?: [number, number][];
  speed?: number;
  /** Kept in the simplified mobile scene. */
  key?: boolean;
}
export interface HitItem { spot: string; position: [number, number, number]; size: [number, number, number] }

export interface Built {
  meshes: { mat: MatKey; geometry: THREE.BufferGeometry }[];
  screens: ScreenItem[];
  signs: SignItem[];
  people: PersonItem[];
  hits: HitItem[];
}

type V3 = [number, number, number];
const UP = new THREE.Vector3(0, 1, 0);

/**
 * Collects procedural geometry and merges it per material, so a fully
 * furnished room costs only a few dozen draw calls.
 */
export class Builder {
  private parts = new Map<MatKey, THREE.BufferGeometry[]>();
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  screens: ScreenItem[] = [];
  signs: SignItem[] = [];
  people: PersonItem[] = [];
  hits: HitItem[] = [];

  private get top() { return this.stack[this.stack.length - 1]; }

  /** Run `fn` in a local frame positioned at (x, y, z) and turned `ry` radians. */
  at(x: number, y: number, z: number, ry: number, fn: () => void) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
    this.stack.push(this.top.clone().multiply(m));
    fn();
    this.stack.pop();
  }

  private local(p: V3, r: V3 = [0, 0, 0]) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ'));
    m.setPosition(p[0], p[1], p[2]);
    return this.top.clone().multiply(m);
  }

  geo(mat: MatKey, geometry: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g === geometry) g = geometry.clone();
    g.applyMatrix4(this.local(p, r));
    for (const name of Object.keys(g.attributes))
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    g.clearGroups();
    let list = this.parts.get(mat);
    if (!list) this.parts.set(mat, (list = []));
    list.push(g);
  }

  box(mat: MatKey, size: V3, p: V3, r?: V3) {
    this.geo(mat, new THREE.BoxGeometry(...size), p, r);
  }

  /** Box with softened edges. */
  soft(mat: MatKey, size: V3, p: V3, radius = 0.04, r?: V3) {
    const rad = Math.min(radius, Math.min(...size) / 2.05);
    this.geo(mat, new RoundedBoxGeometry(size[0], size[1], size[2], 2, rad), p, r);
  }

  cyl(mat: MatKey, rTop: number, rBot: number, h: number, p: V3, r?: V3, seg = 24, open = false) {
    this.geo(mat, new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open), p, r);
  }

  /** Cylinder running between two points. */
  rod(mat: MatKey, a: V3, b: V3, radius: number, seg = 8) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const g = new THREE.CylinderGeometry(radius, radius, dir.length(), seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
    this.geo(mat, g, va.add(vb).multiplyScalar(0.5).toArray() as V3);
  }

  /** Floor slab whose texture is mapped in metres rather than stretched. */
  floor(mat: MatKey, w: number, d: number, x: number, y: number, z: number, tile = 4) {
    const g = new THREE.PlaneGeometry(w, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * d) / tile);
    this.geo(mat, g, [x, y, z], [-Math.PI / 2, 0, 0]);
  }

  shadow(x: number, z: number, w: number, d: number, y = 0.012) {
    this.geo('shadow', new THREE.PlaneGeometry(w, d), [x, y, z], [-Math.PI / 2, 0, 0]);
  }

  screen(kind: ScreenKind, w: number, h: number, p: V3, r?: V3) {
    this.screens.push({ kind, w, h, matrix: this.local(p, r) });
  }

  /** Large framed display. */
  display(kind: ScreenKind, w: number, h: number, p: V3, ry = 0) {
    this.at(p[0], p[1], p[2], ry, () => {
      this.soft('black', [w + 0.14, h + 0.14, 0.09], [0, 0, 0], 0.03);
      this.screen(kind, w, h, [0, 0, 0.051]);
      this.box('ledBlue', [w * 0.9, 0.018, 0.02], [0, -h / 2 - 0.11, 0]);
    });
  }

  sign(spec: SignSpec, w: number, h: number, p: V3, r?: V3) {
    this.signs.push({ ...spec, w, h, matrix: this.local(p, r) });
  }

  person(pose: Pose, variant: number, x: number, z: number, rotation = 0, extra: Partial<PersonItem> = {}) {
    const m = this.local([x, 0, z], [0, rotation, 0]);
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
    this.people.push({
      pose, variant, position: p.toArray() as V3, rotation: Math.atan2(-f.x, -f.z), ...extra,
    });
  }

  hit(spot: string, p: V3, size: V3) {
    this.hits.push({ spot, position: p, size });
  }

  build(): Built {
    const meshes: Built['meshes'] = [];
    for (const [mat, list] of this.parts) {
      const geometry = mergeGeometries(list, false);
      if (!geometry) throw new Error(`Could not merge geometry for ${mat}`);
      geometry.computeBoundingSphere();
      meshes.push({ mat, geometry });
      list.forEach((g) => g.dispose());
    }
    return { meshes, screens: this.screens, signs: this.signs, people: this.people, hits: this.hits };
  }
}
