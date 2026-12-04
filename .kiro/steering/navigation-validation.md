---
inclusion: fileMatch
fileMatchPattern: ["src/navigation/**", "src/architecture/dimensions.ts", "src/architecture/house.ts"]
---

# Navigation validation

Collision boxes, walkable surfaces and route waypoints are generated from the house specification. Never hand-place a collider or waypoint in a renderer or controller.

After any change to stairs, slabs, openings, wall segments, world scale, step height, spawn, or route waypoints:

1. Run `validateWalkthroughRoute()` and confirm it reaches `backyard-pool` and returns through every stair landing.
2. Run `validateHouseSpec(houseSpec)` and confirm every structural check passes.
3. Manually walk the route: front gate, driveway, entrance, ground floor, stairs, upper floors, balcony and backyard.
4. Confirm walls stop movement, floors support the player, and all exterior viewpoints remain inspectable.

Step height is the usual failure point. A landing must stop at the seam with the next descending tread so a descent never drops more than one riser. The player's `maximumStepHeight` is compared against already-scaled world heights, while the player radius and height are not scaled; keep this in mind when changing `WORLD_SCALE`.

Relevant files: `src/navigation/validateRoute.ts` and `src/navigation/collisions.ts`.
