import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import type { PerspectiveCamera } from "three";
import { houseSpec } from "../architecture/house";
import { WORLD_SCALE } from "../architecture/dimensions";

import { resolvePlayerMovement, walkableFloorHeight } from "./collisions";

export type MobileInput = {
  forward: number;
  strafe: number;
  lookX: number;
  lookY: number;
  sprint: boolean;
};

export type MobileInputRef = MutableRefObject<MobileInput>;

export type PlayerPose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
};

type PlayerControllerProps = {
  mobileInput: MobileInputRef;
  onPointerLockStateChange: (locked: boolean) => void;
  onLocationChange: (location: string) => void;
  onPlayerPoseChange: (pose: PlayerPose) => void;
  compactControls: boolean;
  resetToken: number;
  resumeToken: number;
  resumePose: PlayerPose | null;
};

const keyBindings: Record<string, "forward" | "backward" | "left" | "right"> = {
  KeyW: "forward",
  ArrowUp: "forward",
  KeyS: "backward",
  ArrowDown: "backward",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

const spawn = houseSpec.navigation.spawn;
const SCALED_SPAWN = { x: spawn.x * WORLD_SCALE, y: spawn.y * WORLD_SCALE, z: spawn.z * WORLD_SCALE };

function describeLocation({ x, y, z }: { x: number; y: number; z: number }) {
  const s = WORLD_SCALE;
  if (y >= 6.5 * s) return z > 10 * s ? "Upper floor · rear rooms" : "Upper floor · master suite";
  if (y >= 3.2 * s) {
    if (x > 11.8 * s && z < 5 * s) return "First floor · side balcony";
    if (z > 16.8 * s) return "First floor · rear balcony";
    if (x < 5.8 * s && z < 9.7 * s) return "Stair core";
    return "First floor";
  }
  if (z < 0) return "Front court";
  if (z > 18 * s) return "Pool terrace";
  if (x < 5.5 * s && z > 2.5 * s && z < 9.5 * s) return "Stair core";
  return "Ground floor";
}

export function PlayerController({ mobileInput, onPointerLockStateChange, onLocationChange, onPlayerPoseChange, compactControls, resetToken, resumeToken, resumePose }: PlayerControllerProps) {
  const { camera, gl } = useThree();
  const pressed = useRef(new Set<string>());
  const position = useRef({ ...SCALED_SPAWN });
  const verticalVelocity = useRef(0);
  const yaw = useRef(Math.PI);
  const pitch = useRef(0);
  const pointerLocked = useRef(false);
  const lastLocation = useRef("");
  const bobPhase = useRef(0);
  const poseTimer = useRef(0);
  const poseCallback = useRef(onPlayerPoseChange);

  poseCallback.current = onPlayerPoseChange;

  const publishLocation = useCallback(() => {
    const nextLocation = describeLocation(position.current);
    if (nextLocation === lastLocation.current) return;
    lastLocation.current = nextLocation;
    onLocationChange(nextLocation);
  }, [onLocationChange]);

  const publishPose = useCallback(() => {
    poseCallback.current({ ...position.current, yaw: yaw.current });
  }, []);

  useEffect(() => {
    const element = gl.domElement;
    (camera as PerspectiveCamera).fov = compactControls ? 76 : 72;
    camera.updateProjectionMatrix();
    camera.position.set(position.current.x, position.current.y + houseSpec.navigation.playerHeight, position.current.z);
    camera.rotation.set(pitch.current, yaw.current, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (keyBindings[event.code]) event.preventDefault();
      pressed.current.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressed.current.delete(event.code);
    const clearInput = () => {
      pressed.current.clear();
      mobileInput.current = { forward: 0, strafe: 0, lookX: 0, lookY: 0, sprint: false };
    };
    const onMouseMove = (event: MouseEvent) => {
      if (!pointerLocked.current) return;
      yaw.current -= event.movementX * 0.0022;
      pitch.current = Math.max(-1.45, Math.min(1.45, pitch.current - event.movementY * 0.0022));
    };
    const handlePointerLockChange = () => {
      pointerLocked.current = document.pointerLockElement === element;
      onPointerLockStateChange(pointerLocked.current);
    };
    const requestPointerLock = () => {
      if (!compactControls && !pointerLocked.current) element.requestPointerLock();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInput);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", handlePointerLockChange);
    element.addEventListener("click", requestPointerLock);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      element.removeEventListener("click", requestPointerLock);
      if (document.pointerLockElement === element) document.exitPointerLock();
    };
  }, [camera, compactControls, gl, onPointerLockStateChange]);

  useEffect(() => {
    const useResume = resumeToken > 0 && resumePose !== null;
    position.current = useResume
      ? { x: resumePose!.x, y: resumePose!.y, z: resumePose!.z }
      : { ...SCALED_SPAWN };
    verticalVelocity.current = 0;
    yaw.current = useResume ? resumePose!.yaw : Math.PI;
    pitch.current = 0;
    bobPhase.current = 0;
    mobileInput.current = { forward: 0, strafe: 0, lookX: 0, lookY: 0, sprint: false };
    camera.position.set(position.current.x, position.current.y + houseSpec.navigation.playerHeight, position.current.z);
    camera.rotation.set(pitch.current, yaw.current, 0);
    lastLocation.current = "";
    publishLocation();
    publishPose();
  }, [camera, mobileInput, publishLocation, publishPose, resetToken, resumeToken, resumePose]);

  useFrame((state, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const input = mobileInput.current;
    yaw.current -= input.lookX;
    pitch.current = Math.max(-1.45, Math.min(1.45, pitch.current - input.lookY));
    input.lookX = 0;
    input.lookY = 0;

    const forward = (pressed.current.has("KeyW") || pressed.current.has("ArrowUp") ? 1 : 0)
      - (pressed.current.has("KeyS") || pressed.current.has("ArrowDown") ? 1 : 0)
      + input.forward;
    const strafe = (pressed.current.has("KeyD") || pressed.current.has("ArrowRight") ? 1 : 0)
      - (pressed.current.has("KeyA") || pressed.current.has("ArrowLeft") ? 1 : 0)
      + input.strafe;
    const inputLength = Math.hypot(forward, strafe);
    const normalizedForward = inputLength > 1 ? forward / inputLength : forward;
    const normalizedStrafe = inputLength > 1 ? strafe / inputLength : strafe;
    const forwardX = -Math.sin(yaw.current);
    const forwardZ = -Math.cos(yaw.current);
    const rightX = Math.cos(yaw.current);
    const rightZ = -Math.sin(yaw.current);
    const sprinting = pressed.current.has("ShiftLeft") || pressed.current.has("ShiftRight") || input.sprint;
    const travel = houseSpec.navigation.moveSpeed * (sprinting ? 1.5 : 1) * (compactControls ? 0.9 : 1) * delta;
    const requested = {
      x: position.current.x + (forwardX * normalizedForward + rightX * normalizedStrafe) * travel,
      z: position.current.z + (forwardZ * normalizedForward + rightZ * normalizedStrafe) * travel,
    };
    const previous = { ...position.current };
    const horizontal = resolvePlayerMovement(requested, position.current.y);
    const supportHeight = walkableFloorHeight(horizontal, position.current.y);

    verticalVelocity.current -= houseSpec.navigation.gravity * delta;
    let nextFeetY = position.current.y + verticalVelocity.current * delta;
    if (
      supportHeight !== Number.NEGATIVE_INFINITY
      && supportHeight >= position.current.y - houseSpec.navigation.maximumStepHeight
    ) {
      nextFeetY = supportHeight;
      verticalVelocity.current = 0;
    }
    if (nextFeetY < -8) {
      position.current = { ...SCALED_SPAWN };
      verticalVelocity.current = 0;
      yaw.current = Math.PI;
      pitch.current = 0;
    } else {
      position.current = { x: horizontal.x, y: nextFeetY, z: horizontal.z };
    }

    const moved = Math.hypot(position.current.x - previous.x, position.current.z - previous.z);
    const walking = moved > 0.0006;
    if (walking) bobPhase.current += moved * 9.5;
    const idleSway = Math.sin(state.clock.elapsedTime * 1.3) * 0.012;
    const bob = walking ? Math.sin(bobPhase.current) * 0.055 : idleSway;
    const roll = walking ? Math.sin(bobPhase.current * 0.5) * 0.014 : 0;

    camera.position.set(position.current.x, position.current.y + houseSpec.navigation.playerHeight + bob, position.current.z);
    camera.rotation.set(pitch.current, yaw.current, roll);
    publishLocation();
    poseTimer.current += delta;
    if (poseTimer.current >= 0.25) {
      poseTimer.current = 0;
      publishPose();
    }
  });

  return null;
}
