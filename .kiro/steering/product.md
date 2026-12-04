---
inclusion: always
---

# Product

The project is a reference-led, first-person Halloween walkthrough of a residence. Players enter through the front gate, explore the ground floor, climb two connected stair flights, find three hidden candies, and finish when all candies are recovered.

The experience is a playable architectural blockout first and a horror game second. Geometry, collisions, and the route all come from one house specification so the reference-led massing remains inspectable while the walkthrough stays traversable.

## Player goals

- Reach the house from the front gate and enter through the intended door opening.
- Move between ground, first and second floors using the continuous stair core.
- Use nearby-object prompts to take candies, talk to furniture, and toggle the gate.
- Use the HUD compass, sprint, and clue text to search the house without getting lost.
- Switch to the inspector to verify plans, elevations, slabs, and walls.

## Scope boundaries

- Keep reference-derived architecture, dimensions, and navigation authoritative.
- Avoid furniture and visual polish unless the task explicitly includes them.
- Preserve an inspectable exterior and interior route after every architectural change.
- Prefer clear playability improvements (feedback, wayfinding, forgiving interaction radii) over adding new narrative systems.

Relevant files: `docs/ARCHITECTURE.md` and `docs/QA_REPORT.md`.
