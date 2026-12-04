# Tasks - The Haunted Residence

## 1. Project setup and house prompt

- [x] 1. Create the Vite + React + TypeScript + React Three Fiber project. _Requirements: 1.2_
- [x] 2. Name the project **The Haunted Residence** in package manifest, page title, landing screen, and docs. _Requirements: 1.1_
- [x] 3. Keep house reference and project docs in the repository. _Requirements: 1.3_
- [x] 4. Keep one project spec for the entire project (`requirements.md`, `design.md`, `tasks.md`). _Requirements: 1.4_

## 2. Architecture data model (source of truth)

- [x] 5. Define typed entities in `src/architecture/schema.ts`. _Requirements: 2.2_
- [x] 6. Centralize dimensions/tokens in `src/architecture/dimensions.ts` (construction, house, site, openings, stairs, navigation, world scale). _Requirements: 2.1, 2.5_
- [x] 7. Build `houseSpec` in `src/architecture/house.ts` from those tokens. _Requirements: 2.3, 2.4_
- [x] 8. Add structural validation in `src/architecture/validate.ts`. _Requirements: 10.3, 11.3_
- [x] 9. Record assumptions and uncertain dimensions in `docs/ASSUMPTIONS.md`. _Requirements: 2.6, 11.3_

## 3. Site and exterior

- [x] 10. Build site boundary, driveway, entry apron, rear terrace, and pool from spec. _Requirements: 3.1, 3.5_
- [x] 11. Place spawn outside the front gate and define route entry points. _Requirements: 3.2, 10.4_
- [x] 12. Render site surfaces and exterior transitions. _Requirements: 3.3, 3.4_
- [x] 13. Add front gate model/controller with open/close interaction and collision state. _Requirements: 3.3, 8.2_

## 4. House shell and floor structure

- [x] 14. Generate floor slabs for ground/first/second levels. _Requirements: 4.1_
- [x] 15. Generate exterior and interior walls from wall specs. _Requirements: 4.2_
- [x] 16. Cut doors/windows/sliders from wall spans. _Requirements: 4.3_
- [x] 17. Generate roof, railings, facade sections, and structural blocks. _Requirements: 4.4, 4.5_
- [x] 18. Cut stairwell voids from upper slabs. _Requirements: 4.6, 5.2_

## 5. Stairs and vertical circulation

- [x] 19. Define stair dimensions (width, tread, riser, run, landings, void margin). _Requirements: 5.1_
- [x] 20. Build first and second stair runs from spec. _Requirements: 5.2_
- [x] 21. Build first and second landings aligned to tread boundaries for one-riser transitions. _Requirements: 5.3, 5.4_
- [x] 22. Derive stairwell voids from both run footprints. _Requirements: 4.6, 5.2_
- [x] 23. Sample stair support/collision using the same stair dimensions and world scale. _Requirements: 5.5, 5.7_
- [x] 24. Validate route climb and descent through both stair flights. _Requirements: 5.6, 10.4, 10.5_

## 6. Interiors and furnishing

- [x] 25. Define interior modules, finishes, and interior lights in the house spec. _Requirements: 6.1_
- [x] 26. Render interior room modules/furniture for main living and bedroom spaces. _Requirements: 6.2, 6.4_
- [x] 27. Place talkable furniture/objects for clue interaction. _Requirements: 6.3, 8.5_

## 7. Navigation and collision

- [x] 28. Add first-person pointer-lock look and WASD/arrow movement. _Requirements: 7.1, 7.3_
- [x] 29. Add touch MOVE/LOOK/RUN controls for compact devices. _Requirements: 7.2, 7.4_
- [x] 30. Resolve movement against walls, boundaries, and gate collider. _Requirements: 7.5_
- [x] 31. Snap to walkable supports (site, slabs, stairs, terrace/apron) and apply gravity/respawn rules. _Requirements: 7.6, 7.7, 7.8_
- [x] 32. Wire reset to restore spawn, camera, gate, candies, clues, dialogue, and timer. _Requirements: 8.8_

## 8. Gameplay loop (candy hunt)

- [x] 33. Add landing/start flow outside the closed front gate. _Requirements: 8.1_
- [x] 34. Place three hidden candies in the house spec. _Requirements: 8.3_
- [x] 35. Add candy pickup interaction and feedback. _Requirements: 8.4_
- [x] 36. Add talk/clue interaction with furniture lines. _Requirements: 8.5_
- [x] 37. Add HUD objective, candy count, clue, timer, and prompts. _Requirements: 8.6_
- [x] 38. Add completion state (all candies collected, time/rank) and reset flow. _Requirements: 8.7, 8.8_

## 9. Halloween atmosphere and audio

- [x] 39. Add Halloween palette (background/fog/lights/exposure). _Requirements: 9.1, 9.5_
- [x] 40. Add Halloween decor, haunt props, and horror atmosphere elements. _Requirements: 9.2_
- [x] 41. Add background horror audio using `public/horror-audio.mp3`. _Requirements: 9.3_
- [x] 42. Add interaction SFX (whisper/talk, candy chime, gate creak, victory). _Requirements: 9.4_

## 10. Inspector, validation, and performance

- [x] 43. Add inspector mode with orbit presets and level filters. _Requirements: 10.1_
- [x] 44. Show structural and route validation results in inspector. _Requirements: 10.2_
- [x] 45. Add `validateWalkthroughRoute()` with climb/descent route coverage. _Requirements: 10.4, 10.5_
- [x] 46. Apply compact/mobile performance limits (DPR, shadows, lights/effects caps). _Requirements: 10.6_

## 11. Docs, QA, and handoff

- [x] 47. Keep assumptions and QA records in `docs/`. _Requirements: 11.3_
- [x] 48. Document run/controls/structure in `README.md`. _Requirements: 11.5_
- [x] 49. Pass `npm run build` before handoff. _Requirements: 11.4_
- [ ] 50. Manually verify walkthrough after navigation changes (gate, driveway, entry, stairs up/down, upper floors, backyard). _Requirements: 10.5, 11.4_
- [ ] 51. Add automated tests when a test runner is introduced. _Requirements: 11.4_
- [ ] 52. Add CI workflow for build/validation. _Requirements: 11.4_
- [ ] 53. Expose a player-facing presentation selector (day/dusk/Halloween). _Requirements: 9.1_
