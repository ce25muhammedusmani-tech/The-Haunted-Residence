import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, type Group, type MeshBasicMaterial, type PointLight } from "three";
import { houseSpec } from "../../architecture/house";
import { WORLD_SCALE } from "../../architecture/dimensions";

type HorrorProps = {
  lowPower: boolean;
};

const SITE = houseSpec.site.boundary;

function BloodMoon() {
  return (
    <group position={[40, 46, -64]}>
      <mesh>
        <sphereGeometry args={[7.5, 32, 32]} />
        <meshBasicMaterial color="#ff5a2a" fog={false} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[10.5, 32, 32]} />
        <meshBasicMaterial color="#ff7a3a" transparent opacity={0.18} blending={AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

const TATTER_COUNT = 8;
const CLAW_OFFSETS = [-0.075, 0, 0.075];
const TOOTH_OFFSETS = [-0.065, 0, 0.065];

function Ghost({ lowPower }: { lowPower: boolean }) {
  const group = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const hem = useRef<Group>(null);
  const aura = useRef<MeshBasicMaterial>(null);
  const redLight = useRef<PointLight>(null);
  const smoothed = useRef({ x: 12 * WORLD_SCALE, z: -6 * WORLD_SCALE });
  const facing = useRef(0);
  const centerX = 12 * WORLD_SCALE;
  const centerZ = -6 * WORLD_SCALE;
  const radiusX = 8 * WORLD_SCALE;
  const radiusZ = 3.4 * WORLD_SCALE;

  useFrame(({ camera, clock }, delta) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    const angle = time * 0.13;
    let targetX = centerX + Math.cos(angle) * radiusX;
    let targetZ = centerZ + Math.sin(angle * 2) * radiusZ;

    const dx = camera.position.x - targetX;
    const dz = camera.position.z - targetZ;
    const distance = Math.max(0.001, Math.hypot(dx, dz));
    const cycle = (time % 14) / 14;
    const lunge = cycle > 0.54 && cycle < 0.8 ? Math.sin(((cycle - 0.54) / 0.26) * Math.PI) : 0;
    const approach = Math.min(0.86, Math.max(0, (distance - 2.4) / distance)) * lunge;
    targetX += dx * approach;
    targetZ += dz * approach;

    const smoothing = 1 - Math.exp(-delta * 4.5);
    smoothed.current.x += (targetX - smoothed.current.x) * smoothing;
    smoothed.current.z += (targetZ - smoothed.current.z) * smoothing;

    const hover = 0.48 + Math.sin(time * 1.1) * 0.16 + lunge * 0.85 + Math.sin(time * 21) * 0.02;
    group.current.position.set(smoothed.current.x, hover, smoothed.current.z);

    const targetFacing = Math.atan2(camera.position.x - smoothed.current.x, camera.position.z - smoothed.current.z) + Math.PI;
    const turn = Math.atan2(Math.sin(targetFacing - facing.current), Math.cos(targetFacing - facing.current));
    facing.current += turn * Math.min(1, delta * 6);
    group.current.rotation.y = facing.current;

    group.current.scale.setScalar(1 + Math.sin(time * 3.3) * 0.025 + lunge * 0.1);
    group.current.visible = Math.sin(time * 13.7) > -0.985;

    const reach = 0.2 + lunge * 1.05;
    if (leftArm.current) {
      leftArm.current.rotation.x = reach + Math.sin(time * 1.8) * 0.08;
      leftArm.current.rotation.z = 0.34 + Math.sin(time * 2.3) * 0.06;
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = reach + Math.sin(time * 1.8 + 1.3) * 0.08;
      rightArm.current.rotation.z = -0.34 - Math.sin(time * 2.1) * 0.06;
    }
    if (hem.current) hem.current.rotation.y = Math.sin(time * 0.9) * 0.3;
    if (aura.current) aura.current.opacity = 0.04 + lunge * 0.12;
    if (redLight.current) redLight.current.intensity = 1.1 + lunge * 3.4;
  });

  return (
    <group ref={group}>
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.32, 0.72, 1.85, 24, 1, true]} />
        <meshStandardMaterial color="#d7e6e2" emissive="#8fe6da" emissiveIntensity={0.35} transparent opacity={0.34} depthWrite={false} roughness={0.42} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.22, 0.5, 1.7, 20, 1, true]} />
        <meshStandardMaterial color="#0a1416" emissive="#123033" emissiveIntensity={0.4} transparent opacity={0.62} depthWrite={false} side={DoubleSide} />
      </mesh>
      <group ref={hem} position={[0, 0.22, 0]}>
        {Array.from({ length: TATTER_COUNT }, (_, index) => {
          const tatterAngle = (index / TATTER_COUNT) * Math.PI * 2;
          return (
            <mesh
              key={`tatter-${index}`}
              position={[Math.cos(tatterAngle) * 0.55, -0.18 - (index % 3) * 0.07, Math.sin(tatterAngle) * 0.42]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.08, 0.55 + (index % 3) * 0.12, 6]} />
              <meshStandardMaterial color="#c2d8d4" emissive="#6fd4c9" emissiveIntensity={0.3} transparent opacity={0.3} depthWrite={false} side={DoubleSide} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[0, 2.08, 0]} scale={[0.86, 1.08, 0.9]}>
        <sphereGeometry args={[0.4, 28, 28]} />
        <meshStandardMaterial color="#e6f0ec" emissive="#9adfd4" emissiveIntensity={0.45} transparent opacity={0.78} depthWrite={false} roughness={0.35} />
      </mesh>
      <mesh position={[-0.145, 2.12, -0.31]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color="#05090b" />
      </mesh>
      <mesh position={[0.145, 2.12, -0.31]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color="#05090b" />
      </mesh>
      <mesh position={[-0.145, 2.12, -0.385]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#ff2a18" toneMapped={false} />
      </mesh>
      <mesh position={[0.145, 2.12, -0.385]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#ff2a18" toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.9, -0.34]} scale={[1, 0.6, 1]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial color="#05090b" />
      </mesh>
      {TOOTH_OFFSETS.map((offset) => (
        <mesh key={`tooth-${offset}`} position={[offset, 1.94, -0.4]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.018, 0.06, 5]} />
          <meshBasicMaterial color="#d9e8e3" />
        </mesh>
      ))}
      <group ref={leftArm} position={[-0.36, 1.62, 0]}>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.055, 0.085, 1.15, 10]} />
          <meshStandardMaterial color="#cfe2de" emissive="#6fd4c9" emissiveIntensity={0.3} transparent opacity={0.4} depthWrite={false} />
        </mesh>
        <group position={[0, -1.12, 0]}>
          {CLAW_OFFSETS.map((offset) => (
            <mesh key={`left-claw-${offset}`} position={[offset, -0.06, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.02, 0.16, 5]} />
              <meshStandardMaterial color="#e9f4f0" emissive="#8fe6da" emissiveIntensity={0.4} transparent opacity={0.6} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
      <group ref={rightArm} position={[0.36, 1.62, 0]}>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.055, 0.085, 1.15, 10]} />
          <meshStandardMaterial color="#cfe2de" emissive="#6fd4c9" emissiveIntensity={0.3} transparent opacity={0.4} depthWrite={false} />
        </mesh>
        <group position={[0, -1.12, 0]}>
          {CLAW_OFFSETS.map((offset) => (
            <mesh key={`right-claw-${offset}`} position={[offset, -0.06, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.02, 0.16, 5]} />
              <meshStandardMaterial color="#e9f4f0" emissive="#8fe6da" emissiveIntensity={0.4} transparent opacity={0.6} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.95, 16, 16]} />
        <meshBasicMaterial ref={aura} color="#6ff2e2" transparent opacity={0.04} depthWrite={false} blending={AdditiveBlending} side={DoubleSide} toneMapped={false} />
      </mesh>
      {!lowPower ? <pointLight ref={redLight} position={[0, 2.1, -0.5]} color="#ff2a18" intensity={1.1} distance={6} decay={2} /> : null}
    </group>
  );
}

function Embers({ count }: { count: number }) {
  const data = useMemo(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const minX = SITE.x * WORLD_SCALE;
    const maxX = (SITE.x + SITE.width) * WORLD_SCALE;
    const minZ = SITE.z * WORLD_SCALE;
    const maxZ = (SITE.z + SITE.depth) * WORLD_SCALE;
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = minX + Math.random() * (maxX - minX);
      positions[index * 3 + 1] = Math.random() * 14;
      positions[index * 3 + 2] = minZ + Math.random() * (maxZ - minZ);
      speeds[index] = 0.35 + Math.random() * 0.9;
    }
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return { geometry, positions, speeds, count, minX, maxX, minZ, maxZ };
  }, [count]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    for (let index = 0; index < data.count; index += 1) {
      const yIndex = index * 3 + 1;
      data.positions[yIndex] += data.speeds[index] * step;
      if (data.positions[yIndex] > 15) {
        data.positions[yIndex] = 0;
        data.positions[index * 3] = data.minX + Math.random() * (data.maxX - data.minX);
        data.positions[index * 3 + 2] = data.minZ + Math.random() * (data.maxZ - data.minZ);
      }
    }
    data.geometry.getAttribute("position").needsUpdate = true;
  });

  return (
    <points geometry={data.geometry}>
      <pointsMaterial color="#ff9d42" size={0.16} transparent opacity={0.75} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  );
}

function WatcherEyes({ seed, position }: { seed: number; position: [number, number, number] }) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime + seed;
    const blink = Math.sin(time * 0.9) > 0.75 || Math.sin(time * 7.1) > 0.985;
    group.current.visible = !blink;
    group.current.scale.setScalar(1 + Math.sin(time * 2.2) * 0.08);
  });

  return (
    <group ref={group} position={position}>
      <mesh position={[-0.09, 0, 0]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
      </mesh>
      <mesh position={[0.09, 0, 0]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
      </mesh>
    </group>
  );
}

function FlickerLight({ position, color, base }: { position: [number, number, number]; color: string; base: number }) {
  const light = useRef<PointLight>(null);

  useFrame(({ clock }) => {
    if (!light.current) return;
    const time = clock.elapsedTime;
    const noise = Math.sin(time * 8.3) + Math.sin(time * 19.7) * 0.5 + Math.sin(time * 3.1) * 0.7;
    const dropout = Math.sin(time * 1.7) > 0.96 ? 0.25 : 1;
    light.current.intensity = base * (0.62 + 0.28 * noise) * dropout;
  });

  return <pointLight ref={light} position={position} color={color} intensity={base} distance={16} decay={2} />;
}

export function Horror({ lowPower }: HorrorProps) {
  const eyes: Array<{ seed: number; position: [number, number, number] }> = [
    { seed: 0.4, position: [2.2 * WORLD_SCALE, 1.1, -3.4 * WORLD_SCALE] },
    { seed: 2.1, position: [15.4 * WORLD_SCALE, 1.2, -4.2 * WORLD_SCALE] },
    { seed: 4.6, position: [10.5 * WORLD_SCALE, 1.15, 24.5 * WORLD_SCALE] },
  ];

  return (
    <group>
      <BloodMoon />
      <Ghost lowPower={lowPower} />
      <Embers count={lowPower ? 60 : 160} />
      {eyes.map((eye) => <WatcherEyes key={eye.seed} seed={eye.seed} position={eye.position} />)}
      {!lowPower ? <FlickerLight position={[6 * WORLD_SCALE, 3.1, -1.1 * WORLD_SCALE]} color="#ffb066" base={5} /> : null}
    </group>
  );
}
