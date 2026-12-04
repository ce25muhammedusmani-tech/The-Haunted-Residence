import { useFrame, useThree } from "@react-three/fiber";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { Group, Mesh, MeshBasicMaterial } from "three";
import { AdditiveBlending } from "three";
import { houseSpec } from "../../architecture/house";
import { WORLD_SCALE } from "../../architecture/dimensions";
import type { CollectibleSpec } from "../../architecture/schema";

type CollectiblesProps = {
  collected: string[];
  active: boolean;
  requestToken: number;
  onCollect: (id: string) => void;
  onClueChange: (clue: string) => void;
  onNearbyChange: (id: string | null) => void;
};

type CandyProps = {
  position: [number, number, number];
  color: string;
  nearby: boolean;
  segments: number;
};

const PICKUP_RADIUS = 2.2 * WORLD_SCALE;
const CANDY_COLORS = ["#ff4d6d", "#ffb703", "#4cc9f0", "#b388ff", "#7cff6b", "#ff8fab"];

const ORBIT_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

function Candy({ position, color, nearby, segments }: CandyProps) {
  const group = useRef<Group>(null);
  const orbit = useRef<Group>(null);
  const halo = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);
  const baseY = position[1];
  const seed = useRef(position[0] * 1.7 + position[2] * 0.6);

  useFrame((state, delta) => {
    if (!group.current) return;
    const time = state.clock.elapsedTime;
    group.current.position.y = baseY + Math.sin(time * 1.8 + seed.current) * 0.14;
    group.current.rotation.y += delta * 1.2;
    if (orbit.current) {
      orbit.current.rotation.y += delta * 2.6;
      orbit.current.rotation.z = Math.sin(time * 1.4 + seed.current) * 0.24;
    }
    if (halo.current) {
      const pulse = 1 + Math.sin(time * 3.1 + seed.current) * 0.14;
      halo.current.scale.setScalar(pulse);
    }
    if (beam.current) {
      const beamPulse = 0.55 + Math.sin(time * 2.2 + seed.current) * 0.1;
      (beam.current.material as MeshBasicMaterial).opacity = beamPulse;
      beam.current.scale.set(1, 1 + Math.sin(time * 1.6 + seed.current) * 0.06, 1);
    }
    const target = nearby ? 1.35 : 1.15;
    const scale = group.current.scale.x;
    group.current.scale.setScalar(scale + (target - scale) * Math.min(1, delta * 8));
  });

  return (
    <group ref={group} position={position}>
      <mesh castShadow={false} receiveShadow={false}>
        <sphereGeometry args={[0.3, segments, Math.max(8, segments - 4)]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.2} roughness={0.25} metalness={0.1} toneMapped={false} />
      </mesh>
      <mesh position={[0.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow={false} receiveShadow={false}>
        <coneGeometry args={[0.17, 0.26, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} roughness={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow={false} receiveShadow={false}>
        <coneGeometry args={[0.17, 0.26, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} roughness={0.5} toneMapped={false} />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[0.75, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.018, 8, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* Vertical beacon so candies are easy to spot across the room/floor. */}
      <mesh ref={beam} position={[0, 1.3, 0]} castShadow={false} receiveShadow={false}>
        <cylinderGeometry args={[0.07, 0.2, 2.6, 10, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={2} />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow={false} receiveShadow={false}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshBasicMaterial color="#fff6cf" transparent opacity={1} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow={false} receiveShadow={false}>
        <ringGeometry args={[0.35, 0.7, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={2} />
      </mesh>
      <group ref={orbit}>
        {ORBIT_ANGLES.map((angle) => (
          <mesh key={angle} position={[Math.cos(angle) * 0.58, Math.sin(angle * 3) * 0.18, Math.sin(angle) * 0.58]}>
            <sphereGeometry args={[0.04, 6, 6]} />
            <meshBasicMaterial color="#fff4c9" transparent opacity={0.95} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

type BurstData = {
  id: number;
  position: [number, number, number];
  color: string;
};

function Burst({ position, color }: Omit<BurstData, "id">) {
  const progress = useRef(0);
  const sphere = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const sphereMaterial = useRef<MeshBasicMaterial>(null);
  const ringMaterial = useRef<MeshBasicMaterial>(null);

  useFrame((_, delta) => {
    progress.current = Math.min(1, progress.current + delta / 0.75);
    const p = progress.current;
    if (sphere.current) sphere.current.scale.setScalar(0.3 + p * 2.6);
    if (ring.current) {
      ring.current.scale.setScalar(0.4 + p * 3.2);
      ring.current.rotation.z += delta * 2.4;
    }
    if (sphereMaterial.current) sphereMaterial.current.opacity = (1 - p) * 0.55;
    if (ringMaterial.current) ringMaterial.current.opacity = (1 - p) * 0.85;
  });

  return (
    <group position={position}>
      <mesh ref={sphere}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial ref={sphereMaterial} color={color} transparent opacity={0.55} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.03, 8, 32]} />
        <meshBasicMaterial ref={ringMaterial} color="#fff4c9" transparent opacity={0.85} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

export const Collectibles = memo(function Collectibles({ collected, active, requestToken, onCollect, onClueChange, onNearbyChange }: CollectiblesProps) {
  const { camera } = useThree();
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [bursts, setBursts] = useState<BurstData[]>([]);
  const burstId = useRef(0);
  const burstTimers = useRef<number[]>([]);
  const nearbyRef = useRef<string | null>(null);
  const clueRef = useRef("");
  const collectedRef = useRef(new Set(collected));
  const activeRef = useRef(active);
  const collectRef = useRef(onCollect);
  const clueCbRef = useRef(onClueChange);
  const nearbyCbRef = useRef(onNearbyChange);
  const lastRequest = useRef(requestToken);

  collectedRef.current = new Set(collected);
  activeRef.current = active;
  collectRef.current = onCollect;
  clueCbRef.current = onClueChange;
  nearbyCbRef.current = onNearbyChange;

  const tryCollect = useCallback(() => {
    const id = nearbyRef.current;
    if (!activeRef.current || !id || collectedRef.current.has(id)) return;
    const candy = houseSpec.collectibles.find((item) => item.id === id);
    if (candy) {
      const key = burstId.current;
      burstId.current += 1;
      const color = CANDY_COLORS[houseSpec.collectibles.indexOf(candy) % CANDY_COLORS.length];
      setBursts((current) => [...current, {
        id: key,
        position: [candy.position.x * WORLD_SCALE, candy.position.y * WORLD_SCALE, candy.position.z * WORLD_SCALE],
        color,
      }]);
      const timer = window.setTimeout(() => {
        setBursts((current) => current.filter((burst) => burst.id !== key));
        burstTimers.current = burstTimers.current.filter((handle) => handle !== timer);
      }, 900);
      burstTimers.current.push(timer);
    }
    collectedRef.current.add(id);
    nearbyRef.current = null;
    setNearbyId(null);
    nearbyCbRef.current(null);
    clueRef.current = "";
    collectRef.current(id);
  }, []);

  useEffect(() => () => {
    burstTimers.current.forEach((timer) => window.clearTimeout(timer));
    burstTimers.current = [];
  }, []);

  useEffect(() => {
    if (requestToken !== lastRequest.current) {
      lastRequest.current = requestToken;
      tryCollect();
    }
  }, [requestToken, tryCollect]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "KeyE") tryCollect();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tryCollect]);

  useFrame(() => {
    let nearest: CollectibleSpec | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const candy of houseSpec.collectibles) {
      if (collectedRef.current.has(candy.id)) continue;
      const dx = camera.position.x - candy.position.x * WORLD_SCALE;
      const dy = camera.position.y - candy.position.y * WORLD_SCALE;
      const dz = camera.position.z - candy.position.z * WORLD_SCALE;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = candy;
      }
    }

    const nextNearby = nearest && nearestDistance <= PICKUP_RADIUS ? nearest.id : null;
    if (nextNearby !== nearbyRef.current) {
      nearbyRef.current = nextNearby;
      setNearbyId(nextNearby);
      nearbyCbRef.current(nextNearby);
    }

    const nextClue = nearest && nearestDistance <= PICKUP_RADIUS * 3
      ? nearest.clue
      : "Talk to the furniture for clues. A candy glows when you are close.";
    if (nextClue !== clueRef.current) {
      clueRef.current = nextClue;
      clueCbRef.current(nextClue);
    }
  });

  const segments = 14;

  return (
    <group>
      {houseSpec.collectibles.map((candy, index) =>
        collected.includes(candy.id) ? null : (
          <Candy
            key={candy.id}
            position={[candy.position.x * WORLD_SCALE, candy.position.y * WORLD_SCALE, candy.position.z * WORLD_SCALE]}
            color={CANDY_COLORS[index % CANDY_COLORS.length]}
            nearby={nearbyId === candy.id}
            segments={segments}
          />
        ),
      )}
      {bursts.map((burst) => (
        <Burst key={burst.id} position={burst.position} color={burst.color} />
      ))}
    </group>
  );
});
