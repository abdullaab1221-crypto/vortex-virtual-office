import * as THREE from 'three';
import { marble, softShadow, weave, wood } from './textures';

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const led = (color: string, k: number) =>
  std({ color: '#000000', emissive: color, emissiveIntensity: k, roughness: 1 });

function create() {
  const wl = wood([112, 74, 48], 11);
  return {
    marbleLight: std({ map: marble('#aab5c9', '#4a5a78', 3), roughness: 0.2, metalness: 0.2, envMapIntensity: 0.75 }),
    marbleDark: std({ map: marble('#0f1b31', '#8fa6c9', 7), roughness: 0.24, metalness: 0.35, envMapIntensity: 0.85 }),
    stone: std({ map: marble('#101a2c', '#37496b', 19, 4), roughness: 0.28, metalness: 0.3 }),
    walnut: std({ map: wl, roughness: 0.42, metalness: 0.05 }),
    oak: std({ map: wood([178, 142, 104], 5), roughness: 0.38 }),
    carpet: std({ map: weave('#1b2b4a', 2), roughness: 0.98 }),
    carpetGrey: std({ map: weave('#3a465c', 9), roughness: 0.98 }),
    tech: std({ map: marble('#0a1226', '#23407a', 23, 6), roughness: 0.22, metalness: 0.5 }),
    wall: std({ color: '#0d1a33', roughness: 0.72, metalness: 0.1 }),
    panel: std({ color: '#16284a', roughness: 0.42, metalness: 0.35 }),
    ceiling: std({ color: '#0a1223', roughness: 0.9 }),
    silver: std({ color: '#c9d3e0', roughness: 0.28, metalness: 0.95 }),
    chrome: std({ color: '#eef4ff', roughness: 0.08, metalness: 1 }),
    steel: std({ color: '#39465e', roughness: 0.36, metalness: 0.85 }),
    black: std({ color: '#0a0d14', roughness: 0.4, metalness: 0.4 }),
    white: std({ color: '#e7ecf4', roughness: 0.35, metalness: 0.05 }),
    leather: std({ color: '#111a2b', roughness: 0.5, metalness: 0.08 }),
    fabric: std({ map: weave('#33456b', 4), roughness: 0.95 }),
    fabricBlue: std({ map: weave('#1d4f9e', 6), roughness: 0.95 }),
    fabricSand: std({ map: weave('#9a9ca4', 8), roughness: 0.95 }),
    leaf: std({ color: '#2f6b45', roughness: 0.62, side: THREE.DoubleSide }),
    leafLight: std({ color: '#4d8a52', roughness: 0.62, side: THREE.DoubleSide }),
    soil: std({ color: '#1b140f', roughness: 1 }),
    bookA: std({ color: '#2b62b8', roughness: 0.7 }),
    bookB: std({ color: '#b9c3d3', roughness: 0.7 }),
    bookC: std({ color: '#1d7f8f', roughness: 0.7 }),
    water: std({ color: '#0b3b6e', roughness: 0.04, metalness: 0.9, emissive: '#06264a', emissiveIntensity: 0.6 }),
    ledBlue: led('#1878ff', 3.2),
    ledCyan: led('#34d8ff', 2.4),
    ledWhite: led('#dcebff', 1.7),
    ledWarm: led('#ffd6a0', 2),
    ledViolet: led('#7a6bff', 2.6),
    glass: std({
      color: '#9fd0ff', roughness: 0.03, metalness: 0.9, transparent: true, opacity: 0.11,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6,
    }),
    shadow: new THREE.MeshBasicMaterial({
      map: softShadow(), transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2,
    }),
  };
}

export type MatKey = keyof ReturnType<typeof create>;

let cache: ReturnType<typeof create> | null = null;
export const materials = () => (cache ??= create());
