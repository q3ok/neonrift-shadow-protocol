# Project-Specific Copilot Instructions

> **This file is your project's "constitution" for all Copilot Chat Agents.**
> All agents should understand this project's conventions before making changes.

<!-- AutoConfig: generated 2026-02-16 -->

---

## Project Overview

- **Project name**: NEONRIFT: SHADOW PROTOCOL (`neonrift-shadow-protocol`)
- **Description**: A fully playable 2D cyberpunk platformer browser game inspired by Prince of Persia, built with vanilla JavaScript and Canvas 2D — zero external dependencies.
- **Language**: JavaScript (ES6 modules)
- **Runs in Docker?**: No — static files served via any HTTP server; deployed to GitHub Pages.

---

## Architecture

- **Architectural pattern**: Component-based game architecture with a central Game loop, entity system, and layered rendering.
- **Layers / flow**: `index.html` → `main.js` → `Game.js` (game loop & state machine) → Systems (Input, Physics, Collision, Camera, Audio) → Entities (Player, Enemies, Traps) → Rendering (Renderer, SpriteRenderer, ParticleSystem, Effects) → Canvas 2D output.
- **Entry point**: `public/index.html` loads `public/src/main.js` (ES6 module), which instantiates the `Game` class.
- **State management**: Finite state machine in `Game.js` (`MENU`, `PLAYING`, `PAUSED`, `GAME_OVER`, `LEVEL_COMPLETE`, `CUTSCENE`, `SETTINGS`, `ACHIEVEMENTS`, `LEADERBOARD`, `INITIALS_INPUT`).
- **Game loop**: Fixed timestep at 60 FPS (`requestAnimationFrame` + delta accumulation).

---

## Tech Stack

| Component            | Technology                                                  |
|-----------------------|-------------------------------------------------------------|
| **Language**          | Vanilla JavaScript (ES6 modules, no transpiler, no bundler) |
| **Rendering**         | Canvas 2D API — 100% procedural graphics (no image assets)  |
| **Audio**             | Web Audio API — procedural sound generation (no audio files) |
| **Persistence**       | `localStorage` (save games, speedrun splits, leaderboard, achievements, settings) |
| **CSS**               | Inline `<style>` in `index.html` (minimal — canvas-based game) |
| **Build system**      | None — raw ES6 modules served directly                      |
| **Package manager**   | None — zero external dependencies                           |
| **Hosting**           | GitHub Pages (static)                                       |

---

## Naming Conventions

- **Class naming**: PascalCase, one class per file (`Player`, `Enemy`, `SentinelDrone`, `LevelManager`, `ParticleSystem`)
- **File naming**: PascalCase matching class name (`Player.js`, `LevelManager.js`, `ParticleSystem.js`)
- **Module system**: ES6 `import`/`export` — each file exports a single class or data constant
- **Method naming**: camelCase (`takeDamage()`, `drawParallax()`, `setTheme()`)
- **Constants**: UPPER_SNAKE_CASE in `CONFIG` object and internal state enums (`CONFIG.PLAYER.JUMP_FORCE`, `S.IDLE`, `S.ATTACK_LIGHT`)
- **Private members**: underscore-prefixed (`_hurtTimer`, `_coyoteTimer`, `_audioInitialized`)
- **JSDoc**: `@fileoverview` at top of each file; `@param`/`@returns`/`@type` annotations on constructors and public methods

---

## Project Structure

```
public/                      # Web root (deployed to GitHub Pages)
├── index.html               # Single HTML page with <canvas>
└── src/
    ├── main.js              # Bootstrap: DOM ready → new Game(canvas).start()
    ├── core/                # Engine core systems
    │   ├── Game.js          # Game loop, state machine, orchestration
    │   ├── Input.js         # Keyboard input handler
    │   ├── Camera.js        # Smooth follow camera with screen shake
    │   ├── Physics.js       # Gravity, velocity, friction
    │   ├── Collision.js     # AABB + tile-based collision detection
    │   ├── AudioManager.js  # Web Audio API procedural sounds
    │   └── AssetManager.js  # Asset stub (all graphics are procedural)
    ├── rendering/           # Visual systems
    │   ├── Renderer.js      # Layer-based rendering, parallax backgrounds
    │   ├── SpriteRenderer.js # Procedural entity drawing (Canvas primitives)
    │   ├── ParticleSystem.js # Object-pooled particle effects
    │   ├── Effects.js       # Screen shake, flash, scanlines
    │   └── BitmapFont.js    # Text rendering with glow effects
    ├── entities/            # Game entities
    │   ├── Player.js        # 12-state player (run/jump/combat/climb)
    │   ├── Enemy.js         # Base enemy class (state machine, health, hurt/death)
    │   ├── SentinelDrone.js # Melee patrol guard enemy
    │   ├── HoverDrone.js    # Flying ranged enemy
    │   ├── EnforcerMech.js  # Heavy armored unit
    │   ├── WardanFrame.js   # Act 1 boss (3 phases)
    │   ├── AxiomCore.js     # Final boss (4 phases)
    │   ├── Projectile.js    # Energy bolt projectile
    │   ├── EntityFactory.js # Entity instantiation factory
    │   ├── LaserTrap.js     # Toggling laser hazard
    │   ├── SpikeTrap.js     # Periodic spike trap
    │   ├── Trap.js          # Base trap class
    │   ├── DataShard.js     # Score collectible
    │   └── HealthPack.js    # Health restore pickup
    ├── level/               # Level management
    │   ├── LevelManager.js  # Level loading + transitions
    │   └── TileMap.js       # Tile rendering + collision layer
    ├── ui/                  # User interface (drawn on canvas)
    │   ├── MainMenu.js      # Title screen with neon rain
    │   ├── PauseMenu.js     # In-game pause overlay
    │   ├── HUD.js           # Health/stamina/score/speedrun timer
    │   ├── GameOverScreen.js # Death screen
    │   ├── LevelCompleteScreen.js # Victory stats
    │   ├── SettingsMenu.js  # Volume, difficulty, toggles
    │   ├── AchievementsPanel.js # Achievement browser
    │   ├── LeaderboardPanel.js  # Top 10 scores
    │   ├── InitialsInput.js # 3-char name entry for leaderboard
    │   └── Tutorial.js      # Contextual tutorial prompts
    ├── story/               # Narrative system
    │   ├── CutsceneManager.js # Dialog engine with character portraits
    │   └── cutscenes.js     # All cutscene data (pre/post level)
    ├── systems/             # Game systems
    │   ├── SaveManager.js   # localStorage persistence (saves, speedrun, splits)
    │   ├── ScoreManager.js  # Score tracking + high scores
    │   └── AchievementManager.js # 21 achievements tracking + notifications
    └── data/                # Configuration & content data
        ├── config.js        # Game constants (CONFIG), colors, states, tile types
        ├── levels.js        # All 12 level definitions (tiles, entities, checkpoints)
        └── achievements.js  # Achievement definitions (21 total)

scripts/                     # Node.js utility scripts (NOT deployed)
├── validate-levels.js       # Validates level data integrity
└── double-level-coords.js   # Scales level coordinates
```

---

## Persistence (localStorage)

- **Save system**: `SaveManager` class stores game state under `neonrift_save` key (level, score, health, shards, checkpoint position).
- **Speedrun data**: Best times stored under `neonrift_speedrun` and `neonrift_splits` keys.
- **Leaderboard**: Top 10 scores with 3-character initials.
- **Achievements**: Tracked via `AchievementManager`, persisted to localStorage.
- **Settings**: Volume, difficulty, scanline toggle — persisted to localStorage.

---

## Logging & Error Handling

- **Logging mechanism**: `console.warn()` / `console.error()` for non-critical failures (save/load errors).
- **Error handling**: try/catch around localStorage operations; graceful fallback on failure.
- **Error display policy**: Errors logged to browser console only; never displayed to the player.

---

## Testing

- **Framework**: None — no automated test suite currently exists.
- **Utility scripts**: `scripts/validate-levels.js` (Node.js) validates level data integrity (tile dimensions, entity counts). Run with `node scripts/validate-levels.js`.
- **Manual testing**: Play the game in browser; serve `public/` via any HTTP server.

---

## Deployment

- **Docker?**: No
- **CI/CD**: GitHub Actions (`.github/workflows/deploy-pages.yml`)
- **Deployment method**: Push to `main` branch auto-deploys `public/` directory to GitHub Pages via `actions/deploy-pages@v4`.
- **Workflow triggers**: Push to `main` + manual `workflow_dispatch`.
- **Validation**: Workflow verifies `public/index.html` exists before deploying.

---

## Environment Setup

- **Local setup command**: Serve the `public/` directory with any static HTTP server:
  - `cd public && python -m http.server 8000`
  - `npx serve public`
  - `php -S localhost:8000 -t public`
- **Install dependencies**: None required — zero dependencies.
- **Required services**: None — fully client-side, no backend.
- **Browser requirement**: Chrome/Firefox/Edge 90+, Safari 15+. ES6 module support required (must be served via HTTP, not `file://`).
- **Canvas resolution**: 960×540 native, CSS-scaled to viewport.

---

## Git Workflow

- **Branch strategy**: GitHub Flow — `main` branch with auto-deploy to GitHub Pages.
- **License**: GPLv3

---

## Key Modules / Domains

- **Core Engine**: Game loop, input, camera, physics, collision detection (`public/src/core/`)
- **Player**: 12-state character controller with run, jump, wall slide, ledge grab, climb, combat (light/heavy attack, block, parry, dodge with i-frames), stamina management (`public/src/entities/Player.js`)
- **Enemies**: Base `Enemy` class + 5 types: SentinelDrone (melee patrol), HoverDrone (flying ranged), EnforcerMech (heavy), WardanFrame (Act 1 boss, 3 phases), AxiomCore (final boss, 4 phases) (`public/src/entities/`)
- **Levels**: 12 levels across 3 acts (Undergrid → Midwire → Spire), tile-based maps with entities, checkpoints, hazards. Defined in `public/src/data/levels.js`.
- **Rendering**: Procedural Canvas 2D drawing — parallax backgrounds per theme (undergrid/midwire/spire), sprite rendering, object-pooled particles, screen effects (`public/src/rendering/`)
- **UI**: Canvas-drawn menus, HUD, settings, achievements browser, leaderboard, initials input (`public/src/ui/`)
- **Story**: 6 in-engine cutscenes with character portraits and typewriter dialog, 4 characters (Kael Voss, Mira, Dekker, AXIOM) (`public/src/story/`)
- **Systems**: Save/load (localStorage), score tracking, 21 achievements across categories (Combat, Collection, Speed, Movement, Story, Hidden) (`public/src/systems/`)

---

## Additional Notes

- **Zero external dependencies**: No npm packages, no CDN imports, no image/audio assets. Everything is generated procedurally at runtime using Canvas 2D and Web Audio API.
- **Tile map format**: Levels use a 2D array of tile IDs: 0=air, 1=solid, 2=wall, 3=platform (one-way), 4=hazard, 5=ladder, 6=ledge, 7=decoration, 8=checkpoint, 9=exit.
- **Entity spawning**: Entities in levels are defined as objects with `{ type, x, y, ... }` and instantiated via `EntityFactory`.
- **Color palette**: Dark backgrounds (#0a0a12), neon cyan (#00f0ff), magenta (#ff2d7b), amber (#ffaa00) — all defined in `CONFIG.COLORS`.
- **Speedrun mode**: Continuous timer across all 12 levels, level splits, best time comparison — no cutscenes or saves.
- **Game constants**: All tunable values (physics, player stats, tile size, colors, states) are centralized in `public/src/data/config.js` under the `CONFIG` export.
