# Vortex Virtual Office

Interactive 3D office for VORTEX DIGITAL SOLUTIONS PRIVATE LIMITED.
React + TypeScript, Three.js, React Three Fiber, Drei, GSAP, Framer Motion.
Everything is procedural geometry: no external 3D models or image assets.

## Run locally (Node 18+)

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # production build in dist/
    npm run preview      # serve the production build
    npm run build:single # one self-contained HTML file in dist-single/

## Controls
- Drag to rotate, scroll or pinch to zoom, click a room or hotspot to fly in.
- W A S D or arrow keys walk inside a room. Keys 1-8 jump to rooms. Esc goes back.
- URL options: `?quality=lite` (simplified scene), `?quality=high`.
- The HD / Lite button switches graphics quality. Phones start in Lite.

## Edit content
- Rooms, panels and tour text: `src/data/rooms.ts`
- Contact email for the Get Started form: `src/data/config.ts` (`CONTACT_EMAIL`)
- Room geometry: `src/three/rooms/*.ts`; on-screen interfaces: `src/three/screens.ts`

Course lists, interface contents and demos use sample data. Replace them with confirmed company information.
