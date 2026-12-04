import { useFrame, useThree } from "@react-three/fiber";
import { memo, useCallback, useEffect, useRef } from "react";
import { houseSpec } from "../../architecture/house";
import { WORLD_SCALE } from "../../architecture/dimensions";

type GateControllerProps = {
  active: boolean;
  requestToken: number;
  onNearby: (near: boolean) => void;
  onToggle: () => void;
};

const GATE_RADIUS = 3.6 * WORLD_SCALE;

export const GateController = memo(function GateController({ active, requestToken, onNearby, onToggle }: GateControllerProps) {
  const { camera } = useThree();
  const nearbyRef = useRef(false);
  const activeRef = useRef(active);
  const nearbyCbRef = useRef(onNearby);
  const toggleRef = useRef(onToggle);
  const lastRequest = useRef(requestToken);

  activeRef.current = active;
  nearbyCbRef.current = onNearby;
  toggleRef.current = onToggle;

  const toggle = useCallback(() => {
    if (!activeRef.current || !nearbyRef.current) return;
    toggleRef.current();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "KeyG") {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  useEffect(() => {
    if (requestToken !== lastRequest.current) {
      lastRequest.current = requestToken;
      toggle();
    }
  }, [requestToken, toggle]);

  useFrame(() => {
    if (!activeRef.current) {
      if (nearbyRef.current) {
        nearbyRef.current = false;
        nearbyCbRef.current(false);
      }
      return;
    }
    const { gate, boundaryHeight } = houseSpec.site;
    const x = (gate.x + gate.width / 2) * WORLD_SCALE;
    const y = boundaryHeight * 0.8 * WORLD_SCALE;
    const z = (gate.z + gate.depth / 2) * WORLD_SCALE;
    const distance = Math.hypot(camera.position.x - x, camera.position.y - y, camera.position.z - z);
    const near = distance <= GATE_RADIUS;
    if (near !== nearbyRef.current) {
      nearbyRef.current = near;
      nearbyCbRef.current(near);
    }
  });

  return null;
});
