# The Haunted Residence — Demo Script

## Purpose

A short demonstration script for the Kiroween 2026 **Costume Contest** submission. Keep the final video under three minutes and record the current deployed build.

## Video target

- Length: 2:30–2:50
- Format: 16:9 desktop capture, with optional mobile footage
- Audio: use the application’s own procedural ambience and interaction sounds; do not add unlicensed music
- Show the application name and final deployed URL at the end

## Recording script

### 0:00–0:15 — Opening

**Show:** The landing screen and the haunted residence atmosphere.

**Narration:**

> Welcome to The Haunted Residence, a first-person Halloween walkthrough built with React, TypeScript, React Three Fiber, and a Kiro-assisted spec-driven workflow. The goal is simple: enter the house, listen to its furniture, and recover three cursed candies before dawn.

### 0:15–0:35 — Enter the property

**Show:** Click **Enter the haunt**, turn toward the front gate, and open it with `G` or the on-screen prompt.

**Narration:**

> The player starts outside a closed front gate. The gate, driveway, entry apron, house shell, and collision boundaries all come from the same typed house specification. The gate has visual animation, collision state, and a procedural creak sound.

### 0:35–1:05 — Explore and interact

**Show:** Walk through the entry and approach a talkable object. Press `F` or tap the prompt. Move toward a visible candy and collect it with `E` or **Take**.

**Narration:**

> Exploration combines architectural navigation with a small horror game loop. Nearby furniture offers rotating clues, while the HUD shows the objective, timer, location, and compass direction to the nearest candy. Interaction prompts use the same action path for keyboard and touch controls.

### 1:05–1:35 — Stairs and route continuity

**Show:** Walk through the ground floor, climb both stair flights, briefly show the landing transition, then descend one flight.

**Narration:**

> The two stair flights are designed for real movement in both directions. Their geometry, landings, slab voids, collision support, and route waypoints share the same centralized dimensions and world scale. This prevents the rendered stairs from drifting away from the playable route.

### 1:35–1:55 — Inspector mode

**Show:** Select **Inspect**, switch between front, rear, side, and top views, change the level filter, and enable structural debug overlays.

**Narration:**

> Inspect mode turns the game into an architectural review tool. It provides orbit views, level filters, structural overlays, room labels, facade checks, and route validation results. This makes geometry changes easier to review instead of treating the scene as disconnected decorative meshes.

### 1:55–2:20 — Halloween presentation

**Show:** Return to the walkthrough and capture the fog, lights, pumpkins, ghost effects, webs, embers, and HUD.

**Narration:**

> The recommended Kiroween category is Costume Contest. The design uses a deliberately spooky interface, Halloween lighting, procedural horror audio, animated haunt effects, and a candy-hunt objective so the atmosphere supports the gameplay instead of replacing it.

### 2:20–2:40 — Kiro workflow

**Show:** Briefly display the public repository with `.kiro/specs`, `.kiro/steering`, and `.kiro/hooks` visible.

**Narration:**

> Kiro shaped the project through requirements, design, tasks, steering guidance, and agent hooks. The repository keeps the specifications beside the implementation so the architecture, navigation, validation, and gameplay decisions remain traceable.

### 2:40–2:50 — Closing

**Show:** Victory screen or a clean exterior shot, followed by the repository and demo URL.

**Narration:**

> This is The Haunted Residence: a playable architectural blockout turned into a haunted walkthrough. The source code, Kiro artifacts, build instructions, and license are available in the public repository.

## Recording checklist

- [ ] Use the current deployed build, not an older deployment.
- [ ] Confirm the page title says **The Haunted Residence**.
- [ ] Show the gate opening and at least one candy pickup.
- [ ] Show both stair flights or the relevant climb/descent validation.
- [ ] Show Inspect mode and one successful validation result.
- [ ] Keep the video below three minutes.
- [ ] Upload the video publicly to YouTube.
- [ ] Add the YouTube URL to the Devpost submission.
- [ ] Confirm every music and audio asset has permission or an appropriate license.
- [ ] Replace the demo URL placeholder in `README.md` before publishing.
