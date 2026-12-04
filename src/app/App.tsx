import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { houseSpec } from "../architecture/house";
import { WORLD_SCALE } from "../architecture/dimensions";
import { playCandyChime, playGateCreak, playVictorySpook, playWhisper, setHeartbeatIntensity, startHorrorAmbience, stopHorrorAmbience } from "../audio/horror";
import { validateHouseSpec } from "../architecture/validate";
import { MobileControls } from "../components/MobileControls";
import { SceneErrorBoundary } from "../components/SceneErrorBoundary";
import { formatDuration, Landing, WalkthroughHud } from "../components/WalkthroughHud";
import { PlayerController, type MobileInput, type PlayerPose } from "../navigation/PlayerController";
import { setGateClosed } from "../navigation/collisions";
import { validateWalkthroughRoute } from "../navigation/validateRoute";
import { HouseScene, type LevelFilter, type Presentation } from "../scene/HouseScene";
import { Collectibles } from "../scene/geometry/Collectibles";
import { GateController } from "../scene/geometry/GateController";
import { Talkables } from "../scene/geometry/Talkables";

type CameraView = "perspective" | "front" | "rear" | "left" | "right" | "top";

const cameraPositions: Record<CameraView, [number, number, number]> = {
  perspective: [28, 20, 31],
  front: [6, 10, -31],
  rear: [6, 10, 38],
  left: [-29, 10, 9],
  right: [35, 10, 9],
  top: [6, 43, 9],
};

function scalePoint([x, y, z]: [number, number, number]): [number, number, number] {
  return [x * WORLD_SCALE, y * WORLD_SCALE, z * WORLD_SCALE];
}

type Palette = {
  background: string;
  fogNear: number;
  fogFar: number;
  sky: string;
  ground: string;
  hemisphere: number;
  ambient: number;
  ambientColor: string;
  sun: number;
  sunColor: string;
  sunPosition: [number, number, number];
  exposure: number;
};

const palettes: Record<Presentation, Palette> = {
  day: { background: "#d8e4e5", fogNear: 42, fogFar: 98, sky: "#f4f0e8", ground: "#5d705b", hemisphere: 2.05, ambient: 0.38, ambientColor: "#fff7eb", sun: 3.1, sunColor: "#fff0d8", sunPosition: [18, 26, -12], exposure: 1.05 },
  dusk: { background: "#101a25", fogNear: 24, fogFar: 76, sky: "#263d52", ground: "#152019", hemisphere: 0.55, ambient: 0.16, ambientColor: "#697e9a", sun: 0.72, sunColor: "#a9c4e4", sunPosition: [-18, 25, -12], exposure: 0.88 },
  halloween: { background: "#0a0610", fogNear: 16, fogFar: 74, sky: "#3b2a63", ground: "#140b1c", hemisphere: 0.5, ambient: 0.09, ambientColor: "#7b4bd6", sun: 0.5, sunColor: "#b7c6ff", sunPosition: [-20, 30, -16], exposure: 1.0 },
};

function CameraInspector({ view }: { view: CameraView }) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const appliedView = useRef<CameraView | null>(null);
  const target = scalePoint([6, 5, 9]);

  useFrame(() => {
    if (!controls.current || appliedView.current === view) return;
    camera.position.set(...scalePoint(cameraPositions[view]));
    camera.lookAt(...target);
    controls.current.target.set(...target);
    controls.current.update();
    appliedView.current = view;
  });

  return <OrbitControls ref={controls} makeDefault maxPolarAngle={Math.PI / 2.02} minDistance={6} maxDistance={75} />;
}

const talkPitch: Record<string, number> = {
  sofa: 0.82,
  armchair: 0.9,
  "dining-chair": 1.14,
  "kitchen-island": 0.86,
  door: 0.62,
  bed: 0.72,
  wardrobe: 0.78,
  vanity: 1.24,
  "balcony-lounge": 1.02,
};

const levelChoices: Array<{ id: LevelFilter; label: string }> = [
  { id: "all", label: "All" },
  ...houseSpec.levels.map((level) => ({ id: level.id, label: level.label })),
];

const viewChoices: Array<{ id: CameraView; label: string }> = [
  { id: "perspective", label: "Orbit" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "top", label: "Top" },
];

function initialCameraView(): CameraView {
  const requestedView = new URLSearchParams(window.location.search).get("view");
  return viewChoices.find((choice) => choice.id === requestedView)?.id ?? "perspective";
}

function useCompactRenderer() {
  const query = "(pointer: coarse), (max-width: 760px)";
  const [compact, setCompact] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return compact;
}

function WebglFallback({ onUnavailable }: { onUnavailable: () => void }) {
  useEffect(() => onUnavailable(), [onUnavailable]);
  return <div className="webgl-fallback" role="alert">This walkthrough needs a browser with WebGL enabled.</div>;
}

export function App() {
  const [activeLevel, setActiveLevel] = useState<LevelFilter>("all");
  const [debug, setDebug] = useState(false);
  const [view, setView] = useState<CameraView>(initialCameraView);
  const [mode, setMode] = useState<"walkthrough" | "inspect">("walkthrough");
  const [pointerLocked, setPointerLocked] = useState(false);
  const presentation: Presentation = "halloween";
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneUnavailable, setSceneUnavailable] = useState(false);
  const [started, setStarted] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [resumeToken, setResumeToken] = useState(0);
  const [resumePose, setResumePose] = useState<PlayerPose | null>(null);
  const [location, setLocation] = useState("Front gate");
  const [playerPose, setPlayerPose] = useState<PlayerPose>(() => ({
    x: houseSpec.navigation.spawn.x * WORLD_SCALE,
    y: houseSpec.navigation.spawn.y * WORLD_SCALE,
    z: houseSpec.navigation.spawn.z * WORLD_SCALE,
    yaw: Math.PI,
  }));
  const [collected, setCollected] = useState<string[]>([]);
  const [clue, setClue] = useState("Find the 3 hidden candies — talk to the furniture for clues.");
  const [nearby, setNearby] = useState(false);
  const [talkNearby, setTalkNearby] = useState<string | null>(null);
  const [talkRequest, setTalkRequest] = useState(0);
  const [dialogue, setDialogue] = useState<{ speaker: string; line: string } | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [gateNearby, setGateNearby] = useState(false);
  const [gateRequest, setGateRequest] = useState(0);
  const [collectRequest, setCollectRequest] = useState(0);
  const [won, setWon] = useState(false);
  const [finishTime, setFinishTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startTimeRef = useRef(0);
  const previousCollected = useRef(0);
  const previousGate = useRef(false);
  const talkLineRef = useRef<Record<string, number>>({});
  const dialogueTimer = useRef<number | null>(null);
  const totalCandies = houseSpec.collectibles.length;
  const compactRenderer = useCompactRenderer();
  const mobileInput = useRef<MobileInput>({ forward: 0, strafe: 0, lookX: 0, lookY: 0, sprint: false });
  const checks = useMemo(() => validateHouseSpec(houseSpec), []);
  const allChecksPass = checks.every((check) => check.passed);
  const routeCheck = useMemo(() => validateWalkthroughRoute(), []);
  const onPointerLockChange = useCallback((locked: boolean) => setPointerLocked(locked), []);
  const onLocationChange = useCallback((nextLocation: string) => setLocation(nextLocation), []);
  const onPlayerPoseChange = useCallback((pose: PlayerPose) => setPlayerPose(pose), []);
  const markSceneUnavailable = useCallback(() => setSceneUnavailable(true), []);
  const startGame = useCallback(() => {
    startTimeRef.current = Date.now();
    setElapsed(0);
    startHorrorAmbience();
    setStarted(true);
  }, []);
  const collectCandy = useCallback((id: string) => {
    if (collected.includes(id)) return;
    const next = [...collected, id];
    setCollected(next);
    if (next.length === totalCandies) {
      setWon(true);
      setFinishTime(startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : 0);
    }
  }, [collected, totalCandies]);
  const handleClue = useCallback((nextClue: string) => setClue(nextClue), []);
  const handleNearby = useCallback((id: string | null) => setNearby(id !== null), []);
  const handleTalkNearby = useCallback((id: string | null) => setTalkNearby(id), []);
  const talkTo = useCallback((id: string) => {
    const talkable = houseSpec.talkables.find((item) => item.id === id);
    if (!talkable) return;
    const index = (talkLineRef.current[id] ?? 0) % talkable.lines.length;
    talkLineRef.current[id] = index + 1;
    setDialogue({ speaker: talkable.label, line: talkable.lines[index] });
    playWhisper(talkPitch[talkable.kind] ?? 1);
    if (dialogueTimer.current !== null) window.clearTimeout(dialogueTimer.current);
    dialogueTimer.current = window.setTimeout(() => {
      setDialogue(null);
      dialogueTimer.current = null;
    }, 7500);
  }, []);
  const dismissDialogue = useCallback(() => {
    if (dialogueTimer.current !== null) window.clearTimeout(dialogueTimer.current);
    dialogueTimer.current = null;
    setDialogue(null);
  }, []);
  const requestTalk = useCallback(() => setTalkRequest((current) => current + 1), []);
  const handleGateNearby = useCallback((near: boolean) => setGateNearby(near), []);
  const toggleGate = useCallback(() => setGateOpen((current) => !current), []);
  const requestGate = useCallback(() => setGateRequest((current) => current + 1), []);
  const requestCollect = useCallback(() => setCollectRequest((current) => current + 1), []);
  const handleInspect = useCallback(() => {
    setResumePose(playerPose);
    setResumeToken((current) => current + 1);
    setMode("inspect");
  }, [playerPose]);
  const resetGame = useCallback(() => {
    setResetToken((current) => current + 1);
    setResumeToken(0);
    setResumePose(null);
    setCollected([]);
    setClue("Find the 3 hidden candies — talk to the furniture for clues.");
    setNearby(false);
    setTalkNearby(null);
    setDialogue(null);
    setGateOpen(false);
    setGateNearby(false);
    setPlayerPose({
      x: houseSpec.navigation.spawn.x * WORLD_SCALE,
      y: houseSpec.navigation.spawn.y * WORLD_SCALE,
      z: houseSpec.navigation.spawn.z * WORLD_SCALE,
      yaw: Math.PI,
    });
    talkLineRef.current = {};
    if (dialogueTimer.current !== null) window.clearTimeout(dialogueTimer.current);
    dialogueTimer.current = null;
    previousGate.current = false;
    setWon(false);
    setFinishTime(0);
    setElapsed(0);
    startTimeRef.current = Date.now();
    startHorrorAmbience();
  }, []);
  useEffect(() => {
    setGateClosed(!gateOpen);
    if (previousGate.current !== gateOpen) playGateCreak(gateOpen);
    previousGate.current = gateOpen;
  }, [gateOpen]);
  useEffect(() => {
    if (!won) return;
    stopHorrorAmbience();
    if (document.pointerLockElement) document.exitPointerLock();
  }, [won]);
  useEffect(() => {
    if (!started || won) return;
    const update = () => setElapsed(startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : 0);
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [started, won]);
  useEffect(() => {
    if (collected.length > previousCollected.current) playCandyChime();
    previousCollected.current = collected.length;
    setHeartbeatIntensity(collected.length / totalCandies);
  }, [collected.length, totalCandies]);
  useEffect(() => {
    if (won) playVictorySpook();
  }, [won]);
  useEffect(() => () => {
    stopHorrorAmbience();
    if (dialogueTimer.current !== null) window.clearTimeout(dialogueTimer.current);
  }, []);
  const palette = palettes[presentation];
  const isHalloween = presentation === "halloween";
  const talkTarget = talkNearby ? houseSpec.talkables.find((item) => item.id === talkNearby)?.label ?? null : null;
  const gatePrompt = gateNearby ? (gateOpen ? "Close the gate" : "Open the gate") : null;
  const victoryRank = finishTime <= 0 ? "Survivor" : finishTime <= 120 ? "Night stalker" : finishTime <= 240 ? "Brave soul" : "Late visitor";

  return (
    <SceneErrorBoundary>
      <main className={`app-shell${started ? " is-playing" : ""}`}>
        <Canvas
          shadows={compactRenderer ? false : "basic"}
          dpr={compactRenderer ? 1 : [1, 1.25]}
          camera={{ position: scalePoint(cameraPositions.perspective), fov: 38 }}
          gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: palette.exposure }}
          onCreated={() => setSceneReady(true)}
          fallback={<WebglFallback onUnavailable={markSceneUnavailable} />}
        >
          <color attach="background" args={[palette.background]} />
          <fog attach="fog" args={[palette.background, palette.fogNear, palette.fogFar]} />
          <hemisphereLight args={[palette.sky, palette.ground, palette.hemisphere]} />
          <ambientLight intensity={palette.ambient} color={palette.ambientColor} />
          <directionalLight position={palette.sunPosition} color={palette.sunColor} intensity={palette.sun} castShadow={!compactRenderer} shadow-mapSize={1024} shadow-bias={-0.00025} shadow-normalBias={0.028} shadow-camera-left={-44} shadow-camera-right={44} shadow-camera-top={44} shadow-camera-bottom={-44} />
          {isHalloween && !compactRenderer ? (
            <pointLight position={scalePoint([8, 3.2, -1.2])} color="#ff7a1a" intensity={7} distance={13 * WORLD_SCALE} decay={2} />
          ) : null}
          <HouseScene activeLevel={mode === "walkthrough" ? "all" : activeLevel} debug={debug} presentation={presentation} lowPower={compactRenderer} gateOpen={gateOpen} />
          {started && mode === "walkthrough" ? (
            <Collectibles collected={collected} active={!won} requestToken={collectRequest} onCollect={collectCandy} onClueChange={handleClue} onNearbyChange={handleNearby} />
          ) : null}
          {started && mode === "walkthrough" ? (
            <Talkables active={!won} requestToken={talkRequest} onNearby={handleTalkNearby} onTalk={talkTo} />
          ) : null}
          {started && mode === "walkthrough" ? (
            <GateController active={!won} requestToken={gateRequest} onNearby={handleGateNearby} onToggle={toggleGate} />
          ) : null}
          {mode === "walkthrough" && started
            ? <PlayerController mobileInput={mobileInput} onPointerLockStateChange={onPointerLockChange} onLocationChange={onLocationChange} onPlayerPoseChange={onPlayerPoseChange} compactControls={compactRenderer} resetToken={resetToken} resumeToken={resumeToken} resumePose={resumePose} />
            : <CameraInspector view={view} />}
          {debug && mode === "inspect" ? <gridHelper args={[80, 80, "#7a8b7b", "#b5c4b6"]} position={scalePoint([6, 0.01, 9])} /> : null}
        </Canvas>

        <div className="screen-fx" aria-hidden="true" />

        {!started ? <Landing sceneReady={sceneReady} sceneUnavailable={sceneUnavailable} onStart={startGame} /> : null}

        {started && mode === "walkthrough" ? (
          <WalkthroughHud
            compact={compactRenderer}
            location={location}
            pointerLocked={pointerLocked}
            collected={collected.length}
            collectedIds={collected}
            playerPose={playerPose}
            total={totalCandies}
            clue={clue}
            nearby={nearby}
            talkTarget={talkTarget}
            onTalk={requestTalk}
            onTake={requestCollect}
            gatePrompt={gatePrompt}
            onGate={requestGate}
            onInspect={handleInspect}
            onReset={resetGame}
            elapsed={elapsed}
          />
        ) : started && mode === "inspect" ? (
          <aside className="inspector" aria-label="Architectural inspector">
            <p className="eyebrow">THE HAUNT · STRUCTURE</p>
            <h1>House of shadows inspector</h1>
            <p className="inspector-copy">Orbit the shell by moonlight to check plans and elevations. Return to the walkthrough to test the first-person path.</p>
            <section>
              <h2>Visible level</h2>
              <div className="button-grid">
                {levelChoices.map((choice) => (
                  <button key={choice.id} className={activeLevel === choice.id ? "is-active" : ""} onClick={() => setActiveLevel(choice.id)}>
                    {choice.label}
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h2>Inspection view</h2>
              <div className="button-grid">
                {viewChoices.map((choice) => (
                  <button key={choice.id} className={view === choice.id ? "is-active" : ""} onClick={() => setView(choice.id)}>
                    {choice.label}
                  </button>
                ))}
              </div>
            </section>
            <label className="debug-toggle">
              <input type="checkbox" checked={debug} onChange={(event) => setDebug(event.target.checked)} />
              Structural edges, room labels and wall centerlines
            </label>
            <p className={`validation-status ${allChecksPass ? "is-valid" : "has-errors"}`}>
              {allChecksPass ? `${checks.length}/${checks.length} structural checks pass` : "Structural check needs review"}
            </p>
            {debug ? (
              <ul className="validation-list">
                {checks.map((check) => <li key={check.id}>{check.passed ? "✓" : "!"} {check.label}</li>)}
                <li>{routeCheck.passed ? "✓" : "!"} {routeCheck.passed ? `Walkthrough route reaches ${routeCheck.reached.at(-1)}` : routeCheck.failure}</li>
              </ul>
            ) : null}
            <button className="walkthrough-button" onClick={() => setMode("walkthrough")}>Return to walkthrough</button>
            <p className="legend"><span className="legend-wall" /> wall shell <span className="legend-glass" /> major glazing <span className="legend-stair" /> stair runs</p>
          </aside>
        ) : null}
        {dialogue ? (
          <div className="dialogue-toast" role="status">
            <span className="dialogue-speaker">{dialogue.speaker}</span>
            <p>“{dialogue.line}”</p>
            <button onClick={dismissDialogue}>Dismiss</button>
          </div>
        ) : null}
        {won ? (
          <div className="victory-overlay" role="dialog" aria-label="Haunt complete">
            <div className="victory-card">
              <p className="hud-kicker">Haunt complete</p>
              <h1>Dawn breaks over the residence.</h1>
              <p className="victory-copy">All three cursed candies are gathered. The whispering stops, the gate swings wide, and the house lets you go — for now.</p>
              <div className="victory-stats">
                <div><span>Candy</span><strong>{totalCandies} / {totalCandies}</strong></div>
                <div><span>Time</span><strong>{formatDuration(finishTime)}</strong></div>
                <div><span>Rank</span><strong>{victoryRank}</strong></div>
              </div>
              <button className="start-button" onClick={resetGame}>
                <span className="start-label">Haunt again</span>
                <span className="start-hint">Reset the candy · the house remembers nothing</span>
              </button>
            </div>
          </div>
        ) : null}
        {started && mode === "walkthrough" && !won ? <MobileControls input={mobileInput} /> : null}
      </main>
    </SceneErrorBoundary>
  );
}
