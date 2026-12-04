# Design - The Haunted Residence

## Overview

The Haunted Residence was built from the start as a data-driven 3D house walkthrough. The build order is: house specification and site, structural shell, stairs and circulation, interiors, navigation/collision, gameplay (candy hunt), Halloween atmosphere/audio, then inspector/validation.

The core rule is one source of truth: `src/architecture/` defines the house, and scene/navigation/HUD derive from it.

## Build sequence

```text
house reference + project setup
  -> dimensions/schema/houseSpec
  -> site + exterior
  -> slabs/walls/openings/roof/railings
  -> stairs + landings + voids
  -> interiors + talkables
  -> first-person navigation + collision
  -> candy hunt + HUD
  -> Halloween atmosphere + audio
  -> inspector + validation + handoff
```

## 1. Project setup

- Vite + React + TypeScript + React Three Fiber.
- App entry in `src/main.tsx` and `src/app/App.tsx`.
- Static assets in `public/` (including `horror-audio.mp3`).
- Project spec in `.kiro/specs/the-haunted-residence/` (`requirements.md`, `design.md`, `tasks.md`).

## 2. Architecture data model

- `dimensions.ts`: named dimensions, `WORLD_SCALE`, level elevations, stair values, openings, site, navigation values, route waypoints.
- `schema.ts`: typed model for site, levels, slabs, walls, openings, stairs, landings, railings, roof, facade, interiors, lights, plants, talkables, collectibles, navigation.
- `house.ts`: builds `houseSpec` from dimensions (footprints, voids, slabs, walls, openings, stairs, landings, roof, railings, facade, interiors, lights, landscape, talkables, collectibles).
- `validate.ts`: structural checks used by inspector.

## 3. Site and exterior

- Bounded site with driveway, entry apron, rear terrace, pool, and front boundary/gate.
- Spawn point is outside the front gate (`DIM.navigation.spawn`).
- Gate is interactive (open/close prompt, animation, collision toggle).
- Site/landscaping/exterior steps are rendered from spec.

## 4. House shell

- Levels: ground, first, second, roof.
- Slabs generated per level, with stairwell voids removed from upper slabs.
- Exterior/interior walls generated from wall specs; openings cut by wall/opening data.
- Roof, railings, facade sections, and block details generated from specs.

## 5. Stairs and vertical circulation

- Two runs: ground->first and first->second.
- Stair geometry is defined in `dimensions.ts` (width, tread, riser, steps/run, landing depths, void margin).
- Landings are part of the stair support sequence: landing edges align to tread boundaries so each transition is one riser.
- Second landing depth is set so descent from the upper landing reaches the correct next tread (no two-riser drop).
- Slab voids are derived from both run footprints plus margin.
- `collisions.ts` samples stair support using the same stair dimensions/scale.
- `validateRoute.ts` walks climb and descent waypoints through both flights.

## 6. Interiors

- Interior modules/finishes/lights are defined in the house spec.
- Interiors render living, dining, kitchen, circulation, and bedroom spaces.
- Talkable furniture/objects provide clue lines and interaction points.

## 7. Navigation and collision

- `PlayerController.tsx`: pointer lock + keyboard/mouse look on desktop, touch MOVE/LOOK/RUN on compact devices.
- `collisions.ts`: resolves player circle against wall/boundary/gate colliders; selects highest reachable walkable support; applies gravity/respawn rules.
- Gate collision follows gate open/closed state.
- Route validation uses the same movement/support logic as gameplay.

## 8. Gameplay and HUD

- Start: landing screen, player outside closed gate.
- Objective: collect 3 hidden candies.
- Interactions: gate (G/prompt), talk (F/prompt), take candy (E/prompt/tap).
- HUD: objective, candy count, clue, nearest-candy compass, timer, prompts, reset/inspect.
- Completion: all candies collected -> victory state (time/rank), ambience stops.

## 9. Halloween atmosphere and audio

- Halloween palette in `App.tsx` (background/fog/sky/ground/light/exposure).
- Scene layers: `Halloween.tsx`, `Horror.tsx`, `Haunts.tsx`, interior/exterior lighting, landscaping.
- Background ambience: `public/horror-audio.mp3` loop started on Enter/Start.
- SFX: synthesized whisper, candy chime, gate creak, victory sting.

## 10. Inspector and performance

- Inspector mode: orbit camera, front/rear/left/right/top presets, level filter, debug overlays, validation list.
- Performance: compact mode uses DPR 1, no shadows, reduced decorative lights/effects; desktop uses capped DPR and limited shadow map.
- House scene and interaction components are memoized to avoid unnecessary rebuilds.

## 11. Validation and handoff

- `validateHouseSpec()` checks structural consistency.
- `validateWalkthroughRoute()` checks the documented route including stair climb and descent.
- `npm run build` is the build/typecheck gate.
- Manual check: gate -> driveway -> entry -> ground floor -> stairs up/down -> upper floors -> rear terrace/pool.
- Records: `docs/ASSUMPTIONS.md`, `docs/QA_REPORT.md`, `docs/PERFORMANCE.md`.
