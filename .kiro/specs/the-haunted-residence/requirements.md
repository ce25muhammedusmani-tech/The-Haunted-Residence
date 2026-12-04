# Requirements - The Haunted Residence

## Introduction

**The Haunted Residence** is a reference-led, first-person Halloween walkthrough of a three-storey house. The project was built from the start as a data-driven 3D house: first the house specification and structure, then stairs and circulation, then navigation, then the haunted candy-hunt experience.

The source of truth is one typed house specification. Dimensions, walls, slabs, openings, stairs, route waypoints, collision, scene rendering, and gameplay props all derive from that specification.

## Requirements

### Requirement 1: Project setup and house prompt

**User Story:** As a developer, I want the project set up from the start around the house reference, so that every part of the build follows the same residence.

#### Acceptance Criteria

1. THE SYSTEM SHALL name the project **The Haunted Residence** in the package manifest, page title, landing screen, and documentation.
2. THE SYSTEM SHALL use a Vite + React + TypeScript + React Three Fiber app structure.
3. THE SYSTEM SHALL keep the house reference and project docs in the repository.
4. THE SYSTEM SHALL keep one project spec with `requirements.md`, `design.md`, and `tasks.md` for the entire project.

### Requirement 2: Single source of architectural truth

**User Story:** As a developer, I want the house described once in typed data, so that rendering and navigation stay aligned.

#### Acceptance Criteria

1. THE SYSTEM SHALL define named measurements in `src/architecture/dimensions.ts`.
2. THE SYSTEM SHALL type the house model in `src/architecture/schema.ts`.
3. THE SYSTEM SHALL build the full house specification in `src/architecture/house.ts`.
4. THE SYSTEM SHALL derive renderer geometry, collision volumes, walkable surfaces, and route waypoints from that specification.
5. THE SYSTEM SHALL apply `WORLD_SCALE` uniformly to render geometry, collision, walkable surfaces, and route waypoints.
6. THE SYSTEM SHALL record uncertain reference measurements in `docs/ASSUMPTIONS.md`.

### Requirement 3: Site and exterior build

**User Story:** As a player, I want to approach the house through a real front site, so that the walkthrough starts at the property and enters naturally.

#### Acceptance Criteria

1. THE SYSTEM SHALL define a bounded site with driveway, entry apron, rear terrace, pool, and boundary.
2. THE SYSTEM SHALL place the player spawn outside the front gate.
3. THE SYSTEM SHALL render the front gate, boundary, driveway, yard surfaces, and pool/terrace from site specs.
4. THE SYSTEM SHALL include exterior steps/apron transitions where level changes occur.
5. THE SYSTEM SHALL keep site collision and visual surfaces aligned.

### Requirement 4: House shell and floor structure

**User Story:** As a developer, I want the house shell built from the specification, so that the 3D house matches the planned structure.

#### Acceptance Criteria

1. THE SYSTEM SHALL generate ground, first, and second floor slabs from level specs.
2. THE SYSTEM SHALL generate exterior and interior walls from wall specs.
3. THE SYSTEM SHALL cut openings (doors/windows/sliders) from the matching wall spans.
4. THE SYSTEM SHALL generate roof massing/details and railings from specs.
5. THE SYSTEM SHALL generate facade sections and structural blocks from specs.
6. THE SYSTEM SHALL exclude stairwell voids from upper slabs.

### Requirement 5: Stairs and vertical circulation (from the start)

**User Story:** As a player, I want both stair flights built correctly from the start, so that I can climb up and walk down naturally.

#### Acceptance Criteria

1. THE SYSTEM SHALL define stair width, tread, riser, run, landings, and void margins in `dimensions.ts`.
2. THE SYSTEM SHALL generate both stair runs, both landings, and slab voids from those dimensions.
3. THE SYSTEM SHALL place landings so each step transition is one riser.
4. THE SYSTEM SHALL keep the second landing edge aligned to the descending tread boundary so descent stays walkable.
5. THE SYSTEM SHALL sample stair support using the same stair dimensions and world scale as rendering.
6. THE SYSTEM SHALL validate the full route in both climb and descent directions, including return waypoints.
7. THE SYSTEM SHALL keep stair rendering, stair collision, and route waypoints on the same world scale.

### Requirement 6: Interior rooms and furnishing

**User Story:** As a player, I want furnished rooms inside the house, so that the residence feels like a real place to explore.

#### Acceptance Criteria

1. THE SYSTEM SHALL define interior room modules/finishes/lights in the house spec.
2. THE SYSTEM SHALL render interior modules for the living, dining, kitchen, circulation, and bedroom spaces.
3. THE SYSTEM SHALL place talkable furniture/objects in rooms for interaction and clues.
4. THE SYSTEM SHALL keep interior content aligned to room/level data.

### Requirement 7: First-person navigation and collision

**User Story:** As a player, I want solid first-person movement, so that walking through the house feels reliable.

#### Acceptance Criteria

1. THE SYSTEM SHALL support pointer-lock mouse look and WASD/arrow movement on desktop.
2. THE SYSTEM SHALL support touch MOVE/LOOK controls on compact devices.
3. THE SYSTEM SHALL move the player relative to camera direction at the configured speed.
4. THE SYSTEM SHALL support sprint on keyboard and touch.
5. THE SYSTEM SHALL resolve player movement against walls, boundaries, and gate colliders.
6. THE SYSTEM SHALL snap the player to the highest reachable walkable support (site, slabs, stairs, aprons, terrace).
7. THE SYSTEM SHALL apply gravity when support is beyond `maximumStepHeight`.
8. THE SYSTEM SHALL respawn the player when they fall below the recovery threshold.

### Requirement 8: Gate, candy hunt, and game loop

**User Story:** As a player, I want a clear haunted objective, so that the house walkthrough becomes a playable game.

#### Acceptance Criteria

1. THE SYSTEM SHALL start the player outside the closed front gate with the landing screen visible.
2. THE SYSTEM SHALL allow the gate to open/close by key or prompt and play a gate sound.
3. THE SYSTEM SHALL place three hidden candies in the house spec.
4. THE SYSTEM SHALL allow candy pickup by key, prompt, or scene interaction and play feedback.
5. THE SYSTEM SHALL provide furniture clues/talk lines that help the player find candies.
6. THE SYSTEM SHALL show objective, candy count, clue, timer, and nearby prompts in the HUD.
7. THE SYSTEM SHALL complete the run when all candies are collected and show time/rank.
8. THE SYSTEM SHALL reset spawn, camera, gate, candies, clues, dialogue, and timer together.

### Requirement 9: Halloween atmosphere and audio

**User Story:** As a player, I want the house to feel haunted, so that the walkthrough has a Halloween mood.

#### Acceptance Criteria

1. THE SYSTEM SHALL use a Halloween presentation palette (background, fog, lights, exposure).
2. THE SYSTEM SHALL render Halloween decor (pumpkins/jack-o'-lanterns), haunt props, and horror atmosphere elements.
3. THE SYSTEM SHALL play background horror audio from `public/horror-audio.mp3` during gameplay.
4. THE SYSTEM SHALL play interaction sounds for whisper/talk, candy pickup, gate, and victory.
5. THE SYSTEM SHALL keep the scene readable at night with interior/exterior lighting.

### Requirement 10: Inspector, validation, and performance

**User Story:** As a developer, I want to inspect and validate the house, so that structure and route changes stay safe.

#### Acceptance Criteria

1. THE SYSTEM SHALL provide an inspector mode with orbit camera, view presets, and level filters.
2. THE SYSTEM SHALL show structural checks and route validation results in the inspector.
3. THE SYSTEM SHALL validate the house spec with `validateHouseSpec()`.
4. THE SYSTEM SHALL validate the documented walkthrough route with `validateWalkthroughRoute()`.
5. THE SYSTEM SHALL include climb and descent through both stair flights in the route check.
6. THE SYSTEM SHALL use compact/mobile performance settings (lower DPR, capped lights, reduced effects).

### Requirement 11: Error handling, docs, and handoff

**User Story:** As a developer, I want clear failures and docs, so that the project is maintainable.

#### Acceptance Criteria

1. THE SYSTEM SHALL show a WebGL unavailable fallback and disable start when rendering is unavailable.
2. THE SYSTEM SHALL catch render errors with a scene error boundary.
3. THE SYSTEM SHALL keep assumptions in `docs/ASSUMPTIONS.md` and QA notes in `docs/QA_REPORT.md`.
4. THE SYSTEM SHALL pass `npm run build`.
5. THE SYSTEM SHALL document run, controls, structure, and Kiro workflow in `README.md`.
