---
inclusion: always
---

# Structure

- `src/app/` — application shell, camera modes, gameplay state and input wiring.
- `src/components/` — reusable DOM UI: HUD, landing screen, touch controls, error boundary.
- `src/scene/` — React Three Fiber scene graph and geometry modules under `src/scene/geometry/`.
- `src/architecture/` — authoritative house data: `schema.ts`, `dimensions.ts`, `house.ts`, `validate.ts`.
- `src/navigation/` — collisions, player controller and route validation.
- `src/audio/` — procedural ambience and interaction sounds.
- `src/styles/` — global CSS.
- `reference/` — source reference imagery; `docs/` — decisions, assumptions, QA and implementation notes.
- `.kiro/specs/` — feature specs; `.kiro/steering/` — persistent guidance; `.kiro/hooks/` — automations; `.kiro/settings/` — MCP config.

## Core rule

Architectural measurements live only in `src/architecture/dimensions.ts`. Geometry renderers, collision volumes and route waypoints derive from `src/architecture/house.ts` and the dimension tokens. Extend the centralized specification before changing a mesh or collider.

When adding a component or module, follow the conventions already used in its folder. Keep floors vertically aligned, stairs continuous, and exterior openings consistent with the house spec. `AGENTS.md` remains the authoritative repository guide for build, test and coding rules; this file only maps the layout.
