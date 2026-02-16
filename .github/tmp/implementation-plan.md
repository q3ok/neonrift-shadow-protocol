# NEONRIFT: SHADOW PROTOCOL — Gameplay & Systems Upgrade Implementation Plan

> **Date**: 2026-02-16
> **Scope**: 11 upgrade goals, ~35 files impacted, 5 phases
> **Constraint**: Vanilla JS, Canvas 2D, zero dependencies, 60 FPS budget, keyboard-only input

---

## 1. Executive Summary

This plan covers a major gameplay and systems upgrade for NEONRIFT: SHADOW PROTOCOL — a vanilla JS + Canvas 2D cyberpunk platformer. The 11 upgrade goals span hazard mechanics, combat readability, a new collectible type, tutorial completeness, a full difficulty system, game-over flow improvements, multi-slot saves, cutscene animation, progress indicators, speedrun ghost/replay, and an animation pass. The work is organized into 5 phases with strict dependency ordering: foundational data/config changes first (difficulty, save format), then core gameplay systems (hazards, combat, collectibles), then UI/UX layer (tutorials, menus, progress), then advanced features (replays, cutscene animation), and finally polish (animation pass). Each phase is designed so the game remains fully playable after every merge — no half-implemented features reach the main loop.

---

## 2. Dependency Graph

```
Phase 0: Foundation
  ├─ [5] Difficulty System (CONFIG restructure)
  ├─ [7] Multi-Slot Save (SaveManager rewrite)
  │
Phase 1: Core Gameplay
  ├─ [1] Hazard Systems ─────────────────────┐
  ├─ [2] Combat Readability ─────────────────┤
  ├─ [3] Life Shard Collectible ─────────────┤ (needs save format from Phase 0)
  │                                          │
Phase 2: UI/UX Layer                         │
  ├─ [4] Tutorial Completeness + Practice ───┤ (needs difficulty, Life Shard)
  ├─ [6] Game Over → Leaderboard Flow        │
  ├─ [9] Progress Indicator                  │
  │                                          │
Phase 3: Advanced Features                   │
  ├─ [8] Cutscene Animation                  │
  ├─ [10] Speedrun Ghost/Replay ─────────────┘ (needs difficulty for replay metadata)
  │
Phase 4: Polish
  └─ [11] Animation Pass (can start during Phase 1-3 incrementally)
```

**Critical dependencies:**
- Difficulty system (5) must exist before save slots (7) can store difficulty per slot
- Save format (7) must be finalized before Life Shard (3) persistence
- Difficulty (5) must exist before Tutorial Practice mode (4) can offer difficulty selection
- Replay format (10) depends on finalized input schema from Input.js, which is stable
- Animation pass (11) is cross-cutting but low-risk — can be interleaved

---

## 3. Phase 0 — Foundation (CONFIG & Persistence Restructure)

### 3.1 Goal 5: Difficulty System

**What changes:**
- Restructure `CONFIG` to make difficulty-affected values into functions or lookup tables instead of flat constants
- Add `CONFIG.DIFFICULTY` object with levels: `EASY`, `NORMAL`, `HARD`, `HARDCORE`
- Create a `DifficultyManager` class (new file: `public/src/systems/DifficultyManager.js`) that:
  - Stores current difficulty level
  - Provides `getParam(key)` method that returns difficulty-scaled values
  - Persists to localStorage under `neonrift_difficulty`
  - Handles Hardcore rules: permadeath flag, no difficulty downgrade, auto-leaderboard on death
- Define difficulty scaling multipliers per parameter group:
  - **Enemy**: health multiplier, damage multiplier, aggro range, attack speed
  - **Player**: damage taken multiplier, stamina regen rate, invincibility frame count
  - **Traps**: damage multiplier, timing adjustments
  - **Scoring**: score multiplier (Hardcore = 1.5x)

**Implementation steps:**
1. Add `DIFFICULTY` definitions block to `config.js` with named presets and per-parameter multipliers
2. Create `DifficultyManager.js` in `public/src/systems/` — singleton-style class with `init(level)`, `getMultiplier(category, param)`, `setDifficulty(level)`, `isHardcore()`, `canChangeTo(level)`
3. Wire `DifficultyManager` into `Game.js` constructor (new property `this.difficultyManager`)
4. Add difficulty selection sub-menu to `MainMenu.js` — shown after "NEW GAME" is selected, before starting level 0
5. Add "DIFFICULTY" option to `SettingsMenu.js` (mid-game change, greyed out if Hardcore)
6. Modify `Player.takeDamage()` to read damage multiplier from difficulty
7. Modify `Enemy` constructor / update to read health/damage multipliers
8. Modify `SpikeTrap` / `LaserTrap` damage to use difficulty multiplier
9. Add Hardcore-specific logic in `Game._updateGameOver()`: on death → auto-clear save → auto-initials-input → leaderboard
10. Add difficulty badge to `HUD.js` (small indicator in corner)

**Edge cases:**
- Changing difficulty mid-game does NOT retroactively affect already-spawned enemies (only new level loads)
- Hardcore: if player quits to menu, save is preserved; permadeath only triggers on HP=0
- Hardcore: leaderboard entries tagged as `[HC]` prefix on initials display
- Default difficulty if localStorage corrupted: NORMAL
- Difficulty level must be clamped to valid enum values on load

**Files impacted:**
| File | Change Type |
|------|-------------|
| `data/config.js` | Add `DIFFICULTY` definitions block |
| `systems/DifficultyManager.js` | **NEW FILE** |
| `core/Game.js` | Wire DifficultyManager, pass to entities |
| `entities/Player.js` | Read damage multiplier |
| `entities/Enemy.js` | Read health/damage multiplier in constructor |
| `entities/SpikeTrap.js` | Read damage multiplier |
| `entities/LaserTrap.js` | Read damage multiplier |
| `ui/MainMenu.js` | Add DifficultySelect sub-screen after NEW GAME |
| `ui/SettingsMenu.js` | Add DIFFICULTY item |
| `ui/HUD.js` | Show difficulty badge |

---

### 3.2 Goal 7: Multi-Slot Save System

**What changes:**
- Rewrite `SaveManager` to support 3 named save slots under `neonrift_save_0`, `neonrift_save_1`, `neonrift_save_2`
- Expand save data schema to include: difficulty level, maxHealth (for Life Shards), lifeShardsCollected, totalPlayTime
- Migration logic: on first load, detect old `neonrift_save` key → migrate to slot 0 → delete old key
- Create `SaveSlotUI` (new file: `public/src/ui/SaveSlotUI.js`) for Save/Load/Delete flow
- Add new game state `SAVE_SLOTS` to `CONFIG.STATES`

**Implementation steps:**
1. Define new save schema as JSDoc type in `SaveManager.js`:
   ```
   { slot, level, score, health, maxHealth, shardsCollected, collectedShardIds,
     lifeShardsCollected, checkpointX, checkpointY, difficulty, totalPlayTime, timestamp }
   ```
2. Rewrite `SaveManager` methods: `save(slot, data)`, `load(slot)`, `hasSave(slot)`, `clearSave(slot)`, `getAllSlots()` (returns metadata for UI), `migrateOldSave()`
3. Add `migrateOldSave()` — called once on construction; reads `neonrift_save`, writes to slot 0, removes old key
4. Create `SaveSlotUI.js` — canvas-drawn panel showing 3 slots with: level name, play time, date, difficulty badge, shard count. Actions: LOAD / NEW / DELETE / BACK
5. Add `SAVE_SLOTS` state to `CONFIG.STATES` and handle in `Game._update()` / `Game._render()`
6. Update `MainMenu.js`: "NEW GAME" → difficulty select → slot select (pick empty or overwrite). "CONTINUE" → slot select (pick occupied slot)
7. Update `Game._saveGame()` to pass current slot index
8. Update `Game._loadGame()` to accept slot index
9. Store active slot index in `Game` as `this._activeSaveSlot`

**Edge cases:**
- Overwrite confirmation: "SLOT 2 HAS DATA. OVERWRITE? [YES/NO]" — simple confirm sub-state
- All slots full + NEW GAME: user must pick a slot to overwrite
- Corrupted slot data: `JSON.parse` fails → treat slot as empty, warn to console
- Speedrun mode ignores save slots entirely (no saves)
- Hardcore mode: death clears slot automatically
- Migration only runs once, guarded by checking if old key exists AND no slot-0 key exists

**Files impacted:**
| File | Change Type |
|------|-------------|
| `systems/SaveManager.js` | Major rewrite |
| `ui/SaveSlotUI.js` | **NEW FILE** |
| `data/config.js` | Add `SAVE_SLOTS` state |
| `core/Game.js` | Add SAVE_SLOTS state handling, slot tracking |
| `ui/MainMenu.js` | Change NEW GAME / CONTINUE flow |

---

## 4. Phase 1 — Core Gameplay

### 4.1 Goal 1: Hazards as Real Gameplay Systems

**What changes:**
- Traps damage enemies too (not just player)
- SpikeTrap: enemy corpse on spikes locks them extended; running through already-extended spikes within the same extension cycle doesn't re-damage
- Tile-type-4 hazard tiles damage enemies as well as player
- Consider fall damage (configurable via difficulty)

**Implementation steps:**
1. Add `damagesEntity(entity)` method to `Trap` base class (mirrors `damagesPlayer` signature)
2. Override in `SpikeTrap`: check AABB against entity, identical to `damagesPlayer` but for generic `{x,y,width,height}` — rename internal method to `_overlapsRect(rect)` and use in both
3. Override in `LaserTrap`: same pattern
4. Add `_lockedOpen` state to `SpikeTrap` — when an enemy dies on the spike, set `_lockedOpen = true`, keep `_extended = true`, skip timer until corpse removed
5. Add damage cooldown tracking to `SpikeTrap`: store `_lastDamagedFrame` per entity (WeakMap or Set of entity references). On damage, record frame. In `damagesPlayer`/`damagesEntity`, if entity was damaged in this extension cycle, return false
6. In `Game._updatePlaying()`, after trap→player check, add loop: for each trap, for each enemy, check `trap.damagesEntity(enemy)` → call `enemy.takeDamage()` with neutral knockback
7. In `Game._updatePlaying()`, add tile hazard check for enemies: if enemy overlaps HAZARD tile (type 4), deal 1 damage per frame (with cooldown timer)
8. (Optional, difficulty-gated) Add fall damage: in `Player.js`, track frames of continuous falling. If landing velocity > threshold (e.g., > 14), take 1 damage. Threshold configurable via difficulty. Disabled on EASY.
9. Add new particle effect `hazardSparks` to `ParticleSystem` for trap→enemy kills

**Edge cases:**
- Spikes with locked-open state: when does it unlock? — when the dead enemy's `active` becomes false (after death timer expires) and enemy is filtered out of `this.enemies`
- Multiple enemies on same spike: lock stays until ALL corpses clear
- Player invincibility MUST prevent re-damage from spike but NOT consume the spike's "already damaged this cycle" flag — separate tracking for player vs enemies
- LaserTrap damage to enemy: should use contact damage, not the full "isAttacking" flow (enemies don't block lasers)
- Boss enemies should NOT be damaged by traps (would trivialize fights) — add `this.trapImmune = false` to `Enemy` base, set `true` in `WardanFrame` and `AxiomCore`
- Fall damage: do NOT apply if player is in WALL_SLIDE state (controlled descent)

**Files impacted:**
| File | Change Type |
|------|-------------|
| `entities/Trap.js` | Add `damagesEntity()`, `_overlapsRect()` |
| `entities/SpikeTrap.js` | Add lock state, damage cooldown tracking |
| `entities/LaserTrap.js` | Add `damagesEntity()` |
| `entities/Enemy.js` | Add `trapImmune` property |
| `entities/WardanFrame.js` | Set `trapImmune = true` |
| `entities/AxiomCore.js` | Set `trapImmune = true` |
| `entities/Player.js` | Add fall damage tracking (optional) |
| `core/Game.js` | Add trap→enemy loop, tile hazard→enemy check |
| `rendering/ParticleSystem.js` | Add `hazardSparks` effect |
| `data/config.js` | Add `FALL_DAMAGE_THRESHOLD`, `FALL_DAMAGE_AMOUNT` |

---

### 4.2 Goal 2: Combat Readability & Depth

**What changes:**
- Enemy HP bars above their heads
- Enemy corpses remain visible briefly before fading
- Boss name display during boss fights
- Attack telegraphs (visual wind-up indicators) on all enemy types
- Basic targeting priority (nearest enemy highlighted)

**Implementation steps:**
1. **Enemy HP bars**: In each enemy's `render()` (or in a shared `Enemy.renderHealthBar()` method), draw a small bar above the entity: background `#1a1a2e`, fill color based on health %, width proportional to entity width. Only show when health < maxHealth (hide at full HP to reduce clutter).
2. **Enemy corpses**: Change `Enemy.update()` DEAD state: instead of `this.active = false` after 30 frames, extend death to 60 frames with alpha fade. Add `_deathAlpha` property. In `render()`, apply `ctx.globalAlpha = this._deathAlpha` during DEAD state. After alpha reaches 0, set `active = false`.
3. **Boss name**: Add `this.displayName` property to `Enemy` base (default `null`). Set in `WardanFrame` (`'WARDAN FRAME'`) and `AxiomCore` (`'AXIOM CORE'`). In `Game._renderGame()`, after rendering enemies, check if any boss enemy exists and is active → render boss name + large HP bar at top-center of screen (below HUD, above gameplay).
4. **Attack telegraphs**: Add visual indicators per enemy type:
   - `SentinelDrone`: 10-frame glow on weapon before attack (amber flash rectangle)
   - `HoverDrone`: charging glow on projectile emitter point before firing
   - `EnforcerMech`: already has 45-frame windup — add red warning rectangle at attack zone
   - Bosses: phase-specific telegraph indicators (color-coded: red = danger area)
5. **Targeting priority**: In `Game._updatePlaying()`, compute nearest attackable enemy to player. Store as `this._targetedEnemy`. In render, draw a subtle cyan bracket/outline around targeted enemy. Targeting is informational only (no lock-on mechanic) — just visual cue.

**Edge cases:**
- HP bar positioning: must account for camera offset. Bar drawn in entity render method, which already receives `camX/camY`
- Multiple bosses in arena: show the primary boss name (the one currently active and not dead)
- Corpse fade must not interfere with death particles — particles are spawned at death moment, corpse visual is separate
- Targeting: if no enemies on screen, `_targetedEnemy = null`. If player is in DEAD state, clear target
- Telegraph warnings must have clear color distinction from normal enemy glow (use pulsing red, not cyan/amber)
- SpriteRenderer already handles all enemy drawing — telegraphs could be drawn in the entity's `render()` method or as overlays in SpriteRenderer static methods

**Files impacted:**
| File | Change Type |
|------|-------------|
| `entities/Enemy.js` | Add `renderHealthBar()`, `_deathAlpha`, `displayName` |
| `entities/SentinelDrone.js` | Add telegraph data to render |
| `entities/HoverDrone.js` | Add telegraph data to render |
| `entities/EnforcerMech.js` | Add telegraph render (red zone) |
| `entities/WardanFrame.js` | Add `displayName`, telegraph indicators |
| `entities/AxiomCore.js` | Add `displayName`, telegraph indicators |
| `core/Game.js` | Add targeting computation, boss bar rendering |
| `rendering/SpriteRenderer.js` | Add telegraph drawing helpers, boss HP bar |
| `ui/HUD.js` | Add boss name/HP bar section (or render in Game) |

---

### 4.3 Goal 3: Life Shard Collectible

**What changes:**
- New collectible type: `LifeShard` — collecting N (e.g., 5) grants +1 max HP (up to a cap of 8)
- Integrate into level data, scoring, save system, HUD, and achievements

**Implementation steps:**
1. Create `LifeShard.js` in `public/src/entities/` — similar to `DataShard` but magenta-colored, heart-like shape. Properties: `x`, `y`, `id`, `collected`, `frame`. Method: `checkCollect(player)` → returns true on overlap
2. Add `drawLifeShard()` to `SpriteRenderer.js` — pulsing magenta diamond/heart shape
3. Add `lifeShard` case to `EntityFactory.createCollectible()` (or new static method `createLifeShard()`)
4. Add `lifeShards` array to level data format; place 2–4 per level (24–48 total across 12 levels)
5. Add to `Player`: `lifeShardsCollected` counter, `LIFE_SHARDS_PER_HP` constant (5), `MAX_MAX_HEALTH` constant (8). When collecting, increment counter; if counter reaches threshold, reset counter, increment `maxHealth`, heal 1, play special sound
6. In `Game._updatePlaying()`: add lifeShard collection loop (similar to DataShard loop)
7. In `Game._doStartLevel()`: create lifeShards from level data, filter by `_collectedLifeShardIds`
8. Update `SaveManager` schema: add `lifeShardsCollected`, `collectedLifeShardIds`, `maxHealth`
9. Update `HUD.render()`: show Life Shard counter (e.g., "♥ 3/5" near health bar)
10. Add `life_shard_upgrade` achievement: "Increase your maximum health"
11. Update level data in `levels.js` with lifeShard placements

**Edge cases:**
- Player already at MAX_MAX_HEALTH: Life Shards still collectible for score, but no HP upgrade
- Loading a save with upgraded maxHealth: ensure `Player.maxHealth` is restored from save (not just from CONFIG)
- Life Shard IDs must be globally unique (separate namespace from DataShard IDs to avoid collisions; prefix like `LS_1`, `LS_2` or numerical range 1000+)
- Speedrun mode: Life Shards still present and collectible (they affect gameplay, not just score)
- Hardcore mode: Life Shards are especially valuable — no special treatment needed

**Files impacted:**
| File | Change Type |
|------|-------------|
| `entities/LifeShard.js` | **NEW FILE** |
| `entities/EntityFactory.js` | Add `createLifeShard()` |
| `entities/Player.js` | Add lifeShard counter, max HP upgrade logic |
| `rendering/SpriteRenderer.js` | Add `drawLifeShard()` |
| `data/config.js` | Add `LIFE_SHARD` constants |
| `data/levels.js` | Add lifeShard placements per level |
| `data/achievements.js` | Add life_shard_upgrade achievement |
| `systems/SaveManager.js` | Extend save schema |
| `systems/AchievementManager.js` | Handle new achievement |
| `core/Game.js` | Add lifeShard collection loop, persist IDs |
| `ui/HUD.js` | Show Life Shard progress |

---

## 5. Phase 2 — UI/UX Layer

### 5.1 Goal 4: Tutorial Completeness + Practice Mode

**What changes:**
- Add missing tutorial prompts: X (heavy attack), C (block), wall slide, stamina, hazards, pickups, checkpoints, pause
- Create a TRAINING arena level (level index -1 or special mode) with all mechanics present
- Practice mode accessible from main menu

**Implementation steps:**
1. Audit `Tutorial.js` trigger actions — add new cases: `heavy_attack` (triggered by X), `block` (triggered by C hold), `wall_slide` (triggered by wall contact + air), `stamina_warning` (shown when stamina < 30%), `hazard_warning` (proximity to hazard tile/trap), `pickup` (proximity to health pack), `checkpoint` (proximity to checkpoint tile), `pause` (auto-shown at level start of level 1)
2. Update `Tutorial.update()` switch cases for each new trigger action
3. Create `TRAINING` level data in `levels.js` — a self-contained arena with:
   - Flat platforms with a SentinelDrone for combat practice
   - Spikes and laser trap section
   - Wall-slide corridor
   - Ledge-grab section
   - DataShard and HealthPack and LifeShard examples
   - Checkpoint
   - Tutorial prompts at each section
4. Add `'TRAINING'` to `MainMenu.items` (between SPEEDRUN and ACHIEVEMENTS)
5. In `Game._updateMenu()`, handle `'TRAINING'` action: start training level with a flag `this._trainingMode = true`
6. Training mode: no saves, no scoring, no achievements; exit returns to menu
7. Update level 1 tutorial data in `levels.js` to include the new prompt types

**Edge cases:**
- Training level must not count toward speedrun or leaderboard
- Training level exit → return to MENU, not LEVEL_COMPLETE
- If player dies in training, auto-respawn at training start (no game over)
- Difficulty still applies in training mode (so player can test at their difficulty)
- Tutorial prompts are already proximity-based (dx < 160, dy < 120) — new prompts use same system
- Wall slide prompt: triggered by `player.state === 'WALL_SLIDE'` rather than an input — need to add state-based triggers to Tutorial, not just input-based
- Stamina warning: triggered by game state, not player position — handle as a special "global" prompt rendered at fixed screen position

**Files impacted:**
| File | Change Type |
|------|-------------|
| `ui/Tutorial.js` | Add new trigger actions, state-based triggers |
| `data/levels.js` | Add TRAINING level, update level 1 tutorials |
| `ui/MainMenu.js` | Add TRAINING menu item |
| `core/Game.js` | Add training mode flag, training-specific logic |

---

### 5.2 Goal 6: Game Over Flow + Leaderboard

**What changes:**
- Add "END GAME" option on GameOverScreen (alongside RETRY and QUIT TO MENU)
- "END GAME" records incomplete run score to leaderboard (if qualifying)
- Score from incomplete run is tagged differently in leaderboard display

**Implementation steps:**
1. Add `'END GAME'` to `GameOverScreen.items` array (between RETRY and QUIT TO MENU)
2. In `Game._updateGameOver()`, handle `'END GAME'` action:
   - Calculate final score (current session score)
   - Calculate total play time
   - Check leaderboard qualification via `leaderboardPanel.qualifies(score)`
   - If qualifies: go to INITIALS_INPUT state
   - If not: go to MENU
3. Add `incomplete` flag to leaderboard entries: `{ name, score, time, incomplete: true }`
4. In `LeaderboardPanel.render()`, show `*` or `[DNF]` suffix next to incomplete entries
5. Update `LeaderboardPanel.addEntry()` to accept optional `incomplete` parameter
6. Ensure Hardcore mode death already routes through this flow (from Phase 0)

**Edge cases:**
- "END GAME" from level 1 with score 0: still qualifies if leaderboard has fewer than 10 entries
- Multiple deaths on same level: score accumulates, so repeated "die → retry" inflate time but keep score
- If player selects "END GAME" then backs out of initials input: return to Game Over, not menu (need cancel handling in InitialsInput)
- InitialsInput currently has no cancel option — add Escape handling to return to game over screen

**Files impacted:**
| File | Change Type |
|------|-------------|
| `ui/GameOverScreen.js` | Add END GAME item |
| `ui/LeaderboardPanel.js` | Add incomplete flag, render DNF tag |
| `ui/InitialsInput.js` | Add Escape cancel support, returnState |
| `core/Game.js` | Handle END GAME action, track return state |

---

### 5.3 Goal 9: Progress Indicator

**What changes:**
- Show Act number + Level number in HUD (e.g., "ACT 1 — LEVEL 3/4")
- Show collectibles progress: DataShards collected vs total, LifeShards collected

**Implementation steps:**
1. Add `setLevelInfo(act, levelInAct, totalInAct, levelName)` method to `HUD`
2. Call from `Game._doStartLevel()` with data from `LevelManager`
3. In `HUD.render()`, draw act/level indicator below score (top-right area): `"ACT {n} // {levelInAct}/{totalInAct}"`
4. Add `LevelManager` helper: `getLevelInActIndex()`, `getLevelsInCurrentAct()` — derived from level data's `act` field
5. Update shard display in HUD: change from `"SHARDS: {n}"` to `"SHARDS: {n}/{total}"` (total is `Game._totalShards`)
6. Pass totalShards and lifeShard progress to HUD via new properties

**Edge cases:**
- Training level has no act — display "TRAINING" instead of act/level
- Speedrun mode: show level progress but style differently (no act narrative)
- Boss levels: could show "BOSS" tag instead of normal level indicator

**Files impacted:**
| File | Change Type |
|------|-------------|
| `ui/HUD.js` | Add progress display, shard total |
| `level/LevelManager.js` | Add act/level helpers |
| `core/Game.js` | Pass level info to HUD |

---

## 6. Phase 3 — Advanced Features

### 6.1 Goal 8: Cutscene Animation Upgrade

**What changes:**
- Expand `CutsceneManager` to support animated sequences: camera pan, character walk-on, timed events
- Add camera motion (smooth pan between positions)
- Add character sprite movement within cutscene frame
- No replay on retry (cutscenes only play once per session per level)

**Implementation steps:**
1. Extend step types in `CutsceneManager` beyond `dialog`/`transition`/`scene`/`text`:
   - `camera_pan`: `{ type: 'camera_pan', fromX, fromY, toX, toY, duration }` — smooth lerp
   - `char_move`: `{ type: 'char_move', character, fromX, fromY, toX, toY, duration }` — draw character sprite moving across scene
   - `timed_event`: `{ type: 'timed_event', events: [{frame, action}], duration }` — fire events at specific frames (particles, sounds, screen shake)
   - `animated_scene`: `{ type: 'animated_scene', background, characters: [{name, x, y, animation}], duration}` — render a full animated scene with multiple moving elements
2. Add `_cameraX`, `_cameraY` state to CutsceneManager for pan tracking
3. Add `_characters` array to CutsceneManager for tracking on-screen character positions during animated sequences
4. Reuse `SpriteRenderer.drawPlayer()` etc. for character rendering in cutscenes
5. Add `_seenCutscenes` Set to `Game` — tracks cutscene IDs played this session
6. In `Game._startLevel()` / `Game._completeLevel()`: check `_seenCutscenes` before playing cutscene. On retry of a level, cutscene won't replay.
7. Update cutscene data in `cutscenes.js` to use new step types for at least the intro and ending cutscenes
8. Keep backward compatibility: existing `dialog`/`transition`/`scene`/`text` steps unchanged

**Edge cases:**
- Camera pan calculation: use standard lerp `from + (to - from) * progress`, ease with smoothstep
- Character animation in cutscene: limited to walk cycle + idle — reuse Player/Enemy render code but in screen-space (no tile collision)
- Cutscene skip (hold Escape): must interrupt camera pan / char_move cleanly — jump to final positions
- `_seenCutscenes` is session-only (not persisted) — fresh session always shows cutscenes on first play through each level
- Performance: animated cutscenes add draw calls — limit to ~5 characters on screen, reuse rain particle system

**Files impacted:**
| File | Change Type |
|------|-------------|
| `story/CutsceneManager.js` | Major addition of animation step types, camera/character state |
| `story/cutscenes.js` | Update cutscene data with new step types |
| `core/Game.js` | Add `_seenCutscenes` Set, check before playing |
| `rendering/SpriteRenderer.js` | Possibly add cutscene-specific character drawing helpers |

---

### 6.2 Goal 10: Speedrun Ghost/Replay

**What changes:**
- Record player input frames during gameplay → export as replay
- Import replay → render as a "ghost" overlay during live play
- Replay export/import with security validation

**Implementation steps:**
1. Create `ReplayRecorder` class (new file: `public/src/systems/ReplayRecorder.js`):
   - Records one frame entry per game frame: `{ keys: bitmask, x, y }` — compact format
   - Key bitmask: bit 0=left, 1=right, 2=up, 3=down, 4=jump, 5=attackLight, 6=attackHeavy, 7=dodge
   - Also records: x/y position (for ghost rendering even if physics drift)
   - Max recording length: 108,000 frames (~30 min at 60 FPS) = ~4MB uncompressed
2. Create `ReplayGhost` class (new file: `public/src/systems/ReplayGhost.js`):
   - Reads a replay frame array
   - Per frame: return position for rendering ghost sprite
   - Ghost rendered as semi-transparent cyan outline of player
3. **Export format**: JSON with envelope:
   ```
   { version: 1, game: 'neonrift', level: index, difficulty: level,
     date: ISO8601, checksum: HMAC-SHA256(frames, salt), frames: [...] }
   ```
4. **Security for import**:
   - Validate `version`, `game`, `level` fields exist and are correct types
   - Validate `frames` array length is reasonable (< 120,000)
   - Validate each frame entry has correct shape (3 numbers, keys is 8-bit int, x/y are within level bounds)
   - Compute checksum of frames array and compare with stored checksum using a fixed salt (not secret — just integrity check against casual tampering)
   - **DO NOT** use `eval()` or `new Function()` on any imported data
   - `JSON.parse()` inside try/catch with size limit check on raw string (< 10MB)
   - Sanitize all numeric values: `Number.isFinite()`, clamp to bounds
5. **Export mechanism**: After speedrun completion, offer "EXPORT REPLAY" button → copies JSON to clipboard via `navigator.clipboard.writeText()` (fallback: create hidden textarea, select, execCommand)
6. **Import mechanism**: "IMPORT GHOST" option in speedrun pre-start menu → reads from clipboard or user pastes into a textarea. Parse, validate, store in memory (not localStorage — too large)
7. In `Game._renderGame()`: if ghost active, render ghost sprite at recorded position for current frame
8. Add ghost toggle in speedrun HUD

**Edge cases:**
- Replay drift: if game physics change between recording and playback, ghost position diverges. Mitigation: record x/y positions, not just inputs — ghost always shows recorded path
- Replay from different difficulty: allow display (it's just visual), but tag it in metadata
- Clipboard API requires HTTPS or localhost; GitHub Pages uses HTTPS ✓
- Clipboard API may be denied — show error message in UI, log to console
- Replay too large for clipboard: compress with simple RLE on frame data before export (many frames have identical keys bitmask)
- Importing replay of wrong level: validate `level` field, show error if mismatch
- No timing drift: ghost advances one frame per game frame (fixed timestep guarantees sync)

**Security considerations (CRITICAL):**
- **Input validation**: Every field in imported JSON must be type-checked. No prototype pollution (`Object.create(null)` for parsed data or explicit field extraction)
- **No code execution**: Never evaluate imported data as code
- **Size limits**: Reject imports > 10MB raw string length before parsing
- **Frame validation**: Each frame must be `[number, number, number]` with `keys ∈ [0,255]`, `x ∈ [0, levelPixelWidth]`, `y ∈ [0, levelPixelHeight]`
- **Checksum**: HMAC-SHA256 using Web Crypto API (`crypto.subtle.importKey` + `crypto.subtle.sign`). Salt is a hardcoded string (not a secret — prevents accidental corruption, not adversarial modification). If crypto.subtle unavailable, fall back to simple CRC32
- **No localStorage**: Replays are session-only (held in memory). Too large for localStorage's 5MB limit
- **No `innerHTML`**: All UI rendered on Canvas — no DOM injection risk

**Files impacted:**
| File | Change Type |
|------|-------------|
| `systems/ReplayRecorder.js` | **NEW FILE** |
| `systems/ReplayGhost.js` | **NEW FILE** |
| `core/Game.js` | Wire recorder during speedrun, ghost during playback, export/import flow |
| `core/Input.js` | Add `toBitmask()` method for compact recording |
| `rendering/SpriteRenderer.js` | Add `drawGhost()` method |
| `ui/HUD.js` | Add ghost toggle indicator |
| `ui/LevelCompleteScreen.js` | Add EXPORT REPLAY option (speedrun only) |

---

## 7. Phase 4 — Polish

### 7.1 Goal 11: Animation Pass

**What changes:**
- Expand character/enemy/hazard animations to be more fluid
- Add more animation frames and state transitions
- Maintain 60 FPS budget

**Implementation steps:**
1. **Player animation improvements** in `SpriteRenderer.drawPlayer()`:
   - Add arm swing during RUN (oscillating arm position)
   - Add anticipation frame before JUMP (crouch for 2 frames)
   - Add landing squash when transitioning from FALL → IDLE/RUN (2-frame squash)
   - Add attack swing arc (curved slash line instead of straight rectangle)
   - Add dodge afterimage trail (3 fading copies at previous positions)
   - Add wall slide particles (sparks at wall contact point)
   - Add ledge grab hand animation (reaching motion)
2. **Enemy animation improvements**:
   - `SentinelDrone`: bobbing patrol walk, weapon raise during attack
   - `HoverDrone`: thruster flame particles, rotation during movement
   - `EnforcerMech`: heavy footstep screen shake (micro-shake 1px), steam vents during idle
   - Boss phases: each phase transition gets a brief transformation sequence
3. **Hazard animation improvements**:
   - Spikes: smooth extend/retract with easing (not instant toggle)
   - Lasers: startup flicker before full activation, width pulse
   - Hazard tiles (type 4): add subtle particle bubbling effect
4. **Particle system expansion**:
   - Increase pool from 300 to 500 (if needed based on profiling)
   - Add new effects: dust trail (running), impact stars (landing), energy wisps (near bosses)
5. **Performance budget**:
   - Profile each added draw call
   - Use `requestAnimationFrame` timestamp to verify frame time stays < 16.67ms
   - If over budget: reduce particle counts, simplify distant entity animations
   - Use `ctx.save()`/`ctx.restore()` judiciously (each pair costs ~0.1ms)

**Edge cases:**
- Anticipation frame before jump: must not delay actual jump input response — animation is cosmetic overlay, physics jumps immediately
- Landing squash: only on landing from > N frames airborne (prevent constant squash on small steps)
- Dodge afterimage: store 3 previous {x, y, facing} in ring buffer on Player
- Particle pool exhaustion: existing pool reuse strategy handles this, but more effects increase pressure — monitor
- Low-end devices: if `performance.now()` shows frame time > 20ms consistently, reduce particle counts dynamically (adaptive quality)

**Files impacted:**
| File | Change Type |
|------|-------------|
| `rendering/SpriteRenderer.js` | Major expansion of all draw methods |
| `rendering/ParticleSystem.js` | New particle types, pool size increase |
| `entities/Player.js` | Add animation state data (squash, afterimage buffer) |
| `entities/SentinelDrone.js` | Add animation state data |
| `entities/HoverDrone.js` | Add animation state data |
| `entities/EnforcerMech.js` | Add micro-shake, steam particles |
| `entities/WardanFrame.js` | Phase transition animation |
| `entities/AxiomCore.js` | Phase transition animation |
| `entities/SpikeTrap.js` | Smooth extend/retract easing |
| `entities/LaserTrap.js` | Startup flicker animation |
| `level/TileMap.js` | Hazard tile particle effect |

---

## 8. Security Considerations Summary

| Area | Risk | Mitigation |
|------|------|------------|
| Replay import | Code injection via crafted JSON | Strict JSON.parse, type validation per field, no eval/Function, size limit |
| Replay import | Prototype pollution | Extract known fields only into fresh object, or use `Object.create(null)` |
| Replay import | DoS via huge payload | 10MB raw string limit, 120K frame limit, reject before parsing |
| Replay checksum | Casual tampering | HMAC-SHA256 via Web Crypto API with known salt |
| localStorage | Quota exhaustion | try/catch on all writes, graceful fallback |
| localStorage | Data corruption | JSON.parse in try/catch, treat corrupt data as empty |
| Save migration | Data loss | Migration only runs if old key exists AND new key doesn't; never delete old key until new key confirmed written |
| Difficulty | Invalid value injection | Clamp/validate difficulty enum on load; default to NORMAL |
| Clipboard API | Permission denied | try/catch, show user-friendly error message on Canvas |
| Input recording | Memory exhaustion | Cap recording at 108K frames; preallocate typed array |

---

## 9. Complete File Impact Map

| File | Goals Touching It | Change Scope |
|------|-------------------|--------------|
| `data/config.js` | 1, 3, 5, 7 | Add DIFFICULTY, LIFE_SHARD, FALL_DAMAGE, SAVE_SLOTS constants |
| `data/levels.js` | 3, 4 | Add lifeShard placements, TRAINING level, new tutorial prompts |
| `data/achievements.js` | 3 | Add life_shard_upgrade achievement |
| `core/Game.js` | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 | Most-changed file — all features route through here |
| `core/Input.js` | 10 | Add toBitmask() for replay |
| `core/Camera.js` | 8 | (Minor) cutscene camera pan hooks |
| `core/Collision.js` | — | No changes expected |
| `core/Physics.js` | — | No changes expected |
| `core/AudioManager.js` | 3, 11 | New sound effects (lifeShard collect, upgrade) |
| `entities/Player.js` | 1, 3, 5, 11 | Fall damage, lifeShard, difficulty, animation data |
| `entities/Enemy.js` | 1, 2, 5 | trapImmune, HP bar, corpse fade, difficulty scaling |
| `entities/SentinelDrone.js` | 2, 11 | Telegraph, animation |
| `entities/HoverDrone.js` | 2, 11 | Telegraph, animation |
| `entities/EnforcerMech.js` | 2, 11 | Telegraph, animation |
| `entities/WardanFrame.js` | 1, 2, 11 | trapImmune, displayName, telegraph, animation |
| `entities/AxiomCore.js` | 1, 2, 11 | trapImmune, displayName, telegraph, animation |
| `entities/Trap.js` | 1 | Add damagesEntity(), _overlapsRect() |
| `entities/SpikeTrap.js` | 1, 11 | Lock state, cooldown, smooth animation |
| `entities/LaserTrap.js` | 1, 11 | damagesEntity(), flicker animation |
| `entities/DataShard.js` | — | No changes expected |
| `entities/HealthPack.js` | — | No changes expected |
| `entities/LifeShard.js` | 3 | **NEW FILE** |
| `entities/EntityFactory.js` | 3 | Add createLifeShard() |
| `entities/Projectile.js` | — | No changes expected |
| `level/LevelManager.js` | 9 | Act/level helper methods |
| `level/TileMap.js` | 1, 11 | Hazard tile enemy damage check helper, particle effect |
| `rendering/Renderer.js` | — | No changes expected |
| `rendering/SpriteRenderer.js` | 2, 3, 10, 11 | HP bars, telegraph, lifeShard, ghost, animation expansion |
| `rendering/ParticleSystem.js` | 1, 11 | hazardSparks, new particle types, pool adjustment |
| `rendering/Effects.js` | — | No changes expected |
| `rendering/BitmapFont.js` | — | No changes expected |
| `story/CutsceneManager.js` | 8 | Animation step types, camera/character state |
| `story/cutscenes.js` | 8 | Updated cutscene data |
| `systems/SaveManager.js` | 3, 5, 7 | Multi-slot rewrite, schema expansion |
| `systems/ScoreManager.js` | 6 | Minor: incomplete run flag |
| `systems/AchievementManager.js` | 3 | Handle new achievement |
| `systems/DifficultyManager.js` | 5 | **NEW FILE** |
| `systems/ReplayRecorder.js` | 10 | **NEW FILE** |
| `systems/ReplayGhost.js` | 10 | **NEW FILE** |
| `ui/MainMenu.js` | 4, 5, 7 | Difficulty select, training, save slot flow |
| `ui/PauseMenu.js` | — | No changes expected |
| `ui/HUD.js` | 2, 3, 5, 9, 10 | Boss bar, lifeShard counter, difficulty badge, progress, ghost |
| `ui/GameOverScreen.js` | 6 | Add END GAME option |
| `ui/LevelCompleteScreen.js` | 10 | Add EXPORT REPLAY option |
| `ui/SettingsMenu.js` | 5 | Add DIFFICULTY item |
| `ui/AchievementsPanel.js` | — | No changes expected |
| `ui/LeaderboardPanel.js` | 6 | Incomplete run tag |
| `ui/InitialsInput.js` | 6 | Add Escape cancel |
| `ui/Tutorial.js` | 4 | New trigger types |
| `ui/SaveSlotUI.js` | 7 | **NEW FILE** |

**New files total: 5** (`DifficultyManager.js`, `SaveSlotUI.js`, `LifeShard.js`, `ReplayRecorder.js`, `ReplayGhost.js`)

---

## 10. Open Questions

1. **Fall damage**: Should this be a difficulty-only feature (Hard/Hardcore) or always on? Recommendation: Hard+ only, disabled by default.
2. **Life Shard threshold**: 5 shards per HP upgrade — is this the right number? Too many shards per level makes it trivial; too few makes it frustrating. Recommendation: 5 shards, 3 per level, ~7 total upgrades possible across 12 levels (total ~36 life shards).
3. **Training level**: Should it be accessible during a run (from pause menu), or only from main menu? Recommendation: main menu only — simpler implementation, avoids save state issues.
4. **Replay compression**: RLE enough, or should we implement LZ-style compression? Recommendation: RLE for v1 (typically 3-5x compression for platformer input), add better compression later if needed.
5. **Cutscene animation scope**: How many of the 6 cutscenes get full animation vs. just camera pan upgrades? Recommendation: intro + ending get full animation; mid-game cutscenes get camera pans only.
6. **Ghost visibility**: Should the ghost be toggleable during gameplay (hotkey) or only set before level start? Recommendation: toggleable via a hotkey (G key) during speedrun play.
7. **Difficulty naming**: EASY / NORMAL / HARD / HARDCORE, or lore-themed names (CIVILIAN / OPERATIVE / AGENT / SHADOW PROTOCOL)? Recommendation: lore-themed names with standard labels in parentheses.
8. **Max save slots**: 3 is sufficient? Some players may want more. Recommendation: 3 is fine for a single-player platformer; keep UI simple.
9. **Leaderboard separation**: Should different difficulties have separate leaderboards? Recommendation: single leaderboard with difficulty tag displayed, sorted by score regardless of difficulty.
10. **Corpse interaction with spikes**: Should player corpse on spikes also lock them? Recommendation: no — player dies, game over screen shows; no need for spike lock on player corpse.

---

## 11. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| `Game.js` becomes unmanageable (currently 1009 lines, every feature adds more) | HIGH | MEDIUM | Extract `_updatePlaying()` sub-loops into helper methods; consider splitting Game.js into Game + GameplayManager. Cap at 1500 lines. |
| Difficulty multiplier breaks enemy balance | MEDIUM | HIGH | Test each enemy type at each difficulty; start with conservative multipliers (EASY=0.7, NORMAL=1.0, HARD=1.3, HARDCORE=1.5) |
| Save migration loses data | LOW | CRITICAL | Write migration with rollback: don't delete old key until new key confirmed written. Add `migrationVersion` field. |
| Replay files too large for clipboard | MEDIUM | LOW | RLE compression on frame data; warn user if > 2MB after compression |
| Animation pass drops FPS below 60 | MEDIUM | HIGH | Profile after each batch of changes; set performance budget per draw method; have kill switch (reduce particles, simplify draw) |
| Cutscene animation makes CutsceneManager too complex (already 757 lines) | HIGH | MEDIUM | New step types should be self-contained handlers; consider extracting animation logic to `CutsceneAnimator.js` helper class |
| Feature interaction bugs (difficulty × hazards × fall damage × traps × enemies) | HIGH | MEDIUM | Systematic testing matrix: each enemy type × each difficulty × with/without traps. Test at least EASY and HARDCORE extremes. |
| localStorage quota overflow (3 save slots + leaderboard + achievements + settings + speedrun) | LOW | MEDIUM | Calculate max storage: ~50KB total — well within 5MB limit. Add storage estimation in SaveManager. |
| HMAC checksum fails on some browsers | LOW | LOW | Feature-detect `crypto.subtle`; fallback to simple CRC32 or skip checksum validation |
| Player discovers training level bypasses achievements | LOW | LOW | Already mitigated: training mode flag blocks all achievement tracking |

---

## 12. Testing Strategy

Since there is no automated test framework, each phase should include:

1. **Pre-merge checklist** (manual):
   - [ ] Game starts from fresh state (no localStorage)
   - [ ] NEW GAME → play through levels 1-3 without crash
   - [ ] CONTINUE from save works
   - [ ] Speedrun mode works (timer, splits, no saves)
   - [ ] All 10 game states are reachable and functional
   - [ ] 60 FPS maintained (check via browser DevTools Performance panel)

2. **Feature-specific tests** (per goal):
   - Goal 1: Lure enemy onto spikes → enemy takes damage; die on spikes → spikes lock; move through extended spikes → only damaged once
   - Goal 2: Damage enemy → HP bar appears; kill enemy → corpse fades; enter boss room → boss name shows
   - Goal 3: Collect 5 life shards → max HP increases; save → load → max HP preserved
   - Goal 4: Start training → all tutorial prompts appear; heavy attack tutorial responds to X key
   - Goal 5: Select HARD → enemies deal more damage; select HARDCORE → die → save cleared
   - Goal 6: Die → select END GAME → enter initials → appears on leaderboard with [DNF]
   - Goal 7: Create saves in 3 slots → load each → correct state; delete slot → confirmed empty
   - Goal 8: Play cutscene with camera pan → smooth movement; skip cutscene → clean state; retry → no re-play
   - Goal 9: Check HUD shows "ACT 1 // 2/4" on level 2; shards show collected/total
   - Goal 10: Complete speedrun → export replay → import in new session → ghost visible
   - Goal 11: Run → leg animation; jump → anticipation squash; dodge → afterimage trail

3. **Regression**: Run `node scripts/validate-levels.js` after any `levels.js` change

---

## 13. Estimated Effort Per Phase

| Phase | Goals | Estimated Scope | Risk |
|-------|-------|----------------|------|
| Phase 0: Foundation | 5, 7 | ~800 new/changed lines across 8 files + 2 new | Medium |
| Phase 1: Core Gameplay | 1, 2, 3 | ~1200 new/changed lines across 15 files + 1 new | Medium-High |
| Phase 2: UI/UX | 4, 6, 9 | ~500 new/changed lines across 8 files | Low-Medium |
| Phase 3: Advanced | 8, 10 | ~1000 new/changed lines across 8 files + 2 new | High |
| Phase 4: Polish | 11 | ~600 changed lines across 12 files | Medium |
| **Total** | | **~4100 lines across ~35 files, 5 new files** | |

---

## 14. Implementation Order (Final)

```
PHASE 0 — FOUNDATION
  Step 0.1: Add DIFFICULTY definitions to config.js
  Step 0.2: Create DifficultyManager.js
  Step 0.3: Wire DifficultyManager in Game.js
  Step 0.4: Add difficulty selection to MainMenu after NEW GAME
  Step 0.5: Add difficulty to SettingsMenu (mid-game change)
  Step 0.6: Apply difficulty multipliers to Player, Enemy, Traps
  Step 0.7: Add Hardcore permadeath logic to Game._updateGameOver
  Step 0.8: Add difficulty badge to HUD
  ── verify: game plays with all 4 difficulty levels ──
  Step 0.9: Define new save schema with difficulty, maxHealth fields
  Step 0.10: Rewrite SaveManager for multi-slot
  Step 0.11: Implement save migration (old format → slot 0)
  Step 0.12: Create SaveSlotUI.js
  Step 0.13: Add SAVE_SLOTS state to Game
  Step 0.14: Update MainMenu flow for slot selection
  ── verify: save/load/delete across 3 slots, migration works ──

PHASE 1 — CORE GAMEPLAY
  Step 1.1: Add damagesEntity() to Trap base class
  Step 1.2: Implement spike lock + damage cooldown in SpikeTrap
  Step 1.3: Add damagesEntity() to LaserTrap
  Step 1.4: Add trapImmune to Enemy, WardanFrame, AxiomCore
  Step 1.5: Add trap→enemy loop in Game._updatePlaying
  Step 1.6: Add tile hazard→enemy check in Game._updatePlaying
  Step 1.7: (Optional) Add fall damage to Player
  Step 1.8: Add hazardSparks particle effect
  ── verify: enemies die to spikes/lasers, bosses immune ──
  Step 1.9: Add Enemy.renderHealthBar() shared method
  Step 1.10: Extend Enemy DEAD state (60 frames, alpha fade)
  Step 1.11: Add displayName to bosses, render boss bar
  Step 1.12: Add telegraph visuals to each enemy type
  Step 1.13: Add targeting computation in Game._updatePlaying
  ── verify: HP bars show, corpses fade, telegraphs visible ──
  Step 1.14: Create LifeShard.js entity
  Step 1.15: Add drawLifeShard() to SpriteRenderer
  Step 1.16: Add createLifeShard() to EntityFactory
  Step 1.17: Add lifeShard collection loop in Game
  Step 1.18: Add lifeShard logic to Player (counter, maxHP upgrade)
  Step 1.19: Update save schema for lifeShard data
  Step 1.20: Add lifeShard placements to levels.js
  Step 1.21: Add lifeShard HUD display
  Step 1.22: Add life_shard_upgrade achievement
  ── verify: collect 5 shards → maxHP up, persists across saves ──

PHASE 2 — UI/UX
  Step 2.1: Add new Tutorial trigger types (heavy_attack, block, etc.)
  Step 2.2: Add TRAINING level to levels.js
  Step 2.3: Add TRAINING to MainMenu, wire in Game
  Step 2.4: Update level 1 tutorial prompts
  ── verify: training mode works, tutorials show correctly ──
  Step 2.5: Add END GAME to GameOverScreen
  Step 2.6: Add incomplete flag to LeaderboardPanel
  Step 2.7: Add Escape cancel to InitialsInput
  Step 2.8: Wire END GAME flow in Game._updateGameOver
  ── verify: die → END GAME → initials → leaderboard shows [DNF] ──
  Step 2.9: Add act/level helper to LevelManager
  Step 2.10: Add progress display to HUD
  Step 2.11: Update shards display to show total
  ── verify: HUD shows ACT 1 // 2/4, SHARDS: n/total ──

PHASE 3 — ADVANCED
  Step 3.1: Add camera_pan step type to CutsceneManager
  Step 3.2: Add char_move step type
  Step 3.3: Add timed_event step type
  Step 3.4: Add _seenCutscenes to Game (no replay on retry)
  Step 3.5: Update intro + ending cutscene data
  ── verify: cutscenes animate smoothly, skip works, no re-play ──
  Step 3.6: Create ReplayRecorder.js
  Step 3.7: Create ReplayGhost.js
  Step 3.8: Add toBitmask() to Input.js
  Step 3.9: Wire recording in Game during speedrun
  Step 3.10: Add EXPORT REPLAY to LevelCompleteScreen (speedrun)
  Step 3.11: Add IMPORT GHOST to speedrun pre-start
  Step 3.12: Add ghost rendering in Game._renderGame
  Step 3.13: Add drawGhost() to SpriteRenderer
  Step 3.14: Security: implement HMAC checksum + validation
  ── verify: record → export → import → ghost visible ──

PHASE 4 — POLISH
  Step 4.1: Player animation improvements (SpriteRenderer)
  Step 4.2: Enemy animation improvements
  Step 4.3: Hazard animation improvements (smooth spike, laser flicker)
  Step 4.4: New particle effects (dust, impact, wisps)
  Step 4.5: Performance profiling + optimization pass
  ── verify: animations smooth, FPS ≥ 60 ──
```

---

*Plan generated 2026-02-16. All changes target `public/src/` only. No external dependencies introduced.*
