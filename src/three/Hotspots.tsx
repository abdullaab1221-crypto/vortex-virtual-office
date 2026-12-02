import { useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ROOM_D, ROOM_MAP, ROOM_W, ROOMS, type Room } from '../data/rooms';
import { useStore } from '../store';
import type { HitItem } from './builder';

const cursor = (on: boolean) => { document.body.style.cursor = on ? 'pointer' : ''; };

/** Whole-room click target and floating label in the building overview. */
function RoomMarker({ room, index }: { room: Room; index: number }) {
  const go = useStore((s) => s.go);
  const flying = useStore((s) => s.flying);
  const [hover, setHover] = useState(false);
  const enter = () => { cursor(false); go(room.id); };
  return (
    <group position={[room.pos[0], 0, room.pos[1]]}>
      <mesh
        position-y={1.2}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 8) enter(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); cursor(true); }}
        onPointerOut={() => { setHover(false); cursor(false); }}
      >
        <boxGeometry args={[ROOM_W, 2.4, ROOM_D]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      {hover && (
        <mesh position-y={0.08} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[ROOM_W, ROOM_D]} />
          <meshBasicMaterial color={room.accent} transparent opacity={0.16} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <Html center position={[0, 5.2, 0]} zIndexRange={[8, 0]} style={{ opacity: flying ? 0 : 1, pointerEvents: flying ? 'none' : 'auto' }}>
        <button className={`room-pin${hover ? ' is-hover' : ''}`} onClick={enter} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <b>{index + 1}</b><span>{room.short}</span>
        </button>
      </Html>
    </group>
  );
}

export function Overview() {
  return <>{ROOMS.map((r, i) => <RoomMarker key={r.id} room={r} index={i} />)}</>;
}

/** Clickable cabins, displays and department hotspots inside the active room. */
export function RoomSpots({ roomId, hits }: { roomId: Room['id']; hits: HitItem[] }) {
  const room = ROOM_MAP[roomId];
  const { spot, flying, go, set } = useStore();
  const [hover, setHover] = useState<number | null>(null);
  const select = (id: string) => {
    go(roomId, id);
    if (window.innerWidth >= 820) set({ panelOpen: true });
  };
  return (
    <group position={[room.pos[0], 0, room.pos[1]]}>
      {hits.map((h, i) => {
        const info = room.spots.find((s) => s.id === h.spot);
        return (
          <mesh
            key={i}
            position={h.position}
            onClick={(e) => {
              if (e.delta >= 8 || flying) return;
              e.stopPropagation();
              if (info?.demo) set({ demo: info.demo }); else select(h.spot);
            }}
            onPointerOver={(e) => { e.stopPropagation(); setHover(i); cursor(true); }}
            onPointerOut={() => { setHover(null); cursor(false); }}
          >
            <boxGeometry args={h.size} />
            <meshBasicMaterial color={room.accent} wireframe={false} transparent opacity={hover === i ? 0.08 : 0} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
      {!flying && room.spots.map((s) => (
        <Html key={s.id} center position={s.at} zIndexRange={[8, 0]}>
          <button
            className={`spot-pin${spot === s.id ? ' is-active' : ''}`}
            onClick={() => (spot === s.id && s.demo ? set({ demo: s.demo }) : select(s.id))}
            aria-label={s.label}
          >
            <i /><span>{s.label}{s.demo && spot === s.id ? ' · open demo' : ''}</span>
          </button>
        </Html>
      ))}
    </group>
  );
}
