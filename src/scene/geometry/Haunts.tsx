import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferGeometry, Float32BufferAttribute, Vector3, type Group } from "three";

const WEB_COLOR = "#dbe4e8";
const frameTemp = new Vector3();

function buildWebGeometry(size: number, spokes: number, rings: number) {
  const positions: number[] = [];
  const rim: Array<{ x: number; y: number }> = [];

  for (let index = 0; index < spokes; index += 1) {
    const angle = (index / spokes) * Math.PI * 2;
    const x = Math.cos(angle) * size;
    const y = Math.sin(angle) * size;
    rim.push({ x, y });
    positions.push(0, 0, 0, x, y, 0);
  }

  for (let ring = 1; ring <= rings; ring += 1) {
    const radius = size * (ring / rings);
    for (let index = 0; index < spokes; index += 1) {
      const current = rim[index];
      const next = rim[(index + 1) % spokes];
      const ax = current.x * (radius / size);
      const ay = current.y * (radius / size);
      const bx = next.x * (radius / size);
      const by = next.y * (radius / size);
      const sagX = ((ax + bx) / 2) * 0.9;
      const sagY = ((ay + by) / 2) * 0.9;
      positions.push(ax, ay, 0, sagX, sagY, 0, sagX, sagY, 0, bx, by, 0);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function HangingSpider({ length, seed }: { length: number; seed: number }) {
  const swing = useRef<Group>(null);
  const body = useRef<Group>(null);
  const legs = [-0.9, -0.45, 0.45, 0.9];

  useFrame(({ clock }) => {
    const time = clock.elapsedTime + seed;
    if (swing.current) {
      swing.current.rotation.z = Math.sin(time * 0.9) * 0.16;
      swing.current.rotation.x = Math.sin(time * 0.7 + 1) * 0.1;
    }
    if (body.current) body.current.position.y = -length + Math.sin(time * 1.4) * 0.03;
  });

  return (
    <group ref={swing}>
      <mesh position={[0, -length / 2, 0]}>
        <cylinderGeometry args={[0.0025, 0.0025, length, 3]} />
        <meshBasicMaterial color={WEB_COLOR} transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <group ref={body} position={[0, -length, 0]}>
        <mesh>
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshStandardMaterial color="#0b0b10" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.045, 0.008]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#16161c" roughness={0.6} />
        </mesh>
        <mesh position={[-0.014, -0.02, 0.036]}>
          <sphereGeometry args={[0.007, 6, 6]} />
          <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
        </mesh>
        <mesh position={[0.014, -0.02, 0.036]}>
          <sphereGeometry args={[0.007, 6, 6]} />
          <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
        </mesh>
        {legs.map((angle, index) => (
          <group key={`legs-${index}`}>
            <mesh position={[-0.035, -0.01 + index * 0.018, 0]} rotation={[0, 0, angle]}>
              <cylinderGeometry args={[0.004, 0.004, 0.1, 4]} />
              <meshStandardMaterial color="#0b0b10" roughness={0.6} />
            </mesh>
            <mesh position={[0.035, -0.01 + index * 0.018, 0]} rotation={[0, 0, Math.PI - angle]}>
              <cylinderGeometry args={[0.004, 0.004, 0.1, 4]} />
              <meshStandardMaterial color="#0b0b10" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

type WebSpec = {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size: number;
  spider?: number;
};

const webs: WebSpec[] = [
  { id: "gate-right", position: [22.34, 1.52, -10.04], rotation: [0, 0, -0.4], size: 0.62, spider: 0.32 },
  { id: "gate-left", position: [13.26, 1.52, -10.04], rotation: [0, 0, 0.4], size: 0.58 },
  { id: "porch", position: [6.65, 3.1, 0.2], rotation: [0, 0, -0.35], size: 0.72, spider: 0.4 },
  { id: "living-ceiling", position: [11.75, 3.15, 0.25], rotation: [0, 0, 0.45], size: 0.82, spider: 0.36 },
  { id: "kitchen", position: [11.75, 3.15, 12.55], rotation: [0, 0, -0.45], size: 0.68 },
  { id: "first-bedroom", position: [0.3, 6.85, 0.3], rotation: [0, 0, 0.5], size: 0.8 },
  { id: "second-master", position: [11.7, 10.45, 10.6], rotation: [0, 0, -0.5], size: 0.72 },
  { id: "balcony", position: [12.95, 4.9, 0.85], rotation: [0, -Math.PI / 2, 0.35], size: 0.58 },
];

function SpiderWeb({ spec }: { spec: WebSpec }) {
  const geometry = useMemo(() => buildWebGeometry(spec.size, 10, 6), [spec.size]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group position={spec.position} rotation={spec.rotation}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={WEB_COLOR} transparent opacity={0.24} depthWrite={false} />
      </lineSegments>
      {spec.spider !== undefined ? <HangingSpider length={spec.spider} seed={spec.size * 7.1} /> : null}
    </group>
  );
}

export function SpiderWebs({ lowPower }: { lowPower: boolean }) {
  return (
    <group>
      {webs.map((spec) => <SpiderWeb key={spec.id} spec={{ ...spec, spider: lowPower ? undefined : spec.spider }} />)}
    </group>
  );
}

type PortraitSpec = {
  id: string;
  position: [number, number, number];
  rotationY: number;
  seed: number;
};

const portraits: PortraitSpec[] = [
  { id: "ground-entry", position: [11.64, 2.73, 0.14], rotationY: 0, seed: 0.3 },
  { id: "ground-garage", position: [3.43, 2.53, 1.7], rotationY: Math.PI / 2, seed: 1.7 },
  { id: "ground-kitchen", position: [6.05, 2.63, 16.88], rotationY: Math.PI, seed: 3.1 },
  { id: "first-front", position: [11.05, 6.28, 0.14], rotationY: 0, seed: 4.4 },
  { id: "second-master", position: [8.8, 9.88, 10.39], rotationY: 0, seed: 5.6 },
  { id: "second-bath", position: [6.89, 9.68, 6.4], rotationY: Math.PI / 2, seed: 7.2 },
];

function HauntedPortrait({ spec }: { spec: PortraitSpec }) {
  const swing = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const anchor = useRef<Group>(null);
  const pupils = useRef<Group>(null);
  const figure = useRef<Group>(null);

  useFrame(({ camera, clock }, delta) => {
    const time = clock.elapsedTime + spec.seed;
    if (swing.current) {
      swing.current.rotation.z = Math.sin(time * 0.8) * 0.03 + Math.sin(time * 3.6) * 0.005;
      swing.current.rotation.x = Math.sin(time * 0.55 + 1) * 0.012;
    }
    if (tilt.current) {
      const slipping = Math.sin(time * 0.19) > 0.95 ? 1 : 0;
      tilt.current.rotation.z += (slipping * 0.1 - tilt.current.rotation.z) * Math.min(1, delta * 2.2);
    }
    if (figure.current) {
      figure.current.position.x = Math.sin(time * 0.42) * 0.012;
      figure.current.position.y = Math.sin(time * 0.67 + 1) * 0.008;
    }
    if (anchor.current && pupils.current) {
      anchor.current.getWorldPosition(frameTemp);
      const dx = camera.position.x - frameTemp.x;
      const dz = camera.position.z - frameTemp.z;
      const forwardX = Math.sin(spec.rotationY);
      const forwardZ = Math.cos(spec.rotationY);
      const rightX = Math.cos(spec.rotationY);
      const rightZ = -Math.sin(spec.rotationY);
      const lateral = dx * rightX + dz * rightZ;
      const depth = dx * forwardX + dz * forwardZ;
      const facing = depth > 0 ? 1 : 0.2;
      const targetX = Math.max(-0.045, Math.min(0.045, lateral * 0.06 * facing));
      const targetY = Math.max(-0.03, Math.min(0.03, (camera.position.y - frameTemp.y) * 0.035 * facing));
      pupils.current.position.x += (targetX - pupils.current.position.x) * Math.min(1, delta * 6);
      pupils.current.position.y += (targetY - pupils.current.position.y) * Math.min(1, delta * 6);
      pupils.current.visible = Math.sin(time * 1.7 + spec.seed) > -0.97;
    }
  });

  return (
    <group position={spec.position} rotation={[0, spec.rotationY, 0]} ref={anchor}>
      <group ref={swing}>
        <group ref={tilt} position={[0, -0.46, 0]}>
          <mesh>
            <boxGeometry args={[0.66, 0.92, 0.055]} />
            <meshStandardMaterial color="#3a2516" roughness={0.62} metalness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.031]}>
            <boxGeometry args={[0.54, 0.8, 0.012]} />
            <meshStandardMaterial color="#17151b" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.28, 0.039]}>
            <circleGeometry args={[0.075, 16]} />
            <meshBasicMaterial color="#7d6f8e" transparent opacity={0.35} />
          </mesh>
          <group ref={figure} position={[0, 0, 0.04]}>
            <mesh position={[0, 0.1, 0]} scale={[0.8, 1.15, 0.3]}>
              <sphereGeometry args={[0.115, 16, 16]} />
              <meshStandardMaterial color="#c8bda9" emissive="#5a2a10" emissiveIntensity={0.18} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.16, 0]} scale={[1.9, 1, 0.35]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial color="#b0a58f" emissive="#4a220c" emissiveIntensity={0.14} roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.02, 0.055]}>
              <boxGeometry args={[0.08, 0.012, 0.01]} />
              <meshBasicMaterial color="#2a1a12" />
            </mesh>
            <mesh position={[-0.046, 0.115, 0.05]} scale={[1, 1, 0.4]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshBasicMaterial color="#120c0a" />
            </mesh>
            <mesh position={[0.046, 0.115, 0.05]} scale={[1, 1, 0.4]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshBasicMaterial color="#120c0a" />
            </mesh>
            <group ref={pupils}>
              <mesh position={[-0.046, 0.115, 0.072]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
              </mesh>
              <mesh position={[0.046, 0.115, 0.072]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
              </mesh>
            </group>
          </group>
          <mesh position={[0, -0.39, 0.042]}>
            <boxGeometry args={[0.2, 0.045, 0.012]} />
            <meshStandardMaterial color="#55402a" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function HauntedPortraits() {
  return (
    <group>
      {portraits.map((spec) => <HauntedPortrait key={spec.id} spec={spec} />)}
    </group>
  );
}

export function Haunts({ lowPower }: { lowPower: boolean }) {
  return (
    <group>
      <SpiderWebs lowPower={lowPower} />
      <HauntedPortraits />
    </group>
  );
}
