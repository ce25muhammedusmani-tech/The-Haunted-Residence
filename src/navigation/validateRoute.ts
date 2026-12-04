import { houseSpec } from "../architecture/house";
import { WORLD_SCALE } from "../architecture/dimensions";
import { isGateClosed, resolvePlayerMovement, setGateClosed, walkableFloorHeight } from "./collisions";

export type RouteCheck = {
  passed: boolean;
  reached: string[];
  failure?: string;
};

const TEST_STEP_LENGTH = 0.08 * WORLD_SCALE;
const ARRIVAL_TOLERANCE = 0.12 * WORLD_SCALE;

export function validateWalkthroughRoute(): RouteCheck {
  const gateWasClosed = isGateClosed();
  setGateClosed(false);
  try {
    const spawn = houseSpec.navigation.spawn;
    let position = { x: spawn.x * WORLD_SCALE, y: spawn.y * WORLD_SCALE, z: spawn.z * WORLD_SCALE };
    const reached = ["front-gate"];

    for (const waypoint of houseSpec.navigation.route) {
      const target = { x: waypoint.x * WORLD_SCALE, z: waypoint.z * WORLD_SCALE };
      const remainingDistance = () => Math.hypot(target.x - position.x, target.z - position.z);
      const steps = Math.ceil(remainingDistance() / TEST_STEP_LENGTH);

      for (let index = 0; index < steps; index += 1) {
        const distance = remainingDistance();
        if (distance < ARRIVAL_TOLERANCE) break;
        const scale = Math.min(TEST_STEP_LENGTH / distance, 1);
        const requested = {
          x: position.x + (target.x - position.x) * scale,
          z: position.z + (target.z - position.z) * scale,
        };
        const horizontal = resolvePlayerMovement(requested, position.y);
        const supportHeight = walkableFloorHeight(horizontal, position.y);
        if (supportHeight === Number.NEGATIVE_INFINITY || supportHeight < position.y - houseSpec.navigation.maximumStepHeight) {
          return { passed: false, reached, failure: `Lost walkable support before ${waypoint.id} at ${horizontal.x.toFixed(2)}, ${horizontal.z.toFixed(2)} (y ${position.y.toFixed(2)})` };
        }
        position = { x: horizontal.x, y: supportHeight, z: horizontal.z };
      }

      if (remainingDistance() > ARRIVAL_TOLERANCE) {
        return { passed: false, reached, failure: `Blocked before ${waypoint.id}` };
      }
      reached.push(`${waypoint.id}@${position.y.toFixed(2)}`);
    }

    return { passed: true, reached };
  } finally {
    setGateClosed(gateWasClosed);
  }
}
