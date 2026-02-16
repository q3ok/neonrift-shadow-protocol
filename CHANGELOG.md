# Changelog

All notable changes to NEONRIFT: SHADOW PROTOCOL will be documented in this file.

## [Unpublished]




## [1.1.0] - 2026-02-16

### Added

#### Difficulty System
- 4 difficulty levels: Civilian (Easy), Operative (Normal), Agent (Hard), Shadow Protocol (Hardcore)
- Per-difficulty multipliers for player damage taken, enemy HP, enemy damage, stamina drain, and score
- Shadow Protocol permadeath mode: death clears save automatically and prompts leaderboard entry
- Difficulty selection screen after choosing "New Game"
- Difficulty option in Settings menu (locked on Shadow Protocol once active)
- Difficulty badge displayed in HUD

#### Multi-Slot Save System
- 3 independent save slots replacing single-save system
- Save Slot Panel UI with level name, play time, date, difficulty badge, and shard count per slot
- Save/Load/Overwrite (with confirmation)/Delete per slot
- Automatic migration of legacy `neonrift_save` format to Slot 0
- Expanded save schema: difficulty, maxHealth, lifeShardsCollected, totalPlayTime

#### Hazard System Overhaul
- Traps (spikes and lasers) now damage enemies in addition to the player
- Enemy corpse on spikes locks them in the extended position until corpse despawns
- Smart damage cooldown per entity per activation cycle (prevents re-damage within same extension)
- Tile-type-4 hazard tiles now damage enemies
- Boss enemies (Warden Frame, AXIOM Core) are immune to trap damage
- Fall damage on Operative+ difficulties (velocity threshold configurable)
- `hazardSparks` particle effect for trap → enemy kills

#### Combat Readability
- Enemy HP bars above damaged enemies (hidden at full health)
- Boss name labels and large HP bar at top-center during boss fights
- Enemy corpse system: 60-frame death animation with alpha fade (replaces instant despawn)
- Attack telegraph warnings on all enemy types (amber glow, charging indicators, red danger zones)
- Targeting priority: nearest attackable enemy highlighted with cyan bracket

#### Life Shard Collectible
- New collectible: Life Shard — collect 5 to gain +1 max HP (up to 8 max HP)
- Pulsing magenta diamond rendering via SpriteRenderer
- Life Shard counter in HUD (e.g., "♥ 3/5")
- Integrated into save system, entity factory, and level data
- `life_shard_upgrade` achievement

#### Tutorial & Training
- Complete tutorial system covering all controls: heavy attack, block, wall slide, stamina, hazards, pickups, checkpoints, pause
- State-based tutorial triggers (e.g., wall slide prompt on wall contact)
- Training/Practice mode: dedicated arena level accessible from main menu with all mechanics present
- Training mode disables saves, scoring, and achievements

#### Game Over Improvements
- "End Game" option on Game Over screen (alongside Retry and Quit to Menu)
- DNF (Did Not Finish) leaderboard entry for incomplete runs
- Leaderboard displays `[DNF]` tag next to incomplete entries
- Escape key cancels Initials Input to return to Game Over screen

#### Cutscene Animation
- Animated cutscene step types: camera pan, character movement, timed events
- Smooth camera lerp with easing between positions
- Character sprites rendered during cutscene sequences
- Cutscenes don't replay on level retry within the same session
- Hold Escape for 1.5s to skip cutscenes cleanly

#### Progress Indicator
- HUD displays Act number and Level progress (e.g., "ACT 1 // 2/4")
- Data Shard display updated to show collected/total
- Life Shard progress counter near health bar
- Boss level tag and training mode label

#### Speedrun Ghost System
- Automatic frame-by-frame input and position recording during speedrun
- Semi-transparent cyan ghost overlay of recorded run
- Toggle ghost visibility with G key during gameplay
- Export replay as JSON to clipboard after speedrun completion
- Import ghost replay from clipboard before starting a speedrun
- Secure replay format with HMAC-SHA256 integrity checksum (Web Crypto API, CRC32 fallback)
- Strict import validation: type checks, size limits (10MB raw, 120K frames), frame bounds, checksum
- RLE compression for compact frame data

#### Animation Polish
- Player: squash/stretch on jump/land, dodge afterimage trail (3 fading copies), arm swing during run, landing anticipation
- Enemies: attack telegraph visuals (weapon glow, charging indicators, danger zones), bobbing patrol walk, thruster particles
- Hazards: smooth spike extend/retract with easing, laser startup flicker, hazard tile particle bubbling
- New particle effects: dust trails, impact stars, energy wisps, wall slide sparks

### Changed
- `SaveManager` fully rewritten for multi-slot architecture (`neonrift_save_0/1/2` keys)
- `Enemy` base class now includes `trapImmune`, `displayName`, `renderHealthBar()`, and `_deathAlpha` properties
- `Trap` base class extended with `damagesEntity()` and `_overlapsRect()` methods
- `SpikeTrap` now tracks per-entity damage cooldowns and supports corpse-lock state
- `LaserTrap` supports enemy damage via `damagesEntity()`
- `Game.js` state machine expanded with `DIFFICULTY_SELECT`, `SAVE_SLOTS`, and `TRAINING` states
- `CutsceneManager` expanded with animated step types (camera_pan, char_move, timed_event)
- `HUD` now renders difficulty badge, act/level progress, shard totals, Life Shard counter, and ghost toggle indicator
- `GameOverScreen` now offers 3 options: Retry, End Game, Quit to Menu
- `LeaderboardPanel` supports incomplete/DNF entry tagging
- `InitialsInput` supports Escape cancel with configurable return state
- `MainMenu` flow updated: New Game → Difficulty Select → Save Slot
- `Tutorial` system expanded with all-controls coverage and state-based triggers
- `LevelManager` adds act/level index helpers for progress display
- `Input` class adds `toBitmask()` for compact replay recording
- `config.js` expanded with `DIFFICULTY`, `FALL_DAMAGE`, `LIFE_SHARD`, and new state definitions
- `levels.js` includes Life Shard placements and training level
- Particle pool expanded with new effect types (hazardSparks, dust, impact, wisps)

### New Files
- `public/src/entities/LifeShard.js` — Life Shard collectible entity
- `public/src/ui/DifficultySelect.js` — Difficulty selection screen
- `public/src/ui/SaveSlotPanel.js` — Multi-slot save/load/delete panel
- `public/src/systems/ReplayManager.js` — Speedrun ghost recording, export/import with HMAC validation


## [1.0.0] - 2026-02-16

### Added
- Complete 12-level campaign across 3 acts (The Undergrid, The Midwire, The Spire)
- Full combat system with light/heavy attacks, block/parry, dodge
- 5 enemy types: Sentinel Drone, Hover Drone, Enforcer Mech, Warden Frame (boss), AXIOM Core (final boss)
- Multi-phase boss fights with telegraphed attacks
- Prince of Persia-style platforming: wall slide, ledge grab, variable jump, coyote time
- 6 in-engine cutscenes with character dialog
- 21 achievements system with notifications
- Speedrun mode with split times
- Top 10 leaderboard with initials entry
- Save/load system with auto-save at checkpoints
- Procedural audio via Web Audio API
- Procedural pixel-art graphics via Canvas 2D
- Particle effects system
- Main menu, pause menu, settings, game over, level complete screens
- Contextual tutorial prompts
- GitHub Pages auto-deployment workflow
