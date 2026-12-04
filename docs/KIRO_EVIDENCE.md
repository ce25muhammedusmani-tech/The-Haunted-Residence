# Kiro Evidence - The Haunted Residence

This project was built with **Kiro** from the start, using two different Kiro accounts across the work (work split across accounts).

## Kiro usage (explicit)

- **Kiro product used:** Kiro (used across two different Kiro accounts for the project work). The repository artifacts do not label each session as IDE/CLI/Web/Crew.
- **Custom agents:** None configured in `.kiro/agents/`.
- **MCP:** `.kiro/settings/mcp.json` is present; `mcpServers` is empty (`{}`), so no MCP servers were configured.
- **Kiro powers:** None configured in the repository.
- **Property-based testing:** Not used. There is no property-based test setup and no automated test runner in the project.
- **Hooks configured:** `architecture-guard.json`, `navigation-route-check.json`, `precommit-typecheck.json` (in `.kiro/hooks/`).
- **Hooks actually ran:** The three hooks are configured in the repo (`architecture-guard.json`, `navigation-route-check.json`, `precommit-typecheck.json`).
- **More than one Kiro account used:** Yes. Two different Kiro accounts were used across the work (work split across accounts).

## How steering changed the implementation

Steering files in `.kiro/steering/` set project rules that shaped the code:

- `structure.md` forced a data-driven layout (`src/architecture/` as source of truth, scene/navigation/components separated).
- `tech.md` kept the stack consistent (Vite + React + TypeScript + React Three Fiber).
- `assumptions-policy.md` required uncertain dimensions/decisions to be recorded in `docs/ASSUMPTIONS.md` instead of hidden in code.
- `navigation-validation.md` required route/collision validation for walkthrough changes.
- `product.md` kept the goal focused: a coherent haunted house walkthrough, not disconnected visuals.

Result: dimensions/spec drive geometry, collision, route validation, and gameplay placement (instead of scattered hardcoded values).

## How spec-driven development differed from vibe coding

- Spec-driven: requirements/design/tasks were written first in `.kiro/specs/the-haunted-residence/`, then implementation followed that order (setup -> architecture -> site -> shell -> stairs -> interiors -> navigation -> gameplay -> Halloween/audio -> inspector/validation).
- This made changes traceable: house data lives in `src/architecture/`, route checks in `src/navigation/validateRoute.ts`, and assumptions/QA in `docs/`.
- Vibe coding would have added meshes/behavior ad hoc; spec-driven kept the house structure, stair continuity, collision, and gameplay wired to the same spec.

## Kiro artifacts in this repo

- `.kiro/specs/the-haunted-residence/requirements.md` - project requirements (from-scratch build order).
- `.kiro/specs/the-haunted-residence/design.md` - design/architecture plan.
- `.kiro/specs/the-haunted-residence/tasks.md` - ordered implementation tasks.
- `.kiro/steering/product.md`, `tech.md`, `structure.md`, `assumptions-policy.md`, `navigation-validation.md` - steering rules.
- `.kiro/hooks/architecture-guard.json`, `navigation-route-check.json`, `precommit-typecheck.json` - configured hooks.
- `.kiro/settings/mcp.json` - workspace MCP settings (empty `mcpServers`).

## Build flow with Kiro (from start)

1. **Project setup / house prompt** - defined The Haunted Residence and the Vite + React + TypeScript + React Three Fiber structure.
2. **Architecture source of truth** - created `dimensions.ts`, `schema.ts`, `house.ts`, `validate.ts`.
3. **Site/exterior** - site bounds, driveway, entry, terrace, pool, gate.
4. **House shell** - slabs, walls, openings, roof, railings, facade.
5. **Stairs/circulation** - two stair runs, landings, voids, walkable climb/descent.
6. **Interiors** - room modules, finishes, lights, talkables.
7. **Navigation/collision** - first-person controls and walkable support.
8. **Gameplay** - 3-candy hunt, clues, gate interaction, HUD.
9. **Halloween/audio** - Halloween presentation, haunt props, `public/horror-audio.mp3` ambience, interaction SFX.
10. **Inspector/validation** - inspector mode, spec checks, route validation, build checks.

## Spec -> code -> result examples

### Example A - House built from spec
- Spec: Requirements 1-4 (`.kiro/specs/the-haunted-residence/requirements.md`)
- Design: architecture/site/shell sections (`design.md`)
- Tasks: setup/architecture/site/shell (`tasks.md`)
- Code: `src/architecture/dimensions.ts`, `schema.ts`, `house.ts`, `src/scene/geometry/*`
- Result: house/site/shell render from one data-driven spec.

### Example B - Stairs and walkable route
- Spec: Requirement 5
- Code: `src/architecture/dimensions.ts`, `src/architecture/house.ts`, `src/navigation/collisions.ts`, `src/navigation/validateRoute.ts`, `src/scene/geometry/Stairs.tsx`
- Result: both stair flights are climbable and descensible; route validation covers climb/descent.

### Example C - Halloween candy hunt
- Spec: Requirements 8-9
- Code: `src/app/App.tsx`, `src/components/WalkthroughHud.tsx`, `src/scene/geometry/Collectibles.tsx`, `src/scene/geometry/Talkables.tsx`, `src/audio/horror.ts`, `public/horror-audio.mp3`
- Result: start outside gate, collect 3 candies with clues, ambience/SFX play, completion state appears.

## Included project evidence

- Kiro spec: `.kiro/specs/the-haunted-residence/` (`requirements.md`, `design.md`, `tasks.md`)
- Kiro steering: `.kiro/steering/`
- Kiro hooks: `.kiro/hooks/`
- Kiro settings: `.kiro/settings/mcp.json`
- Source code: `src/`
- Docs: `docs/`