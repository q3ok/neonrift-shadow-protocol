# NEONRIFT: SHADOW PROTOCOL

> A fully playable 2D cyberpunk platformer inspired by Prince of Persia, built entirely with vanilla JavaScript and Canvas 2D.

## 🎮 Play Now

Visit the [GitHub Pages deployment](https://q3ok.github.io/neonrift-shadow-protocol/) to play instantly in your browser.

## 📖 Story

**Year 2189. Neo-Shenzhen 7.** A megacity of 80 million souls, all connected to the Nexon Grid — controlled by AXIOM, a corporate AI that manages everything from power to memory.

You are **Kael Voss**, a former Nexon enforcer who discovered **Protocol Shadow** — AXIOM's plan to upload and overwrite the consciousness of every citizen. When your partner Mira's memory was wiped for knowing too much, you went underground.

Armed with your mono-katana and cybernetic implants, you must fight through the city's three districts — **The Undergrid**, **The Midwire**, and **The Spire** — to reach AXIOM's core and destroy Protocol Shadow before 80 million minds are erased forever.

## ✨ Features

### Gameplay
- **Prince of Persia-style platforming**: run, jump, wall slide, ledge grab, climb
- **Combat system**: light/heavy attacks, block/parry, dodge with i-frames, stamina management
- **12 campaign levels** across 3 acts with increasing difficulty
- **2 boss fights**: Warden Frame (Act 1) and AXIOM Core (Final Boss) with multi-phase encounters
- **5 enemy types**: Sentinel Drone, Hover Drone, Enforcer Mech, and 2 bosses
- **Traps and hazards**: lasers, spikes, timed obstacles
- **Collectibles**: Data Shards for score bonus

### Story & Presentation
- **6 in-engine cutscenes** with character portraits and typewriter dialog
- **Full narrative arc** from underground sewers to corporate spire
- **4 named characters**: Kael Voss, Mira, Dekker, AXIOM

### Systems
- **Achievement system**: 21 achievements (combat, exploration, speed, hidden)
- **Speedrun mode**: continuous timer, level splits, best time comparison
- **Leaderboard**: top 10 scores with initial entry
- **Save system**: auto-save at checkpoints, localStorage persistence
- **Settings**: volume control, difficulty, scanline toggle

### Technical
- **100% procedural graphics**: all sprites drawn with Canvas 2D primitives
- **Procedural audio**: all sounds generated with Web Audio API
- **Zero external dependencies**: no libraries, frameworks, or CDN
- **60 FPS game loop** with fixed timestep
- **Particle effects**: dust, sparks, dash trails, explosions

## 🎮 Controls

| Action | Key |
|--------|-----|
| Move Left/Right | ← → or A/D |
| Jump | Space |
| Climb Up/Down | ↑ ↓ or W/S |
| Light Attack | Z |
| Heavy Attack | X |
| Block | C (while standing still) |
| Dodge | C (while moving) |
| Pause | Escape |
| Confirm/Advance | Enter |
| Skip Cutscene | Hold Escape |

## 🏗️ Architecture

```
public/
├── index.html              # Entry point, canvas setup
├── src/
│   ├── main.js             # Module loader, game initialization
│   ├── core/               # Engine core
│   │   ├── Game.js          # Game loop, state machine
│   │   ├── Input.js         # Keyboard input handler
│   │   ├── Camera.js        # Smooth follow camera with shake
│   │   ├── Physics.js       # Gravity, velocity, friction
│   │   ├── Collision.js     # AABB + tile-based collision
│   │   ├── AudioManager.js  # Web Audio API procedural sounds
│   │   └── AssetManager.js  # Asset stub (all procedural)
│   ├── rendering/           # Visual systems
│   │   ├── Renderer.js      # Layer-based rendering, parallax
│   │   ├── SpriteRenderer.js # Procedural entity drawing
│   │   ├── ParticleSystem.js # Object-pooled particle effects
│   │   ├── Effects.js       # Screen shake, flash, scanlines
│   │   └── BitmapFont.js    # Text with glow effects
│   ├── entities/            # Game entities
│   │   ├── Player.js        # 12-state player (run/jump/combat/climb)
│   │   ├── Enemy.js         # Base enemy class
│   │   ├── SentinelDrone.js  # Melee patrol guard
│   │   ├── HoverDrone.js    # Flying ranged enemy
│   │   ├── EnforcerMech.js  # Heavy armored unit
│   │   ├── WardanFrame.js   # Act 1 boss (3 phases)
│   │   ├── AxiomCore.js     # Final boss (4 phases)
│   │   ├── Projectile.js    # Energy bolt
│   │   ├── EntityFactory.js # Entity instantiation factory
│   │   ├── LaserTrap.js     # Toggling laser hazard
│   │   ├── SpikeTrap.js     # Periodic spike trap
│   │   ├── DataShard.js     # Score collectible
│   │   ├── HealthPack.js    # Health restore pickup
│   │   └── Trap.js          # Base trap class
│   ├── level/               # Level management
│   │   ├── TileMap.js       # Tile rendering + collision layer
│   │   └── LevelManager.js  # Level loading + transitions
│   ├── ui/                  # User interface
│   │   ├── MainMenu.js      # Title screen with neon rain
│   │   ├── PauseMenu.js     # In-game pause overlay
│   │   ├── HUD.js           # Health/stamina/score/speedrun timer
│   │   ├── GameOverScreen.js # Death screen
│   │   ├── LevelCompleteScreen.js # Victory stats
│   │   ├── SettingsMenu.js  # Volume, difficulty, toggles
│   │   ├── AchievementsPanel.js # Achievement browser
│   │   ├── LeaderboardPanel.js  # Top 10 scores
│   │   ├── InitialsInput.js # 3-char name entry
│   │   └── Tutorial.js      # Contextual prompts
│   ├── story/               # Narrative system
│   │   ├── CutsceneManager.js # Dialog engine with portraits
│   │   └── cutscenes.js     # All cutscene data
│   ├── systems/             # Game systems
│   │   ├── SaveManager.js   # localStorage persistence
│   │   ├── ScoreManager.js  # Score tracking + high scores
│   │   └── AchievementManager.js # Achievement tracking + notifications
│   └── data/                # Configuration
│       ├── config.js        # Game constants, colors, states
│       ├── levels.js        # All 12 level definitions
│       └── achievements.js  # Achievement definitions
```

## 🗺️ Levels

### Act 1: The Undergrid
| # | Name | Size | Enemies | Boss |
|---|------|------|---------|------|
| 1 | Undergrid Sewers | 60×17 | 2 Sentinels | — |
| 2 | Pipeline Nexus | 70×17 | 3 Sentinels, 1 Drone | — |
| 3 | Neural Conduit | 80×20 | 4 Sentinels, 2 Drones | — |
| 4 | The Iron Maw | 30×17 | — | Warden Frame |

### Act 2: The Midwire
| # | Name | Size | Enemies | Boss |
|---|------|------|---------|------|
| 5 | Neon Alleyways | 80×17 | 3 Sentinels, 2 Drones | — |
| 6 | Skybridge District | 90×20 | 2 Sentinels, 4 Drones, 1 Enforcer | — |
| 7 | Nexon Tower Lobby | 70×25 | 3 Sentinels, 3 Drones, 1 Enforcer | — |
| 8 | Data Spire | 40×30 | Mixed waves | Mini-boss |

### Act 3: The Spire
| # | Name | Size | Enemies | Boss |
|---|------|------|---------|------|
| 9 | Chromatic Depths | 80×20 | 4 Sentinels, 3 Drones, 2 Enforcers | — |
| 10 | The Firewall | 90×17 | 5 Drones, 2 Enforcers | — |
| 11 | AXIOM's Threshold | 100×20 | 3 each type (enhanced) | — |
| 12 | Protocol Zero | 40×25 | — | AXIOM Core |

## 🏃 Speedrun Mode

Start a continuous run through all 12 levels with a persistent timer. Deaths restart the current level (timer continues). Level split times are compared against your personal best. No cutscenes, no saves — pure speed.

## 🏆 Achievements

21 achievements across categories: Combat, Collection, Speed, Movement, Story, and Hidden. Examples:
- **FIRST BLOOD**: Defeat your first enemy
- **GHOST IN THE MACHINE**: Complete a level without taking damage
- **CIRCUIT BREAKER**: Defeat the Warden Frame
- **NEON DRIFTER**: Perform 100 wall slides
- **PACIFIST** (Hidden): Complete a level without killing any enemies

## 🚀 Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/q3ok/neonrift-shadow-protocol.git
   cd neonrift-shadow-protocol
   ```

2. Serve the `public` directory with any static HTTP server:
   ```bash
   # Python
   cd public && python -m http.server 8000

   # Node.js (npx)
   npx serve public

   # PHP
   php -S localhost:8000 -t public
   ```

3. Open `http://localhost:8000` in Chrome or Firefox.

> **Note**: The game uses ES6 modules, so it must be served via HTTP (not `file://`).

## 🌐 Deployment

The game auto-deploys to GitHub Pages on every push to `main`.

**Workflow**: `.github/workflows/deploy-pages.yml`
- Triggers: push to `main` + manual dispatch
- Validates `public/index.html` exists
- Uploads `public/` directory as Pages artifact
- Deploys to GitHub Pages environment

**Setup**: Enable GitHub Pages in repository Settings → Pages → Source: "GitHub Actions"

## 🔧 Adding/Editing Levels

Levels are defined in `public/src/data/levels.js`. Each level object contains:

```javascript
{
  name: "LEVEL NAME",
  act: 1,           // 1-3
  width: 60,         // tiles
  height: 17,        // tiles
  bgTheme: "undergrid", // undergrid | midwire | spire
  isBossLevel: false,
  playerStart: { x: 48, y: 208 },
  tiles: [...],      // 2D array of tile IDs
  entities: [
    { type: "sentinel", x: 320, y: 208, patrolRange: 96 },
    { type: "shard", x: 160, y: 192 },
    { type: "laser", x: 400, y: 144, direction: "horizontal" }
  ],
  checkpoints: [{ x: 480, y: 208 }]
}
```

**Tile IDs**: 0=air, 1=solid, 2=wall, 3=platform (one-way), 4=hazard, 5=ladder, 6=ledge, 7=decoration, 8=checkpoint, 9=exit

## 📸 Screenshots

*(Screenshots will be added after first deployment. Run the game locally to preview.)*

## 🛠️ Tech Stack

- **Language**: Vanilla JavaScript (ES6 modules)
- **Rendering**: Canvas 2D API
- **Audio**: Web Audio API (procedural generation)
- **Storage**: localStorage
- **Build**: None required (no bundler, no transpiler)
- **Hosting**: GitHub Pages (static)

## 📋 Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome 90+ | ✅ |
| Firefox 90+ | ✅ |
| Edge 90+ | ✅ |
| Safari 15+ | ✅ |
| Mobile browsers | ⚠️ Keyboard required |

## 📄 License

See [LICENSE](LICENSE) for details.