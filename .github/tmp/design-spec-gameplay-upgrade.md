# NEONRIFT: SHADOW PROTOCOL — UX/UI Design Spec (Gameplay Upgrade)

> **Date**: 2026-02-16  
> **Canvas**: 960×540 native, CSS-scaled to viewport  
> **Palette**: Dark BG `#0a0a12`, Cyan `#00f0ff`, Magenta `#ff2d7b`, Amber `#ffaa00`, White `#e0e0e0`, Red `#ff3333`, Green `#33ff66`  
> **Font**: Courier New monospace via `BitmapFont.js`, all glow via `ctx.shadowBlur`  
> **Input**: Keyboard-only (arrows/WASD + Enter + Escape)

---

## 1. Enemy HP Bars

### 1.1 Standard Enemy HP Bar

**Position**: Centered horizontally above the enemy sprite, offset **6 px above** the entity's top edge.

**Dimensions** (per enemy type):

| Enemy            | Sprite Size | Bar Width | Bar Height |
|------------------|-------------|-----------|------------|
| SentinelDrone    | 28×40       | 28 px     | 3 px       |
| HoverDrone       | 24×24       | 24 px     | 3 px       |
| EnforcerMech     | 40×48       | 36 px     | 4 px       |

**Formula**: `barWidth = Math.max(entityWidth - 4, 20)`, `barHeight = entityWidth >= 36 ? 4 : 3`.

**Visual layers** (bottom to top):
1. **Background track**: `#1a1a2e` (match existing HUD background)
2. **Fill bar**: Width = `(health / maxHealth) * barWidth`
   - HP > 60%: `#00f0ff` (Cyan)
   - HP 30–60%: `#ffaa00` (Amber)
   - HP < 30%: `#ff3333` (Red) — pulses alpha 0.7–1.0 at `sin(frame * 0.15)`
3. **Border**: 1 px stroke `#333355` (same as HUD segment border)
4. **Glow**: When HP < 30%, add `rgba(255,51,51,0.2)` glow rect 2 px larger on each side

**Visibility rules**:
- **Hidden when full HP** — bar only appears after first damage (reduces clutter)
- **Hidden when off-screen** — check `screenX` and `screenY` against `[0, 960]` and `[0, 540]` after camera offset; do NOT render if any part is outside
- **Hidden when enemy DEAD** — bar disappears immediately on death (corpse fade has no bar)
- **Always visible when enemy HURT** — even if health just went to maxHealth via heal (edge case protection)

**Rendering method**: Implement as `Enemy.renderHealthBar(ctx, screenX, screenY)` called from each enemy's `render()` method. Uses local coordinates (already camera-transformed).

### 1.2 Boss HP Bar

**Position**: Top-center of screen, **56 px from top** (below HP/Stamina bars which end at ~42 px).

**Dimensions**: 320 px wide × 8 px tall, centered at `x = 480`.

**Layout** (top to bottom):
```
[BOSS_NAME_LABEL]          ← 12 px above bar
[========BAR==========]    ← the HP bar itself
```

**Boss name label**:
- Font size: 14 px
- Color: `#ff3333` (Red) with glow (`shadowBlur: 8`)
- Centered above bar at `y = 42`
- Text: `displayName` from enemy (e.g., `"WARDAN FRAME"`, `"AXIOM CORE"`)

**Bar visual**:
- Background: `#1a1a2e`, 320×8 px
- Fill: Same color gradient as standard bar (Cyan → Amber → Red based on %)
- Border: 1 px `#333355`
- Outer glow: `rgba(255,51,51,0.15)` rect when HP < 30%

**Phase indicator** (bosses with multiple phases):
- Below bar, centered, y = 68 px
- Text: `"PHASE 2/3"` in size 10 px, color `#666688`
- Only shown for multi-phase bosses

**Visibility**: Only rendered when a boss enemy with `displayName !== null` is active and alive. If multiple bosses exist (edge case), show the primary (first active boss in array).

---

## 2. Difficulty Selection Screen

### 2.1 Flow

```
Main Menu → "NEW GAME" → Difficulty Select → Save Slot Select → Game Start
```

**State**: Sub-state of MENU (not a new CONFIG.STATE — handled internally by `MainMenu.js` via `this._subScreen = 'DIFFICULTY'`).

### 2.2 Layout

**Background**: Same as Main Menu — dark BG `#0a0a12` + city silhouette + neon rain (reuse `MainMenu._rain`).

**Title**: `"// SELECT DIFFICULTY //"` at `y = 60`, centered, size 28 px, color Amber, glow `shadowBlur: 12`.

**Difficulty cards** (vertical list, centered, 4 items):

| Y offset | Name                         | Description                                    |
|----------|------------------------------|------------------------------------------------|
| y = 140  | `CIVILIAN (EASY)`            | `"Reduced damage, forgiving timings"`           |
| y = 200  | `OPERATIVE (NORMAL)`         | `"Standard experience, as intended"`            |
| y = 260  | `AGENT (HARD)`               | `"Enhanced enemies, fall damage active"`        |
| y = 320  | `SHADOW PROTOCOL (HARDCORE)` | `"Permadeath. One life. Leaderboard glory."`    |

Each card:
- **Width**: 520 px, centered at `cx = 480`
- **Height**: 48 px
- **Background** (selected): `rgba(0,240,255,0.08)` fill rect
- **Name**: Size 18 px, left-aligned at `cx - 240`
  - Selected: Cyan with glow (`shadowBlur: 8`)
  - Unselected: `#666688`
- **Description**: Size 11 px, left-aligned at `cx - 240`, `y + 22`
  - Selected: `#aaaacc`
  - Unselected: `#444466`
- **Selection chevron**: `">"` at `cx - 255`, pulsing horizontally `± 4 px` via `sin(frame * 0.1)`

**HARDCORE special treatment**:
- Name color when selected: `#ff3333` (Red) instead of Cyan
- Glow color: Red
- Description color when selected: `#cc6666`
- Skull/warning icon: Draw a small `⚠` or `!` glyph in Red at `cx + 230`, size 14 px (rendered as text character)
- Below description, extra line: `"NO SAVES. NO RETRIES."` in size 10 px, color `#883333`, visible only when HARDCORE is selected

**Footer**:
- `"ENTER TO CONFIRM / ESC TO GO BACK"` at `y = 490`, centered, size 12 px, `#444466`

**Navigation**:
- Up/Down (Arrow keys or W/S): Move selection
- Enter: Confirm → proceed to Save Slot Select
- Escape: Return to Main Menu item list

---

## 3. Save Slot UI

### 3.1 Access Points

| Context             | Trigger                           | Mode          |
|---------------------|-----------------------------------|---------------|
| Main Menu → NEW GAME| After difficulty select            | SAVE (new)    |
| Main Menu → CONTINUE| Direct from menu                   | LOAD          |
| Pause Menu → SAVE   | Added as new PauseMenu item        | SAVE (overwrite)|

**State**: New game state `CONFIG.STATES.SAVE_SLOTS`.

### 3.2 Layout

**Background**: Semi-transparent overlay `rgba(0,0,0,0.85)`.

**Title**: `"// SELECT SLOT //"` at `y = 50`, centered, size 28 px, Cyan, glow.  
Below title: Mode label — `"SAVE"` or `"LOAD"` in size 14 px, Amber, `y = 80`.

**Slot cards** (3 slots, vertical, centered):

Each slot card: `440 × 80 px`, centered at `cx = 480`.  
Spacing: 16 px between cards.  
First card at `y = 110`.

**Occupied slot card layout**:
```
┌─────────────────────────────────────────────┐
│ SLOT 1                    OPERATIVE (NORMAL)│  ← row 1: slot label + difficulty tag
│ ACT 2 — THE MIDWIRE           SCORE: 12450 │  ← row 2: level name + score
│ SHARDS: 34   TIME: 01:23:45   2026-02-15   │  ← row 3: shards + playtime + date
└─────────────────────────────────────────────┘
```

- **Border**: 1 px stroke
  - Selected: Cyan `#00f0ff`
  - Unselected: `#333355`
- **Background**:
  - Selected: `rgba(0,240,255,0.06)`
  - Unselected: `#12121f` (PANEL_BG)
- **Row 1**: Slot label size 16 px (Cyan if selected, `#888899` otherwise). Difficulty tag right-aligned, size 12 px, color Amber (or Red if Hardcore)
- **Row 2**: Level name size 13 px `#aaaacc`. Score right-aligned size 13 px Amber.
- **Row 3**: Stats size 11 px `#666688`. Date right-aligned.

**Empty slot card**:
```
┌─────────────────────────────────────────────┐
│ SLOT 2                                      │
│              — EMPTY —                      │
│                                             │
└─────────────────────────────────────────────┘
```

- Center text `"— EMPTY —"` in `#444466`, size 14 px
- In LOAD mode: empty slots are greyed out (border `#222233`, cannot select)
- In SAVE mode: empty slots are selectable (labeled `"START NEW GAME"` instead of `"— EMPTY —"`)

### 3.3 Overwrite Confirmation

When saving to an occupied slot, show a confirmation sub-panel:

**Panel**: 360×100 px, centered on screen, `#12121f` background, 1 px Amber border.

```
┌────────────────────────────────────┐
│   OVERWRITE SAVE IN SLOT 2?       │  ← Amber, size 16
│                                    │
│       [ YES ]     [ NO ]          │  ← size 18, horizontal
└────────────────────────────────────┘
```

- Left/Right arrows to select YES/NO
- Default selection: **NO** (safety)
- YES selected: Amber with glow. NO selected: `#666688`
- Enter confirms. Escape = NO.

### 3.4 Navigation

- Up/Down: Select slot
- Enter: Load/Save to selected slot (or trigger overwrite confirmation)
- Escape: Return to previous screen (Main Menu or Pause Menu)
- Delete key on occupied slot: Show delete confirmation (same panel style as overwrite, text `"DELETE SAVE IN SLOT X?"`)

---

## 4. Game Over Screen Update

### 4.1 Updated Menu Items

**Normal difficulty** (EASY / NORMAL / HARD):
```
RETRY
END GAME
QUIT TO MENU
```

**Hardcore**:
```
END GAME          ← auto-selected, no RETRY available
QUIT TO MENU
```

### 4.2 Layout Changes

**Existing elements** (unchanged): "SYSTEM FAILURE" title, red scanlines, score/shards/time stats.

**New elements**:

**Difficulty badge** (below title, above stats):
- Position: `y = 140`, centered
- Text: `"[ OPERATIVE ]"` — the lore-themed difficulty name in brackets
- Size: 14 px
- Color: Amber (or Red for Hardcore)
- Glow: `shadowBlur: 6`

**"END GAME" item** styling:
- Normal state: `#666688` (same as other unselected items)
- Selected state: Amber `#ffaa00` with glow (distinct from RETRY's Red glow)
- Visual cue: Small `[DNF]` tag appended — rendered as `"END GAME [DNF]"` in the menu

**Hardcore auto-flow**:
- On death in Hardcore: auto-transition to INITIALS_INPUT after 120 frames (2 seconds) of displaying "SYSTEM FAILURE — SHADOW PROTOCOL TERMINATED"
- Show countdown timer below menu: `"LEADERBOARD IN 3..."` / `"2..."` / `"1..."`
- Player can press Enter early to skip countdown

### 4.3 Stats Block Update

Add below existing time stat:
```
LEVEL: ACT 2 — 3/4        ← Cyan, size 14
```
Shows how far the player got before dying.

---

## 5. Progress Indicator in HUD

### 5.1 Position

**Top-right area**, below the SCORE display and below speedrun timer (if active).

- Normal mode: `y = 36` (score is at `y = 16`), right-aligned at `x = CONFIG.WIDTH - 16`
- Speedrun mode: pushed down to `y = 88` (below speedrun timer elements)

### 5.2 Layout

```
SCORE: 12450           ← existing, y=16, right-aligned
ACT 1 // 2/4          ← NEW, y=36, right-aligned
SHARDS: 5/12           ← MOVED from bottom-left to y=52, right-aligned (only in normal mode)
```

**Note**: In the current layout, shards are bottom-left (`y = CONFIG.HEIGHT - 28`). This spec proposes **keeping shards bottom-left** to avoid disrupting muscle memory, and placing progress indicator on a new line below score.

**Revised layout** (minimal disruption):

| Element           | Position              | Style                                    |
|-------------------|-----------------------|------------------------------------------|
| SCORE:            | top-right, y=16       | Amber, size 16, glow (unchanged)         |
| ACT 1 // 2/4     | top-right, y=36       | `#888899`, size 12, no glow              |
| SHARDS: 5/12      | bottom-left, y=H-28  | Cyan, size 14, glow (update: add `/total`)|

**Act/Level format**: `"ACT {n} // {levelInAct}/{totalInAct}"`
- Act 1 (Undergrid): levels 1–4, so `"ACT 1 // 3/4"` for level 3
- Act 2 (Midwire): levels 5–8, so `"ACT 2 // 2/4"` for level 6
- Act 3 (Spire): levels 9–12, so `"ACT 3 // 4/4"` for level 12

**Training mode**: Display `"TRAINING"` instead of act/level, color `#666688`.

**Boss levels**: Append `" [BOSS]"` tag — e.g., `"ACT 1 // 4/4 [BOSS]"`, the `[BOSS]` part rendered in Red size 12.

### 5.3 Difficulty Badge (Mini)

- Position: top-left, below stamina bar, `y = 50`, `x = 16`
- Text: Single letter in a 16×16 box — `"E"` / `"N"` / `"H"` / `"!"` (Hardcore)
- Background: `#1a1a2e`
- Border: 1 px, color matching difficulty (Green/White/Amber/Red)
- Letter: size 10 px, same color as border
- Glow on Hardcore only

### 5.4 Life Shard Progress

- Position: bottom-left, below SHARDS display, `y = CONFIG.HEIGHT - 12`
- Format: `"♥ 3/5"` (3 collected toward next upgrade, 5 needed)
- Color: Magenta `#ff2d7b`, size 12
- When counter reaches 5/5 and upgrade triggers: flash the text white for 60 frames, then reset to `"♥ 0/5"`

---

## 6. Practice / Training Mode

### 6.1 Main Menu Entry

Add `"TRAINING"` to `MainMenu.items` array between `"SPEEDRUN"` and `"ACHIEVEMENTS"`:

```
NEW GAME
CONTINUE
SPEEDRUN
TRAINING          ← NEW
ACHIEVEMENTS
LEADERBOARD
SETTINGS
```

**Menu item style**: Same as other items. No special treatment (always enabled, no prerequisite).

### 6.2 Training HUD Overlay

When `_trainingMode === true`, add a persistent overlay:

**Top-center banner**:
- Position: `y = 4`, centered
- Text: `"// TRAINING MODE //"` 
- Size: 14 px, color `#666688`
- Background: `rgba(10,10,18,0.6)` rect, 200×20 px, centered

**Hint area** (bottom-center):
- Position: `y = CONFIG.HEIGHT - 56`, centered
- Shows contextual hints based on proximity to training arena section
- Box: 300×36 px, `rgba(10,10,18,0.8)` bg, 1 px Cyan border
- Text: size 12 px, Cyan, centered
- Examples:
  - Near combat dummy: `"Z = LIGHT ATTACK / X = HEAVY ATTACK"`
  - Near wall section: `"JUMP INTO WALL + HOLD = WALL SLIDE"`
  - Near spikes: `"TRAPS DAMAGE ENEMIES TOO!"`

### 6.3 Exit Mechanism

- Escape opens Pause Menu with modified items: `["RESUME", "QUIT TRAINING"]` (no SAVE, no RESTART)
- "QUIT TRAINING" → return to MENU state directly (no save, no level complete)
- On death in training: instant respawn at training start position after 60-frame delay, no Game Over screen

---

## 7. Life Shard Collectible

### 7.1 Visual Design

**Shape**: Magenta diamond with a **heart cutout** center — differentiated from DataShard (cyan diamond, white center).

**Color**: Magenta `#ff2d7b` as primary color.

**Sprite specification** (16×16 px logical space):
```
    Outer diamond (same shape as DataShard):
      moveTo(8, 0) → lineTo(16, 8) → lineTo(8, 16) → lineTo(0, 8) → close
    
    Fill: CONFIG.COLORS.MAGENTA (#ff2d7b)
    
    Center detail: 
      Small heart shape (5×4 px) centered in diamond:
      Two arcs (top-left, top-right) + triangle bottom
      Color: #ffffff (white highlight)
    
    Glow rect: rgba(255,45,123,0.15), extends 4px beyond on each side
```

**Animation**:
- **Bob**: `sin(frame * 0.08) * 4` — same as DataShard (visual consistency)
- **Pulse**: Additional alpha pulse `0.8 + sin(frame * 0.12) * 0.2` on the glow rect — slightly more active than DataShard to draw attention
- **Rotation hint**: Optional slight size oscillation `scale = 1.0 + sin(frame * 0.06) * 0.05` to make it feel "alive"

### 7.2 Collection Effect

On pickup:
1. **Particle burst**: 12 magenta particles via `ParticleSystem.neonSparks()` using `CONFIG.COLORS.MAGENTA` (reuse existing method with color parameter)
2. **Screen flash**: Brief white flash `rgba(255,255,255,0.15)` for 4 frames (via `Effects.flash()`)
3. **Score popup**: `"+100"` rising text at collection point, Magenta, size 14

**Max HP upgrade effect** (when 5th shard collected):
1. **Larger particle burst**: 24 particles, mixed Magenta + White
2. **Screen flash**: `rgba(255,45,123,0.2)` for 8 frames
3. **HUD flash**: Health bar pulses white for 30 frames
4. **Text notification**: `"MAX HP INCREASED!"` centered at `y = 100`, size 20 px, Magenta, glow `shadowBlur: 16`, fades over 120 frames
5. **Sound**: Ascending tone (handled by AudioManager)

### 7.3 Distinction from DataShard

| Property    | DataShard          | LifeShard              |
|-------------|--------------------|------------------------|
| Color       | Cyan `#00f0ff`     | Magenta `#ff2d7b`      |
| Glow color  | `rgba(0,240,255)`  | `rgba(255,45,123)`     |
| Center      | White square 4×4   | White heart shape 5×4  |
| Pulse       | None               | Alpha oscillation      |
| Score       | 50 points          | 100 points             |
| Bob speed   | `frame * 0.08`     | `frame * 0.08` (same)  |

---

## 8. Tutorial Updates

### 8.1 Existing Tutorial Bubble Style

- **Size**: Variable width (text-dependent) × 28 px height
- **Background**: `rgba(10,10,18,0.8)`
- **Border**: 1 px solid Cyan `#00f0ff`
- **Text**: Size 14 px, Cyan, centered, glow `shadowBlur: 4`
- **Proximity trigger**: Player within 160 px horizontal, 120 px vertical of prompt position
- **Dismissal**: Action-based (press the relevant key)

### 8.2 New Tutorial Prompts

| Trigger Action     | Text                                 | Dismiss Condition             |
|--------------------|--------------------------------------|-------------------------------|
| `heavy_attack`     | `"X — HEAVY ATTACK (30 STAMINA)"`    | `input.attackHeavy`           |
| `block`            | `"C — BLOCK (HOLD)"`                 | `input.block`                 |
| `parry`            | `"TIME BLOCK TO PARRY!"`             | Player enters PARRY state     |
| `wall_slide`       | `"HOLD INTO WALL IN AIR = WALL SLIDE"` | Player enters WALL_SLIDE state |
| `ledge_grab`       | `"PRESS UP AT LEDGE TO GRAB"`        | Player enters LEDGE_GRAB state|
| `stamina_warning`  | `"LOW STAMINA — WAIT TO REGEN"`      | `player.stamina > 50`         |
| `hazard_warning`   | `"! DANGER — AVOID RED TILES !"`     | Move 200 px away from hazard  |
| `pickup`           | `"WALK OVER TO COLLECT"`             | Collect any item              |
| `checkpoint`       | `"CHECKPOINT — PROGRESS SAVED"`      | Step on checkpoint tile       |
| `pause`            | `"ESC TO PAUSE"`                     | `input.escape` (auto-dismiss after 5s)|
| `life_shard`       | `"LIFE SHARD — 5 = +1 MAX HP"`      | Collect a life shard          |

### 8.3 State-Based Triggers

Some new prompts are triggered by game state rather than position. For these:

- **`stamina_warning`**: Rendered at fixed screen position `(cx, 480)`, not world position. Triggered when `player.stamina < 30` and not already dismissed. Background slightly different: `rgba(40,20,10,0.8)` with Amber border to indicate warning tone.
- **`pause`**: Fixed screen position `(cx, 16)`. Auto-shows at level 1 start, auto-dismisses after 300 frames (5 seconds) regardless of action.

### 8.4 Multi-line Prompts

For longer tutorial texts (>30 characters), the bubble expands:
- Width: `textWidth + 16`, max `280 px`
- If text exceeds 280 px width: wrap to 2 lines
- Height: 28 px per line (28 for 1 line, 48 for 2 lines)
- Line break at nearest space before max width

---

## 9. Speedrun Ghost Overlay

### 9.1 Ghost Player Visual

**Appearance**: Semi-transparent silhouette of the player character.

- **Color**: Solid Cyan `#00f0ff` silhouette (no internal detail like visor/accents — just outline fill)
- **Alpha**: `ctx.globalAlpha = 0.25` (25% opacity — visible but unobtrusive)
- **Rendering**: Simplified version of `SpriteRenderer.drawPlayer()`:
  - Single `fillRect` for body (6, 0, 20, 48), no individual parts
  - Same facing/position from replay data
  - No attack slash, no dodge effect, no breathing
  - **Legs**: Same run animation offset (`sin(frame * 0.4) * 4`) using replay frame counter
- **Outline glow**: `shadowBlur: 4`, `shadowColor: '#00f0ff'` — subtle halo effect
- **Z-order**: Rendered BEFORE the real player (so player draws on top of ghost)

### 9.2 Split Time Delta Display

**Position**: Below the speedrun split display, in the existing speedrun timer area (top-right).

```
SPLIT 1:34             ← existing
+2.3s                  ← existing best split comparison
GHOST: -1.2s           ← NEW: delta vs ghost position
```

- **New line**: `y = speedrunTimerY + 48`
- **Format**: `"GHOST: {sign}{delta}s"`
- **Color**: Green `#33ff66` if player is ahead of ghost, Red `#ff3333` if behind
- **Size**: 12 px, right-aligned
- **Calculation**: Based on comparing current level progress (x-position) at same frame count — or simply time delta at last checkpoint reached

### 9.3 Ghost Toggle

- **Hotkey**: `G` key during speedrun gameplay
- **HUD indicator**: When ghost loaded, show `"GHOST: ON"` or `"GHOST: OFF"` next to speedrun label at bottom-right
- **Color**: Cyan when ON, `#444466` when OFF
- **Size**: 10 px

### 9.4 Replay Import/Export UI

**Export** (after speedrun level complete):
- Added to `LevelCompleteScreen.items`: `"EXPORT REPLAY"` (only in speedrun mode)
- On select: Copy JSON to clipboard
- Show feedback text centered: `"REPLAY COPIED TO CLIPBOARD!"` in Green, size 16, fades over 120 frames
- On clipboard error: `"CLIPBOARD ACCESS DENIED"` in Red, same fade

**Import** (before speedrun start):
- On Speedrun selected from Main Menu, show pre-start overlay:
  ```
  // SPEEDRUN MODE //
  
  IMPORT GHOST (CTRL+V)
  START RUN
  BACK
  ```
- **IMPORT GHOST**: Waits for Ctrl+V paste event → parses clipboard → validates
- Success: `"GHOST LOADED — LEVEL 3, 01:23"` in Green
- Failure: `"INVALID REPLAY DATA"` in Red
- The overlay is a simple vertically-centered menu, same styling as pause menu

---

## 10. Cutscene Presentation

### 10.1 Camera Pan Visualization

Camera pans use smooth lerp across the scene background:

- **No explicit HUD indicator** for camera movement — the movement itself is the indicator
- **Easing**: Smoothstep `(3t² - 2t³)` for natural acceleration/deceleration
- **Speed**: Configurable per step, default 3 px/frame for gentle pans, up to 8 px/frame for dramatic reveals
- **Background**: Parallax layers move at different rates during pan (existing `Renderer.drawParallax()` already supports this)

### 10.2 Character Movement in Cutscenes

Characters rendered using existing `SpriteRenderer` draw methods in screen-space:

- **Player (Kael)**: `SpriteRenderer.drawPlayer()` with state set to `RUN` or `IDLE` based on movement
- **NPCs**: Draw using portrait color data but simplified body (similar to enemy sprite style)
- **Movement**: Linear interpolation from `fromX, fromY` to `toX, toY` over `duration` frames
- **Facing**: Auto-set based on movement direction (`toX > fromX` → facing right)
- **Entry/exit**: Characters can enter from off-screen (start at `x = -40` or `x = 1000`)

### 10.3 Skip Prompt

**Existing behavior** (unchanged): Hold Escape for 1.5 seconds (90 frames) to skip.

**Visual** (existing, keep as-is):
- Bottom-right of screen
- `"HOLD ESC TO SKIP"` in `#444466`, size 12
- Progress bar fills from left to right as Escape is held
- Bar: 100×4 px, fill color Cyan, background `#1a1a2e`

**On skip**: All animated elements jump to final positions, cutscene completes immediately. Clean state — no orphaned animations or camera positions.

### 10.4 Animated Scene Backgrounds

For fully animated scenes (`animated_scene` step type):

- **Background**: Solid color or gradient matching scene mood
  - Undergrid scenes: Dark blue-black gradient `#0a0a12` → `#12121f`
  - Spire scenes: Dark purple gradient `#0a0812` → `#1a0a2a`
- **Ambient effects**: Reuse rain particle system from MainMenu
- **Lighting**: Optional spotlight effect — radial gradient centered on speaking character, `rgba(0,240,255,0.05)` feathered circle, radius 120 px

### 10.5 Dialog Box (Existing, Reference)

- Position: bottom of screen, `y = 400`, full width minus 40px margins
- Height: 120 px
- Background: `rgba(10,10,18,0.9)` with 1 px Cyan border
- Portrait: 80×80 px on left side, procedurally drawn
- Speaker name: Above dialog box, colored per character (Kael=Cyan, Mira=Green, Dekker=Amber, Axiom=Magenta)
- Typewriter speed: 2 characters per frame
- Advance: Enter/Space to advance or complete text reveal

---

## Appendix A: Color Reference

| Token             | Hex       | Usage                                        |
|-------------------|-----------|----------------------------------------------|
| `DARK_BG`         | `#0a0a12` | Screen backgrounds, overlays                 |
| `PANEL_BG`        | `#12121f` | Card/panel backgrounds                       |
| `CYAN`            | `#00f0ff` | Player accent, selected items, HP bars >60%  |
| `MAGENTA`         | `#ff2d7b` | Life Shards, subtitle, Axiom speaker         |
| `AMBER`           | `#ffaa00` | Scores, stamina, difficulty tags, HP 30-60%  |
| `WHITE`           | `#e0e0e0` | Default text, highlights                     |
| `RED`             | `#ff3333` | Enemies, damage, HP <30%, Hardcore badge     |
| `GREEN`           | `#33ff66` | Health packs, Mira speaker, positive deltas  |
| Disabled text     | `#333344` | Greyed out menu items                        |
| Unselected text   | `#666688` | Non-active menu items, labels                |
| Muted text        | `#444466` | Footer hints, version info                   |
| Border default    | `#333355` | HUD segment borders, bar outlines            |
| Border dark       | `#222233` | Disabled slot borders                        |

## Appendix B: Typography Scale

| Context           | Size (px) | Weight | Glow      |
|-------------------|-----------|--------|-----------|
| Main title        | 48        | Normal | blur: 24  |
| Subtitle          | 20        | Normal | blur: 12  |
| Screen headers    | 28–36     | Normal | blur: 12–20|
| Menu items        | 18–20     | Normal | blur: 8   |
| HUD primary       | 16        | Normal | blur: 6   |
| HUD secondary     | 12–14     | Normal | blur: 4   |
| Descriptions      | 11–12     | Normal | none      |
| Footer/hints      | 10–12     | Normal | none      |
| Boss phase        | 10        | Normal | none      |
| Difficulty mini   | 10        | Normal | none      |

## Appendix C: HUD Layout Map (960×540)

```
┌─────────────────────────────────────────────────────────────────────┐
│ HP [■■■■■]                                        SCORE: 12450     │ y=16
│ ST [████████]                                     ACT 1 // 2/4     │ y=36
│ [N]  ← difficulty badge                                            │ y=50
│                                                                     │
│              [BOSS NAME label — only during boss fights]            │ y=42
│              [======BOSS HP BAR======]                              │ y=56
│              [PHASE 2/3]                                            │ y=68
│                                                                     │
│                                                                     │
│                   (GAMEPLAY AREA)                                   │
│                                                                     │
│                                                                     │
│                                                                     │
│                                                                     │
│ SHARDS: 5/12                                       SPEEDRUN label  │ y=H-28
│ ♥ 3/5                                                              │ y=H-12
└─────────────────────────────────────────────────────────────────────┘
```

## Appendix D: Keyboard Navigation Summary

| Screen             | Up/Down      | Left/Right         | Enter         | Escape       | Other        |
|--------------------|--------------|--------------------|---------------|--------------|--------------|
| Main Menu          | Move cursor  | —                  | Select item   | —            | —            |
| Difficulty Select  | Move cursor  | —                  | Confirm       | Back to menu | —            |
| Save Slot UI       | Move slot    | —                  | Load/Save     | Back         | Del: delete  |
| Overwrite Confirm  | —            | YES ↔ NO           | Confirm       | Cancel (=NO) | —            |
| Game Over          | Move cursor  | —                  | Select item   | —            | —            |
| Training Pause     | Move cursor  | —                  | Select item   | Resume       | —            |
| Speedrun Pre-Start | Move cursor  | —                  | Select item   | Back to menu | Ctrl+V: paste|
| Gameplay           | —            | —                  | —             | Pause        | G: ghost toggle|

---

*Design spec generated 2026-02-16. All UI elements rendered on Canvas 2D via BitmapFont + canvas primitives. Zero external assets.*
