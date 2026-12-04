---
inclusion: always
---

# Tech

Stack: Vite, React 19, TypeScript, React Three Fiber, Three.js, and drei. Node 20 or newer is required.

## Commands

- `npm install` installs dependencies.
- `npm run dev` starts the Vite dev server; use `-- --host localhost --port 5174 --strictPort` if 5173 is occupied.
- `npm run build` runs `tsc -b` and `vite build`; always run it before handoff.
- `npm run preview` serves the production bundle.
- There is no automated test runner. Use the in-app inspector and `validateWalkthroughRoute()` for functional verification.

## Conventions

Follow `AGENTS.md` for indentation, quotes, naming and commit rules. Do not duplicate those rules here.

## Rendering budget

The Halloween presentation is light-heavy. Keep the active point-light count near the current caps: roughly 12 on desktop and 4 on touch devices. Shadows use a single 1024 map on desktop and are disabled on touch. DPR is capped at 1.25 on desktop and 1 on touch. Prefer instanced meshes and memoized scene components over per-frame React state updates.

Relevant files: `src/app/App.tsx`, `src/scene/HouseScene.tsx`, `docs/PERFORMANCE.md`.
