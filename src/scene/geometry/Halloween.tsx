import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CanvasTexture, DoubleSide, type Group } from "three";
import { houseSpec } from "../../architecture/house";

type HalloweenDecorProps = {
  night: boolean;
  lowPower: boolean;
};

type JackOLanternProps = {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  color?: string;
  night: boolean;
  glow?: boolean;
  segments: number;
};

function JackOLantern({ position, rotationY = 0, scale = 1, color = "#e5731c", night, glow = false, segments }: JackOLanternProps) {
  const faceEmissive = night ? 2.4 : 0.5;
  const heightSegments = Math.max(8, Math.round(segments * 0.75));

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.34, 0]} scale={[1.06, 0.82, 1.06]} receiveShadow>
        <sphereGeometry args={[0.5, segments, heightSegments]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.02} emissive="#ff6200" emissiveIntensity={night ? 0.28 : 0.06} />
      </mesh>
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.05, 0.09, 0.18, 6]} />
        <meshStandardMaterial color="#3f5a2a" roughness={0.9} />
      </mesh>
      <mesh position={[-0.16, 0.42, 0.45]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.12, 0.16, 0.05]} />
        <meshStandardMaterial color="#ffd34d" emissive="#ffb300" emissiveIntensity={faceEmissive} toneMapped={false} />
      </mesh>
      <mesh position={[0.16, 0.42, 0.45]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.12, 0.16, 0.05]} />
        <meshStandardMaterial color="#ffd34d" emissive="#ffb300" emissiveIntensity={faceEmissive} toneMapped={false} />
      </mesh>
      {[-0.12, 0, 0.12].map((x, index) => (
        <mesh key={`mouth-${index}`} position={[x, 0.24 + (index === 1 ? -0.03 : 0), 0.46]}>
          <boxGeometry args={[0.08, 0.09, 0.05]} />
          <meshStandardMaterial color="#ffd34d" emissive="#ffb300" emissiveIntensity={faceEmissive} toneMapped={false} />
        </mesh>
      ))}
      {night && glow ? <pointLight position={[0, 0.45, 0.25]} color="#ff7a1a" intensity={2.4} distance={4.5} decay={2} /> : null}
    </group>
  );
}

type TombstoneProps = {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
};

function Tombstone({ position, rotationY = 0, scale = 1 }: TombstoneProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <boxGeometry args={[0.56, 1.0, 0.16]} />
        <meshStandardMaterial color="#5d5d68" roughness={0.96} metalness={0.02} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.4, 0.09, 0.16]} />
        <meshStandardMaterial color="#6a6a76" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.62, 0.09]}>
        <boxGeometry args={[0.06, 0.34, 0.02]} />
        <meshStandardMaterial color="#8a8a96" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.66, 0.09]}>
        <boxGeometry args={[0.22, 0.06, 0.02]} />
        <meshStandardMaterial color="#8a8a96" roughness={0.9} />
      </mesh>
    </group>
  );
}

type StringLightsProps = {
  from: [number, number, number];
  to: [number, number, number];
  sag: number;
  count: number;
  night: boolean;
  lowPower: boolean;
  light?: boolean;
};

function StringLights({ from, to, sag, count, night, lowPower, light = false }: StringLightsProps) {
  const bulbs = Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return {
      x: from[0] + (to[0] - from[0]) * t,
      y: from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * sag,
      z: from[2] + (to[2] - from[2]) * t,
      color: index % 2 === 0 ? "#ff8a1e" : "#b06bff",
    };
  });

  return (
    <group>
      {bulbs.map((bulb, index) => (
        <group key={`bulb-${index}`} position={[bulb.x, bulb.y, bulb.z]}>
          <mesh>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color={bulb.color} emissive={bulb.color} emissiveIntensity={night ? 2.2 : 0.5} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {night && light && !lowPower ? (
        <pointLight
          position={[(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - sag * 0.4, (from[2] + to[2]) / 2]}
          color="#ff9a3c"
          intensity={1.8}
          distance={8}
          decay={2}
        />
      ) : null}
    </group>
  );
}

type BatSpec = {
  id: number;
  radius: number;
  speed: number;
  phase: number;
  height: number;
  scale: number;
};

const BAT_SPECS: BatSpec[] = Array.from({ length: 8 }, (_, index) => ({
  id: index,
  radius: 15 + (index % 4) * 2.6,
  speed: 0.16 + (index % 3) * 0.04,
  phase: index * 0.82,
  height: 9.5 + (index % 5) * 1.35,
  scale: 0.85 + (index % 3) * 0.18,
}));

function Bat({ spec }: { spec: BatSpec }) {
  const group = useRef<Group>(null);
  const leftWing = useRef<Group>(null);
  const rightWing = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime * spec.speed + spec.phase;
    group.current.position.set(
      6 + Math.cos(t) * spec.radius,
      spec.height + Math.sin(t * 2.3) * 0.55,
      4 + Math.sin(t * 0.8) * spec.radius * 0.72,
    );
    group.current.rotation.y = -t + Math.PI / 2;
    const flap = Math.sin(clock.elapsedTime * 9 + spec.phase) * 0.7;
    if (leftWing.current) leftWing.current.rotation.z = flap;
    if (rightWing.current) rightWing.current.rotation.z = -flap;
  });

  return (
    <group ref={group} scale={spec.scale}>
      <mesh scale={[0.75, 1, 0.6]}>
        <sphereGeometry args={[0.18, 6, 6]} />
        <meshBasicMaterial color="#07040b" />
      </mesh>
      <group ref={leftWing} position={[-0.1, 0, 0]}>
        <mesh position={[-0.34, 0, 0]} rotation={[-Math.PI / 2, 0, 0.22]}>
          <circleGeometry args={[0.36, 3]} />
          <meshBasicMaterial color="#0b0612" side={DoubleSide} />
        </mesh>
      </group>
      <group ref={rightWing} position={[0.1, 0, 0]}>
        <mesh position={[0.34, 0, 0]} rotation={[-Math.PI / 2, 0, -0.22]}>
          <circleGeometry args={[0.36, 3]} />
          <meshBasicMaterial color="#0b0612" side={DoubleSide} />
        </mesh>
      </group>
      <mesh position={[-0.055, 0.02, 0.12]}>
        <sphereGeometry args={[0.018, 4, 4]} />
        <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
      </mesh>
      <mesh position={[0.055, 0.02, 0.12]}>
        <sphereGeometry args={[0.018, 4, 4]} />
        <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
      </mesh>
    </group>
  );
}

const MIST_PATCHES = [
  { x: 6.5, z: -2.5, width: 18, depth: 12 },
  { x: 1.5, z: 17.5, width: 14, depth: 10 },
  { x: 16.5, z: 6.5, width: 12, depth: 10 },
  { x: -2.5, z: 8.5, width: 10, depth: 8 },
  { x: 8.5, z: 13.5, width: 11, depth: 9 },
];

function GroundMist({ lowPower }: { lowPower: boolean }) {
  const group = useRef<Group>(null);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    if (!context) return null;
    const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, "rgba(198,178,255,0.55)");
    gradient.addColorStop(0.55, "rgba(150,120,220,0.2)");
    gradient.addColorStop(1, "rgba(120,90,200,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new CanvasTexture(canvas);
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.035) * 0.22;
    group.current.position.x = Math.sin(clock.elapsedTime * 0.05) * 0.6;
  });

  if (!texture) return null;
  const patches = lowPower ? MIST_PATCHES.slice(0, 3) : MIST_PATCHES;

  return (
    <group ref={group}>
      {patches.map((patch, index) => (
        <mesh key={`mist-${index}`} position={[patch.x, 0.22 + index * 0.01, patch.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[patch.width, patch.depth]} />
          <meshBasicMaterial map={texture} transparent opacity={0.24} depthWrite={false} side={DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

type CandleSpec = {
  x: number;
  y: number;
  z: number;
  seed: number;
  light: boolean;
};

const CANDLE_SPECS: CandleSpec[] = [
  { x: 6.6, y: 2.6, z: -1.0, seed: 0.2, light: true },
  { x: 9.8, y: 2.8, z: -1.0, seed: 1.1, light: false },
  { x: 8.2, y: 3.2, z: -1.3, seed: 2.4, light: false },
  { x: 15.4, y: 2.3, z: -9.2, seed: 0.7, light: false },
  { x: 19.9, y: 2.5, z: -9.2, seed: 3.1, light: false },
  { x: 2.6, y: 2.2, z: 18.4, seed: 1.8, light: false },
  { x: 10.4, y: 2.4, z: 18.4, seed: 2.9, light: false },
];

function FloatingCandle({ spec }: { spec: CandleSpec }) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (group.current) group.current.position.y = spec.y + Math.sin(clock.elapsedTime * 0.9 + spec.seed) * 0.14;
  });

  return (
    <group ref={group} position={[spec.x, spec.y, spec.z]}>
      <mesh>
        <cylinderGeometry args={[0.05, 0.065, 0.34, 6]} />
        <meshStandardMaterial color="#f0dfbe" emissive="#ffb066" emissiveIntensity={0.45} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <coneGeometry args={[0.036, 0.15, 6]} />
        <meshBasicMaterial color="#ffd780" toneMapped={false} />
      </mesh>
      {spec.light ? <pointLight color="#ffb066" intensity={0.9} distance={3.6} decay={2} /> : null}
    </group>
  );
}

const FLAG_COLORS = ["#ff7a1a", "#9a6bff", "#f0c04a", "#ff4d6d", "#6f44b8"];

type BuntingProps = {
  from: [number, number, number];
  to: [number, number, number];
  count: number;
  sag: number;
};

function Bunting({ from, to, count, sag }: BuntingProps) {
  const flags = Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    return {
      x: from[0] + (to[0] - from[0]) * t,
      y: from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * sag,
      z: from[2] + (to[2] - from[2]) * t,
      color: FLAG_COLORS[index % FLAG_COLORS.length],
    };
  });
  const linePoints = Array.from({ length: 17 }, (_, index) => {
    const t = index / 16;
    return [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * sag,
      from[2] + (to[2] - from[2]) * t,
    ] as [number, number, number];
  });

  return (
    <group>
      <Line points={linePoints} color="#2a1b2e" lineWidth={1.2} />
      {flags.map((flag, index) => (
        <mesh key={`flag-${index}`} position={[flag.x, flag.y - 0.16, flag.z]} rotation={[0, 0, -Math.PI / 2]}>
          <circleGeometry args={[0.15, 3]} />
          <meshStandardMaterial color={flag.color} emissive={flag.color} emissiveIntensity={0.18} roughness={0.8} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

type PumpkinPlacement = {
  key: string;
  x: number;
  z: number;
  scale: number;
  rotationY: number;
  color: string;
  glow: boolean;
};

export function HalloweenDecor({ night, lowPower }: HalloweenDecorProps) {
  const { gate, driveway, terrace } = houseSpec.site;
  const segments = lowPower ? 10 : 16;
  const gateInnerZ = gate.z + gate.depth + 0.9;
  const drivewayPumpkins: PumpkinPlacement[] = [2, 8, 14].flatMap((z, index) => [
    { key: `drive-west-${index}`, x: driveway.x + 0.55, z, scale: 0.8, rotationY: Math.PI / 2, color: index % 2 === 0 ? "#d9620f" : "#e5731c", glow: false },
    { key: `drive-east-${index}`, x: driveway.x + driveway.width - 0.55, z, scale: 0.72, rotationY: -Math.PI / 2, color: index % 2 === 0 ? "#f08a2a" : "#d9620f", glow: false },
  ]);

  const pumpkins: PumpkinPlacement[] = [
    { key: "gate-west", x: gate.x + 0.9, z: gateInnerZ, scale: 1.15, rotationY: Math.PI, color: "#e5731c", glow: false },
    { key: "gate-east", x: gate.x + gate.width - 0.9, z: gateInnerZ, scale: 1.05, rotationY: Math.PI, color: "#d9620f", glow: false },
    { key: "entry-west", x: 6.95, z: -0.55, scale: 1.0, rotationY: Math.PI, color: "#f08a2a", glow: false },
    { key: "entry-east", x: 9.6, z: -0.55, scale: 0.92, rotationY: Math.PI, color: "#e5731c", glow: true },
    ...drivewayPumpkins,
    { key: "terrace-west", x: terrace.x + 1.2, z: terrace.z + 1.0, scale: 0.85, rotationY: Math.PI * 0.75, color: "#d9620f", glow: false },
    { key: "terrace-east", x: terrace.x + terrace.width - 1.2, z: terrace.z + 1.0, scale: 0.9, rotationY: Math.PI * 1.25, color: "#f08a2a", glow: false },
  ];

  const tombstones = [
    { x: 1.6, z: -7.5, rotationY: 0.12, scale: 1 },
    { x: 3.6, z: -7.65, rotationY: -0.18, scale: 1.15 },
    { x: 5.4, z: -7.45, rotationY: 0.08, scale: 0.9 },
  ];

  return (
    <group>
      {pumpkins.map((pumpkin) => (
        <JackOLantern
          key={pumpkin.key}
          position={[pumpkin.x, 0, pumpkin.z]}
          rotationY={pumpkin.rotationY}
          scale={pumpkin.scale}
          color={pumpkin.color}
          night={night}
          glow={pumpkin.glow && !lowPower}
          segments={segments}
        />
      ))}
      {tombstones.map((tombstone, index) => (
        <Tombstone key={`tombstone-${index}`} position={[tombstone.x, 0, tombstone.z]} rotationY={tombstone.rotationY} scale={tombstone.scale} />
      ))}
      <StringLights from={[6.9, 2.9, -0.35]} to={[9.6, 2.9, -0.35]} sag={0.3} count={9} night={night} lowPower={lowPower} light />
      <StringLights from={[1.2, 2.7, 18.6]} to={[11.0, 2.7, 18.6]} sag={0.35} count={11} night={night} lowPower={lowPower} />
      <Bunting from={[6.7, 3.45, -0.3]} to={[9.8, 3.45, -0.3]} count={9} sag={0.34} />
      <Bunting from={[1.0, 3.3, 18.7]} to={[11.2, 3.3, 18.7]} count={13} sag={0.42} />
      {(lowPower ? BAT_SPECS.slice(0, 4) : BAT_SPECS).map((spec) => (
        <Bat key={`bat-${spec.id}`} spec={spec} />
      ))}
      <GroundMist lowPower={lowPower} />
      {CANDLE_SPECS.map((candle, index) => (
        <FloatingCandle key={`candle-${index}`} spec={{ ...candle, light: candle.light && night && !lowPower }} />
      ))}
    </group>
  );
}
