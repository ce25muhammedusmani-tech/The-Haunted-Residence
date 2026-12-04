import { houseSpec } from "../architecture/house";
import { WORLD_SCALE } from "../architecture/dimensions";
import type { PlayerPose } from "../navigation/PlayerController";

type LandingProps = {
  sceneUnavailable: boolean;
  sceneReady: boolean;
  onStart: () => void;
};

type WalkthroughHudProps = {
  compact: boolean;
  location: string;
  pointerLocked: boolean;
  collected: number;
  collectedIds: string[];
  playerPose: PlayerPose;
  total: number;
  clue: string;
  nearby: boolean;
  talkTarget: string | null;
  onTalk: () => void;
  onTake: () => void;
  gatePrompt: string | null;
  onGate: () => void;
  onInspect: () => void;
  onReset: () => void;
  elapsed: number;
};

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function Landing({ sceneUnavailable, sceneReady, onStart }: LandingProps) {
  return (
    <section className="landing-overlay" aria-label="Walkthrough introduction">
      <div className="landing-atmosphere" aria-hidden="true">
        <span className="landing-moon" />
        <span className="landing-fog fog-a" />
        <span className="landing-fog fog-b" />
        <span className="landing-bat bat-a" />
        <span className="landing-bat bat-b" />
        <span className="landing-bat bat-c" />
        <span className="landing-bat bat-d" />
        <span className="landing-ghost-orb" />
      </div>
      <div className="landing-content">
        <p className="landing-studio">The Haunted Residence</p>
        <h1 className="game-title">
          <span>The</span>
          Haunted Residence
        </h1>
        <p className="landing-tagline">
          Three cursed candies are hidden in the house. The furniture remembers where they sleep — and it will whisper if you listen.
        </p>
        <ol className="landing-brief" aria-label="How to play">
          <li>
            <span className="brief-index">01</span>
            <p>Recover all three glowing candies without losing your nerve.</p>
          </li>
          <li>
            <span className="brief-index">02</span>
            <p>Press <kbd>F</kbd> when an object offers to speak. Every voice knows a secret.</p>
          </li>
          <li>
            <span className="brief-index">03</span>
            <p>Open the gate with <kbd>G</kbd> and slip through the mist to begin.</p>
          </li>
        </ol>
        <button className="start-button" onClick={onStart} disabled={!sceneReady}>
          <span className="start-label">{sceneReady ? "Enter the haunt" : sceneUnavailable ? "WebGL unavailable" : "Raising the haunt..."}</span>
          <span className="start-hint">{sceneReady ? "Click to begin — headphones recommended" : "Preparing the residence"}</span>
        </button>
        <div className="landing-controls" aria-label="Controls">
          <span><kbd>WASD</kbd> move</span>
          <span><kbd>Shift</kbd> sprint</span>
          <span><kbd>Mouse</kbd> look</span>
          <span><kbd>E</kbd> take</span>
          <span><kbd>F</kbd> talk</span>
          <span><kbd>G</kbd> gate</span>
        </div>
        <p className="landing-note">
          {sceneUnavailable
            ? "Use a current browser with WebGL enabled, then reload this page."
            : "Desktop: click to lock the mouse. Mobile: use the on-screen MOVE and LOOK pads. Escape releases the cursor."}
        </p>
      </div>
      <p className="landing-credit">A first-person Halloween haunt — The Haunted Residence</p>
    </section>
  );
}

export function WalkthroughHud({ compact, location, pointerLocked, collected, collectedIds, playerPose, total, clue, nearby, talkTarget, onTalk, onTake, gatePrompt, onGate, onInspect, onReset, elapsed }: WalkthroughHudProps) {
  const complete = total > 0 && collected >= total;
  const remaining = houseSpec.collectibles.filter((candy) => !collectedIds.includes(candy.id));
  let guide: { angle: number; distance: number } | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const candy of remaining) {
    const dx = candy.position.x * WORLD_SCALE - playerPose.x;
    const dy = candy.position.y * WORLD_SCALE - (playerPose.y + houseSpec.navigation.playerHeight);
    const dz = candy.position.z * WORLD_SCALE - playerPose.z;
    const distance = Math.hypot(dx, dy, dz);
    if (distance >= nearestDistance) continue;
    nearestDistance = distance;
    const forwardX = -Math.sin(playerPose.yaw);
    const forwardZ = -Math.cos(playerPose.yaw);
    const rightX = Math.cos(playerPose.yaw);
    const rightZ = -Math.sin(playerPose.yaw);
    guide = {
      angle: Math.atan2(dx * rightX + dz * rightZ, dx * forwardX + dz * forwardZ) * (180 / Math.PI),
      distance: distance / WORLD_SCALE,
    };
  }

  return (
    <div className="game-hud" aria-label="Game HUD">
      <section className="hud-panel hud-objective">
        <p className="hud-kicker">Objective</p>
        <h2>{complete ? "Leave the residence" : "Gather the cursed candy"}</h2>
        {!compact || nearby || complete ? (
          <p className="hud-clue">
            {nearby ? (compact ? "A candy is close — tap Take." : "A candy is close. Press E to take it before the house notices.") : complete ? "All three candies are yours. The gate is waiting." : clue}
          </p>
        ) : null}
        <div className="hud-candy">
          <div className="hud-candy-pips" aria-hidden="true">
            {Array.from({ length: total }, (_, index) => (
              <span key={`pip-${index}`} className={index < collected ? "is-filled" : ""} />
            ))}
          </div>
          <span>{collected} / {total} recovered</span>
        </div>
      </section>

      <div className="hud-status">
        <div className="hud-location">
          <span className="hud-pip" aria-hidden="true" />
          <span>{location}</span>
        </div>
        <div className="hud-timer" aria-label="Elapsed time">{formatDuration(elapsed)}</div>
      </div>

      {guide ? (
        <div className="hud-compass" aria-label={`Nearest candy ${Math.round(guide.distance)} metres away`}>
          <span className="compass-arrow" style={{ transform: `rotate(${guide.angle}deg)` }} aria-hidden="true">▲</span>
          <span className="compass-label">Candy · {Math.round(guide.distance)} m</span>
        </div>
      ) : null}

      <div className="hud-actions">
        <button onClick={onInspect}>Inspect</button>
        <button onClick={onReset}>Reset</button>
      </div>

      <div className="hud-controls">
        {compact ? (
          <span>Use MOVE / LOOK · tap a prompt to interact</span>
        ) : (
          <>
            <span><kbd>WASD</kbd> move</span>
            <span><kbd>Shift</kbd> sprint</span>
            <span><kbd>Mouse</kbd> look</span>
            <span><kbd>E</kbd> take</span>
            <span><kbd>F</kbd> talk</span>
            <span><kbd>G</kbd> gate</span>
          </>
        )}
      </div>

      {talkTarget || gatePrompt || nearby ? (
        <div className="hud-interact">
          {talkTarget ? (
            <button className="interact-prompt" onClick={onTalk}>
              <kbd>F</kbd>
              <span>Speak to the {talkTarget}</span>
            </button>
          ) : null}
          {gatePrompt ? (
            <button className="interact-prompt" onClick={onGate}>
              <kbd>G</kbd>
              <span>{gatePrompt}</span>
            </button>
          ) : null}
          {nearby ? (
            <button className="interact-prompt is-take" onClick={onTake}>
              <kbd>E</kbd>
              <span>Take the candy</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {!pointerLocked && !compact && !nearby && !talkTarget && !gatePrompt ? (
        <p className="hud-look-hint">Click the scene to look around · press <kbd>Esc</kbd> to release the mouse</p>
      ) : null}

      {!compact ? <div className="crosshair" aria-hidden="true"><span /></div> : null}
    </div>
  );
}