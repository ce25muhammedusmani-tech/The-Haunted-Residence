import { useFrame, useThree } from "@react-three/fiber";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { AdditiveBlending } from "three";
import { houseSpec } from "../../architecture/house";
import { WORLD_SCALE } from "../../architecture/dimensions";
import type { TalkableSpec } from "../../architecture/schema";

type TalkablesProps = {
  active: boolean;
  requestToken: number;
  onNearby: (id: string | null) => void;
  onTalk: (id: string) => void;
};

const MARKER_HEIGHT = 1.15;

function markerPosition(talkable: TalkableSpec): [number, number, number] {
  return [
    talkable.position.x * WORLD_SCALE,
    talkable.position.y * WORLD_SCALE + MARKER_HEIGHT,
    talkable.position.z * WORLD_SCALE,
  ];
}

function Wisp({ talkable, nearby }: { talkable: TalkableSpec; nearby: boolean }) {
  const group = useRef<Group>(null);
  const base = markerPosition(talkable);
  const seed = talkable.position.x * 0.7 + talkable.position.z * 0.3;

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    group.current.position.y = base[1] + Math.sin(time * 1.6 + seed) * 0.11;
    const target = nearby ? 1.55 : 1;
    const scale = group.current.scale.x;
    group.current.scale.setScalar(scale + (target - scale) * Math.min(1, delta * 8));
    group.current.rotation.y += delta * 0.7;
  });

  return (
    <group ref={group} position={base}>
      <mesh>
        <icosahedronGeometry args={[0.07, 0]} />
        <meshStandardMaterial color={nearby ? "#ffe6a8" : "#c7a4ff"} emissive={nearby ? "#ffb066" : "#8a5cff"} emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshBasicMaterial color={nearby ? "#ffcf8a" : "#a97bff"} transparent opacity={0.16} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

export const Talkables = memo(function Talkables({ active, requestToken, onNearby, onTalk }: TalkablesProps) {
  const { camera } = useThree();
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const nearbyRef = useRef<string | null>(null);
  const activeRef = useRef(active);
  const nearbyCbRef = useRef(onNearby);
  const talkCbRef = useRef(onTalk);
  const lastRequest = useRef(requestToken);

  activeRef.current = active;
  nearbyCbRef.current = onNearby;
  talkCbRef.current = onTalk;

  const triggerTalk = useCallback(() => {
    if (!activeRef.current) return;
    const id = nearbyRef.current;
    if (!id) return;
    talkCbRef.current(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "KeyF") {
        event.preventDefault();
        triggerTalk();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerTalk]);

  useEffect(() => {
    if (requestToken !== lastRequest.current) {
      lastRequest.current = requestToken;
      triggerTalk();
    }
  }, [requestToken, triggerTalk]);

  useFrame(() => {
    if (!activeRef.current) {
      if (nearbyRef.current !== null) {
        nearbyRef.current = null;
        setNearbyId(null);
        nearbyCbRef.current(null);
      }
      return;
    }

    let nearest: TalkableSpec | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const talkable of houseSpec.talkables) {
      const [x, y, z] = markerPosition(talkable);
      const dx = camera.position.x - x;
      const dy = camera.position.y - y;
      const dz = camera.position.z - z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = talkable;
      }
    }

    const nextNearby = nearest && nearestDistance <= nearest.radius * WORLD_SCALE ? nearest.id : null;
    if (nextNearby !== nearbyRef.current) {
      nearbyRef.current = nextNearby;
      setNearbyId(nextNearby);
      nearbyCbRef.current(nextNearby);
    }
  });

  return (
    <group>
      {houseSpec.talkables.map((talkable) => (
        <Wisp key={talkable.id} talkable={talkable} nearby={nearbyId === talkable.id} />
      ))}
    </group>
  );
});
