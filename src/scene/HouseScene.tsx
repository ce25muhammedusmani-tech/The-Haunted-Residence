import { Html, Line } from "@react-three/drei";
import { memo } from "react";
import { houseSpec } from "../architecture/house";
import { WORLD_SCALE } from "../architecture/dimensions";
import type { LevelId } from "../architecture/schema";
import { ExteriorSteps } from "./geometry/ExteriorSteps";
import { Facade } from "./geometry/Facade";
import { HalloweenDecor } from "./geometry/Halloween";
import { Haunts } from "./geometry/Haunts";
import { Horror } from "./geometry/Horror";
import { InteriorLighting } from "./geometry/InteriorLighting";
import { Interiors } from "./geometry/Interiors";
import { Landscaping } from "./geometry/Landscaping";
import { Railings } from "./geometry/Railings";
import { Roof } from "./geometry/Roof";
import { Site } from "./geometry/Site";
import { Slabs } from "./geometry/Slabs";
import { Stairs } from "./geometry/Stairs";
import { Walls } from "./geometry/Walls";

export type LevelFilter = "all" | LevelId;
export type Presentation = "day" | "dusk" | "halloween";

type HouseSceneProps = {
  activeLevel: LevelFilter;
  debug: boolean;
  presentation: Presentation;
  lowPower: boolean;
  gateOpen: boolean;
};

function DebugRoomLabels({ activeLevel }: Pick<HouseSceneProps, "activeLevel">) {
  const rooms = houseSpec.rooms.filter((room) => activeLevel === "all" || room.levelId === activeLevel);

  return (
    <>
      {rooms.map((room) => (
        <Html
          key={room.id}
          position={[
            room.footprint.x + room.footprint.width / 2,
            houseSpec.levels.find((level) => level.id === room.levelId)!.elevation + 0.45,
            room.footprint.z + room.footprint.depth / 2,
          ]}
          center
          distanceFactor={16}
          style={{ pointerEvents: "none" }}
        >
          <span className="room-label">{room.label}</span>
        </Html>
      ))}
    </>
  );
}

function DebugOutline({ activeLevel }: Pick<HouseSceneProps, "activeLevel">) {
  const walls = houseSpec.walls.filter((wall) => activeLevel === "all" || wall.levelId === activeLevel);
  return (
    <>
      {walls.map((wall) => (
        <Line
          key={`${wall.id}-centerline`}
          points={[
            [wall.start.x, wall.baseElevation + wall.height + 0.02, wall.start.z],
            [wall.end.x, wall.baseElevation + wall.height + 0.02, wall.end.z],
          ]}
          color="#f5cf70"
          lineWidth={1}
        />
      ))}
    </>
  );
}

export const HouseScene = memo(function HouseScene({ activeLevel, debug, presentation, lowPower, gateOpen }: HouseSceneProps) {
  const isNight = presentation !== "day";
  return (
    <>
      <group scale={WORLD_SCALE}>
        <Site site={houseSpec.site} debug={debug} gateOpen={gateOpen} />
        <Slabs levels={houseSpec.levels} activeLevel={activeLevel} debug={debug} />
        <Walls walls={houseSpec.walls} openings={houseSpec.openings} activeLevel={activeLevel} debug={debug} />
        <Facade sections={houseSpec.facadeSections} walls={houseSpec.walls} activeLevel={activeLevel} debug={debug} />
        <Stairs stairs={houseSpec.stairs} activeLevel={activeLevel} debug={debug} />
        <Railings railings={houseSpec.railings} activeLevel={activeLevel} debug={debug} />
        <ExteriorSteps steps={houseSpec.exteriorSteps} debug={debug} />
        <Roof details={houseSpec.roofDetails} activeLevel={activeLevel} debug={debug} />
        <Interiors finishes={houseSpec.interiorFinishes} modules={houseSpec.interiorModules} activeLevel={activeLevel} debug={debug} />
        <InteriorLighting lights={houseSpec.interiorLights} activeLevel={activeLevel} intensityScale={presentation === "halloween" ? 1.4 : isNight ? 1.2 : 0.32} maxLights={lowPower ? 2 : 3} enabled={!lowPower || isNight} />
        <Landscaping beds={houseSpec.landscapeBeds} plants={houseSpec.landscapePlants} lights={houseSpec.exteriorLights} exteriorLightScale={presentation === "halloween" ? 1.75 : isNight ? 1.45 : 0.12} lowPower={lowPower} renderLights={isNight} debug={debug} />
        <HalloweenDecor night={isNight} lowPower={lowPower} />
        <Haunts lowPower={lowPower} />
        {debug ? <DebugOutline activeLevel={activeLevel} /> : null}
        {debug ? <DebugRoomLabels activeLevel={activeLevel} /> : null}
      </group>
      <Horror lowPower={lowPower} />
    </>
  );
});
