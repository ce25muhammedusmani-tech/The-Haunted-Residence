#  The Haunted Residence

**The Internet didn’t die here. The house remembers.**  
A haunted 3D browser walkthrough where you enter a cursed residence, talk to furniture, and hunt 3 hidden candies before dawn.

**Kiroween 2026** · **Category: Costume Contest** (Haunting UI) · Built with **Kiro** · Three.js / React Three Fiber · TypeScript · Vite · MIT

The Haunted Residence is an official **Kiroween 2026** hackathon project (Costume Contest). It turns a data-driven 3D house reconstruction into a haunting interactive experience: dark Halloween UI, first-person exploration, cursed-candy objective, clues from furniture, gate interaction, horror audio, and a full walkable house.

| | |
|---|---|
| **Live Demo** | Add your deployed link here (GitHub Pages / Vercel / Netlify) |
| **Demo Video (YouTube)** | Add your YouTube link here |
| **Blog / Write-up** | Add your blog / Devpost / Kiro write-up link here |
| **Category** | Costume Contest |
| **Hackathon** | Kiroween 2026 (Official project) |
| **Run locally** | `npm ci && npm run dev` |
| **Build check** | `npm run build` |

`#Kiroween` `#Kiroween2026` `#CostumeContest` `#Kiro` `#KiroAI` `#SpecDrivenDevelopment` `#ThreeJS` `#ReactThreeFiber` `#TypeScript` `#Vite` `#HorrorGame` `#Interactive3D` `#Hackathon`

---

## Quick Navigation

| Area | Links |
|---|---|
| Start here | [Demo & Media](#demo--media) · [Play the Game](#play-the-game) · [Screenshots / Gallery](#screenshots--gallery) |
| Project map | [Project at a Glance](#project-at-a-glance) · [Folder Structure](#folder-structure) |
| How it works | [How the House Was Built](#how-the-house-was-built-entire-project) · [Controls](#controls) · [Architecture Flow](#architecture-flow) |
| Kiro | [Kiro Usage](#kiroween-2026--kiro-usage) · [Kiro Evidence](#kiro-evidence) |
| Dev/deploy | [Run Locally](#run-locally) · [Deployment](#deployment-github) · [Validation](#validation) · [Troubleshooting](#troubleshooting) |

---

## Demo & Media

| Item | Link |
|---|---|
| **Live Demo** | Add your deployed link here |
| **YouTube Demo Video** | Add your YouTube link here |
| **Blog / Write-up** | Add your blog / Devpost / Kiro write-up link here |

> Tip: after deployment, replace the placeholders above with real links before submission.

## Screenshots / Gallery

> Add/replace screenshots for judges. Recommended: landing page, candy hunt gameplay, stairs up/down, inspector, mobile.

### Main Screens

| Landing Page (Haunting UI) | Candy Hunt Gameplay | Inspector / Structure View |
|---|---|---|
| ![Landing screen](docs/screenshots/landing.jpg) | ![Walkthrough view](docs/screenshots/walkthrough.jpg) | ![Structure inspector](docs/screenshots/inspector.jpg) |

### More Screens (add as you capture)

| Scene | Preview |
|---|---|
| Landing page close-up | _Add screenshot: `docs/screenshots/landing-page.jpg`_ |
| Front gate / exterior | _Add screenshot: `docs/screenshots/front-gate.jpg`_ |
| Living room / interior | _Add screenshot: `docs/screenshots/interior.jpg`_ |
| Stair climb / descent | _Add screenshot: `docs/screenshots/stairs.jpg`_ |
| Candy pickup / furniture clue | _Add screenshot: `docs/screenshots/candy-clue.jpg`_ |
| Victory screen | _Add screenshot: `docs/screenshots/victory.jpg`_ |
| Mobile controls | _Add screenshot: `docs/screenshots/mobile.jpg`_ |

---

## Project at a Glance

| Category | Details |
|---|---|
| App type | Browser-based 3D haunted house walkthrough (WebGL) |
| Hackathon | Kiroween 2026 |
| Category | Costume Contest |
| Frontend stack | React, TypeScript, Vite, Three.js, React Three Fiber, Drei |
| Core experience | First-person haunted walkthrough in a 3D residence |
| Gameplay | Find 3 cursed candies using furniture clues |
| UI | Halloween landing page, HUD, prompts, compass, timer, victory screen |
| Audio | Background horror audio (`public/horror-audio.mp3`) + interaction SFX |
| 3D structure | Data-driven house spec (dimensions/schema/house/validation) |
| Validation | `npm run build` (TypeScript + Vite build), route/spec validation in code |
| Deployment | GitHub Pages workflow included (`.github/workflows/deploy.yml`) |
| Kiro artifacts | Specs, steering, hooks, settings in `.kiro/` + `docs/KIRO_EVIDENCE.md` |

---

## Play the Game

1. Open the landing page and click **Enter the haunt**.
2. Start outside the front gate.
3. Walk into the house and explore rooms.
4. Press **F** near furniture to hear clues.
5. Press **E** (or **Take**) to collect candies.
6. Collect all **3 cursed candies** to complete the haunt.

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move | `WASD` / Arrow keys | MOVE pad |
| Look | Mouse (click to lock) | LOOK pad |
| Sprint | `Shift` | Hold `RUN` |
| Take candy | `E` / Take prompt | Take prompt |
| Talk / clue | `F` / Talk prompt | Talk prompt |
| Gate | `G` / Gate prompt | Gate prompt |
| Release cursor | `Esc` | - |
| Reset run | Reset button | Reset button |
| Inspect structure | Inspect button | Inspect button |

---

## Folder Structure

```text
The-Haunted-Residence/
├── .github/                 # GitHub Actions deployment workflow
│   └── workflows/
│       └── deploy.yml
├── .kiro/                   # Kiro specs, steering, hooks, settings
│   ├── hooks/
│   ├── settings/
│   ├── specs/
│   │   └── the-haunted-residence/
│   │       ├── requirements.md
│   │       ├── design.md
│   │       └── tasks.md
│   └── steering/
├── docs/                    # Project docs and evidence
│   ├── screenshots/
│   ├── ARCHITECTURE.md
│   ├── ASSUMPTIONS.md
│   ├── KIRO_EVIDENCE.md
│   ├── PERFORMANCE.md
│   └── QA_REPORT.md
├── public/                  # Static assets
│   └── horror-audio.mp3
├── src/                     # Application source
│   ├── app/                 # App composition/state
│   ├── architecture/        # Dimensions, schema, house spec, validation
│   ├── audio/               # Ambience/SFX
│   ├── components/          # HUD/UI/mobile controls/error boundary
│   ├── navigation/          # Player movement, collision, route validation
│   ├── scene/               # 3D scene and geometry
│   └── styles/              # Styling
├── index.html
├── LICENSE
├── package.json
├── vite.config.ts
└── README.md
```

## Architecture Flow

```text
index.html -> src/main.tsx -> src/app/App.tsx
  -> HouseScene (3D house + Halloween layers)
  -> PlayerController (movement/look)
  -> collisions/validateRoute (walkable + route checks)
  -> WalkthroughHud/MobileControls (UI)
  -> audio/horror.ts + public/horror-audio.mp3 (sound)
```

## How the House Was Built (entire project)

This project is data-driven: one house spec drives rendering, collision, route validation, and gameplay placement.

### 1. Architecture source of truth (`src/architecture/`)
- `dimensions.ts` — named measurements, `WORLD_SCALE`, stair/opening/site/navigation values, route waypoints.
- `schema.ts` — typed model for house/site/game data.
- `house.ts` — builds `houseSpec` (site, slabs, walls, openings, stairs, landings, roof, interiors, lights, collectibles, talkables).
- `validate.ts` — structural checks.

### 2. Site and exterior
- Bounded site, driveway, entry apron, rear terrace, pool, front gate/boundary.
- Files: `src/scene/geometry/Site.tsx`, `ExteriorSteps.tsx`, `GateController.tsx`, `Landscaping.tsx`.

### 3. House shell
- Ground/first/second slabs, stair voids, walls/openings, roof, railings, facade.
- Files: `Slabs.tsx`, `Walls.tsx`, `Stairs.tsx`, `Roof.tsx`, `Railings.tsx`, `Facade.tsx`.

### 4. Interiors
- Room modules/finishes/lights and talkable furniture.
- Files: `Interiors.tsx`, `InteriorLighting.tsx`, `Talkables.tsx`.

### 5. Halloween / horror layer
- Halloween palette + haunted props + horror ambience.
- Files: `Halloween.tsx`, `Horror.tsx`, `Haunts.tsx`, `audio/horror.ts`, `public/horror-audio.mp3`.

### 6. Gameplay (candy hunt)
- 3 candies defined in `house.ts`, collected in `Collectibles.tsx`, guided by HUD clues in `WalkthroughHud.tsx`, state managed in `App.tsx`.

### 7. Navigation / collision
- First-person controls: `navigation/PlayerController.tsx`.
- Collision/support/gate state: `navigation/collisions.ts`.
- Route validation: `navigation/validateRoute.ts`.

### 8. App/UI
- `app/App.tsx` — app state + Canvas + scene wiring.
- `components/WalkthroughHud.tsx` — landing + HUD.
- `components/MobileControls.tsx` — touch controls.
- `components/SceneErrorBoundary.tsx` — error fallback.

---

## Kiroween 2026 / Kiro Usage

- **Hackathon:** Kiroween 2026
- **Category:** Costume Contest
- **Project:** The Haunted Residence (official hackathon project)
- **Built with Kiro from the start** using two different Kiro accounts across the work.

Kiro artifacts in this repo:
- `.kiro/specs/the-haunted-residence/` (`requirements.md`, `design.md`, `tasks.md`)
- `.kiro/steering/`
- `.kiro/hooks/`
- `.kiro/settings/mcp.json`
- `docs/KIRO_EVIDENCE.md`

## Kiro Evidence

See [`docs/KIRO_EVIDENCE.md`](docs/KIRO_EVIDENCE.md) for:
- Kiro usage details
- spec-driven build flow (from start)
- spec -> code -> working feature examples
- included Kiro artifacts

---

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`).

Production check:

```bash
npm run build
npm run preview
```

## Deployment (GitHub)

A GitHub Pages workflow is included at `.github/workflows/deploy.yml`.

1. Push this repo to GitHub.
2. In GitHub repo settings, enable **Pages** -> **GitHub Actions**.
3. Push to `main` (or run the workflow manually).
4. The workflow builds and deploys `dist/`.

Manual/static deploy:

```bash
npm ci
npm run build
```

Publish `dist/`.

## Validation

```bash
npm run build
```

Manual check: front gate -> driveway -> entry -> ground floor -> stairs up/down -> upper floor -> rear terrace/pool.

## Troubleshooting

| Issue | Fix |
|---|---|
| Black screen / no 3D | Use a WebGL-enabled browser and refresh |
| No audio | Click **Enter the haunt** (browser autoplay requires user interaction) |
| Pointer stuck | Press `Esc` to release pointer lock |
| Mobile controls not visible | Open on a touch/narrow device or reduce viewport width |
| Wrong path after deploy | This repo uses `base: "./"` in `vite.config.ts` for static hosting |

## License

MIT - see [LICENSE](LICENSE).
