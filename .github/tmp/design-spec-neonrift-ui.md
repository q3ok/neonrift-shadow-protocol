# NEONRIFT: SHADOW PROTOCOL — UX/UI Design Specification

> **Agent:** Designer  
> **Version:** 1.0  
> **Canvas resolution:** 480 × 270 px (native), CSS-scaled with `image-rendering: pixelated`  
> **Render target:** Canvas 2D — all UI drawn via canvas API, zero HTML overlays during gameplay

---

## TABLE OF CONTENTS

1. [Design System](#1-design-system)  
2. [Screen 1 — Main Menu](#2-screen-1--main-menu)  
3. [Screen 2 — HUD (In-Game Overlay)](#3-screen-2--hud-in-game-overlay)  
4. [Screen 3 — Pause Menu](#4-screen-3--pause-menu)  
5. [Screen 4 — Settings Panel](#5-screen-4--settings-panel)  
6. [Screen 5 — Game Over Screen](#6-screen-5--game-over-screen)  
7. [Screen 6 — Level Complete Screen](#7-screen-6--level-complete-screen)  
8. [Screen 7 — Dialog / Cutscene UI](#8-screen-7--dialog--cutscene-ui)  
9. [Screen 8 — Tutorial Prompts](#9-screen-8--tutorial-prompts)  
10. [Screen 9 — Achievements Panel](#10-screen-9--achievements-panel)  
11. [Screen 10 — Leaderboard](#11-screen-10--leaderboard)  
12. [Global Interaction States](#12-global-interaction-states)  
13. [Animation & Transition Reference](#13-animation--transition-reference)  
14. [Accessibility Notes](#14-accessibility-notes)  

---

## 1. DESIGN SYSTEM

### 1.1 Color Palette

| Token            | Hex        | CSS-var name        | Usage                                           |
|------------------|------------|---------------------|-------------------------------------------------|
| **BG Dark**      | `#0a0a12`  | `--bg-dark`         | Full-screen backgrounds, overlay fill            |
| **BG Panel**     | `#12121f`  | `--bg-panel`        | Panel/card backgrounds, dialog boxes             |
| **Cyan**         | `#00f0ff`  | `--cyan`            | Health bar, selected items, player HUD, links    |
| **Magenta**      | `#ff2d7b`  | `--magenta`         | Danger highlights, enemy UI, Game Over tint      |
| **Amber**        | `#ffaa00`  | `--amber`           | Stamina bar, AXIOM text, warnings, star ratings  |
| **White**        | `#e0e0e0`  | `--white`           | Primary body text, labels                        |
| **White Dim**    | `#8888a0`  | `--white-dim`       | Secondary/disabled text, inactive items          |
| **Red**          | `#ff3333`  | `--red`             | Damage flash, critical warnings, Game Over       |
| **Green**        | `#33ff66`  | `--green`           | Health pickups, success states, unlock glow       |
| **BG Overlay**   | `#0a0a12cc`| `--bg-overlay`      | Semi-transparent darken layer (pause, dialogs)   |

All neon colors (`--cyan`, `--magenta`, `--amber`) are rendered with a **2 px glow** simulated via `ctx.shadowColor` + `ctx.shadowBlur = 4` at native resolution.

### 1.2 Typography (Bitmap Font)

All text is rendered via an embedded **bitmap font spritesheet** (`assets/fonts/terminal.png`).  
No system fonts, no external CDN fonts.

| Style             | Glyph size (px) | Line-height (px) | Use                                             |
|--------------------|-----------------|-------------------|-------------------------------------------------|
| **Large Title**    | 8 × 8, scaled 3× = 24 × 24 | 28             | Screen titles ("SYSTEM FAILURE", logo text)     |
| **Heading**        | 8 × 8, scaled 2× = 16 × 16 | 20             | Section headers, menu items                     |
| **Body**           | 8 × 8, scaled 1× = 8 × 8   | 10             | Stats, descriptions, dialog, HUD labels         |
| **Small**          | 5 × 5 or 8×8 scaled 0.75× = 6×6 | 8          | Fine print, timestamps, key-hints               |

**Character set:** A–Z, 0–9, common symbols: `.:;!?-+=/()[]{}'"<>,@#$%^&*_~\|` and box-drawing: `┌─┐│└─┘├┤┬┴┼`

**Text colors follow semantic tokens** — never use raw hex in drawing calls; always reference the token name.

### 1.3 Spacing Grid

Base unit: **4 px** at native resolution.  
All margins, paddings, and gaps are multiples of 4 px.

| Token     | Value | Usage                             |
|-----------|-------|-----------------------------------|
| `xs`      | 2 px  | Intra-character spacing, border   |
| `sm`      | 4 px  | Text-to-border, icon-to-label     |
| `md`      | 8 px  | Between UI groups, bar gap        |
| `lg`      | 16 px | Section spacing, major gaps       |
| `xl`      | 24 px | Screen edge safe zone             |

### 1.4 Panel / Box Style

Terminal panel borders use **box-drawing characters** rendered from the bitmap font:

```
┌──────────────────────────────┐
│  PANEL TITLE                 │
├──────────────────────────────┤
│                              │
│  Panel content here          │
│                              │
└──────────────────────────────┘
```

- Border color: `--cyan` (default), `--magenta` (danger), `--amber` (warning)
- Border width: 1 px rendered line (or box-draw glyphs)
- Panel fill: `--bg-panel` with alpha 0.9
- Corner decoration: small 2×2 px diamond glyph at corners (optional detail)

### 1.5 Scanline Overlay

Applied globally on menu/overlay screens (not during gameplay HUD).
- Horizontal lines: every other row, `rgba(0,0,0,0.08)`
- Rendered as a fullscreen semi-transparent pattern via `ctx.fillRect` in a loop or pre-rendered 480×270 overlay image
- Subtlety: should NOT impair readability — purely atmospheric

### 1.6 Focus / Selection Indicator

- Active menu item: `▶` caret prefix (blinking at 2 Hz), text color `--cyan`, faint glow
- Non-active items: text color `--white-dim`
- Keyboard navigation: arrow keys move caret; Enter/Z confirms; Escape/X goes back
- Cursor blink: alternates every 500 ms

---

## 2. SCREEN 1 — MAIN MENU

### Layout (480 × 270)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ░░ ANIMATED BACKGROUND: city silhouette + neon rain ░░░░░  │
│                                                              │
│              ╔═══════════════════════════╗                    │
│              ║    N E O N R I F T       ║    y: 40           │
│              ║  SHADOW PROTOCOL         ║    y: 64           │
│              ╚═══════════════════════════╝                    │
│                                                              │
│                   ▶ NEW GAME                 y: 110          │
│                     CONTINUE                 y: 128          │
│                     SPEEDRUN                 y: 146          │
│                     ACHIEVEMENTS             y: 164          │
│                     SETTINGS                 y: 182          │
│                     LEADERBOARD              y: 200          │
│                                                              │
│                                                              │
│         v1.0          ©2026 NEONRIFT    y: 258               │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element             | Position (x, y)       | Size (w×h)       | Color                   | Notes                                       |
|----------------------|----------------------|------------------|-------------------------|---------------------------------------------|
| Background           | 0, 0                 | 480×270          | Animated scene           | 3-layer parallax: far city `#0a0a12`, mid buildings `#12121f` silhouettes, rain particles `--cyan` at 30% alpha |
| Logo "NEONRIFT"      | center-x, 40        | ~240×24          | `--cyan` with glow       | Large Title (3×), letter-spaced 4 px, slight glitch anim every 5s |
| Subtitle "SHADOW PROTOCOL" | center-x, 64  | ~192×16          | `--magenta`             | Heading (2×), letter-spaced 2 px             |
| Menu items           | center-x, 110–200   | auto × 16 each  | `--white-dim` / `--cyan` active | Heading (2×), 18 px vertical spacing   |
| Selection caret `▶`  | item.x − 16, item.y | 8×16             | `--cyan`, blink 2 Hz     | Drawn from bitmap font                      |
| Version label        | 8, 258               | auto × 8         | `--white-dim`           | Body (1×)                                    |
| Copyright            | 480−8 right-align, 258 | auto × 8       | `--white-dim`           | Body (1×)                                    |

### Interactions

| Input        | Action                                      |
|--------------|---------------------------------------------|
| ↑ / ↓        | Move selection caret between menu items     |
| Enter / Z    | Confirm selected option                     |
| Type "SHADOW"| Unlock Speedrun mode (if locked)            |

### Animations

- **Background rain:** Particles falling at 1–2 px/frame, respawn at top, random x. Count: ~60 particles, color `--cyan` at alpha 0.3, 1×1 px or 1×2 px.
- **City silhouette:** Static buildings with occasional window flicker (random pixels toggle amber/cyan every 2-5 s).
- **Logo glitch:** Every 4–6 seconds, for 3 frames: horizontal RGB split (shift red channel +2 px, blue −2 px), then snap back. Implemented by drawing the title text 3 times with offsets and blend modes.
- **Menu item hover/select:** Selected item scales from `--white-dim` to `--cyan` with a 4-frame color lerp.
- **Scanline overlay:** Active on this screen.

### Audio

- **BGM:** `menu_theme.mp3` — ambient cyberpunk synth loop, autoplay on first interaction.
- **SFX:** `menu_select.mp3` on caret move; `menu_confirm.mp3` on confirm.

### States

| Item          | Condition             | Visual                                    |
|---------------|-----------------------|-------------------------------------------|
| CONTINUE      | No save data          | Color `--white-dim` at 40% alpha, skip on nav |
| SPEEDRUN      | Not unlocked          | Color `--white-dim` at 40% alpha OR hidden; revealed after game complete or cheat  |
| All items     | Disabled during transition | Non-interactive, caret hidden          |

---

## 3. SCREEN 2 — HUD (IN-GAME OVERLAY)

### Layout (480 × 270)

The HUD is always drawn last (on top of all game layers) and uses minimal screen real estate.

```
┌──────────────────────────────────────────────────────────────┐
│ [HEALTH BAR]        [LEVEL NAME fade]          [SCORE]       │
│ [STAMINA BAR]                              [SPEEDRUN TIMER]  │
│ [SHARD ×3]                                                   │
│                                                              │
│                     ~~~ GAME WORLD ~~~                       │
│                                                              │
│                                                              │
│                                                              │
│                                           [KEYCARD ICON] ×1  │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element           | Position (x, y)   | Size (w×h)    | Color                        | Details                                                       |
|--------------------|-------------------|---------------|------------------------------|---------------------------------------------------------------|
| **Health bar BG**  | 8, 8              | 64×6          | `#1a1a2e`                    | Dark inset rectangle                                          |
| **Health bar fill**| 8, 8              | 0–64×6        | `--cyan`                     | Segmented: 5 segments of 12 px each + 1 px gap. Glow: `shadowBlur=3` `--cyan` |
| **Health bar border** | 7, 7           | 66×8          | `--cyan` at 50% alpha       | 1 px outline                                                  |
| **Stamina bar BG** | 8, 18             | 48×4          | `#1a1a2e`                    | Below health, smaller                                         |
| **Stamina bar fill** | 8, 18           | 0–48×4        | `--amber`                    | Continuous fill, glow: `shadowBlur=2` `--amber`               |
| **Stamina bar border** | 7, 17         | 50×6          | `--amber` at 50% alpha      | 1 px outline                                                  |
| **Data Shard icon** | 8, 28            | 8×8           | `--amber`                    | Small diamond sprite from `ui.png`                            |
| **Shard count**    | 18, 28            | auto×8        | `--white`                    | Body (1×), format: `×3`                                       |
| **Score**          | 480−8 right-align, 8 | auto×8     | `--white`                    | Body (1×), right-aligned, format: `SCR 00042350`              |
| **Speedrun timer** | 480−8 right-align, 18 | auto×8    | `--cyan`                     | Body (1×), only in speedrun mode, format: `12:34.567`         |
| **Keycard indicator** | 480−12, 270−20 | 10×10        | `--magenta` glow / `--white-dim` if absent | Bottom-right, keycard sprite + `×N` count |
| **Level name**     | center-x, 50      | auto×16       | `--white` → fade to 0       | Heading (2×), shown 2 s on level start, then alpha fade over 1 s |

### Health Bar Segments Detail

```
┌─┬──────────┬─┬──────────┬─┬──────────┬─┬──────────┬─┬──────────┐
│ │██████████│ │██████████│ │██████████│ │░░░░░░░░░░│ │░░░░░░░░░░│
└─┴──────────┴─┴──────────┴─┴──────────┴─┴──────────┴─┴──────────┘
  filled(cyan)   filled       filled       empty         empty
```

- 5 segments, each 12 px wide, 1 px gap between.
- Filled = `--cyan`, Empty = `--bg-panel` at 40% alpha.
- When segment depletes: 3-frame flash `--red` → empty.
- When health < 2 segments: remaining segments pulse (alpha oscillate 0.6–1.0 at 2 Hz).

### Stamina Bar Behavior

- Continuous fill (not segmented).
- Depletes on: heavy attack, dodge, sprint.
- Regenerates after 1 s idle (fill animates smoothly, ~2 px/frame).
- When empty: bar flashes `--red` twice, then dim `--white-dim`.

### Level Name Display

- Appears at y=50, auto-centered, using Heading text.
- Duration: hold 2000 ms, then alpha lerp 1.0 → 0.0 over 1000 ms.
- Format: `ACT I — BLACKOUT` (level name from data).

### Speedrun Timer

- Only rendered when `speedrunMode === true`.
- Format: `MM:SS.mmm` — minutes, seconds, milliseconds.
- Position: top-right, below score.
- Color: `--cyan`.
- On death penalty: flash `--red` for 500 ms, show `+10s` micro-label beside timer.

---

## 4. SCREEN 3 — PAUSE MENU

### Layout (480 × 270)

```
┌──────────────────────────────────────────────────────────────┐
│  ███████████████████████████████████████████████████████████  │
│  ██ DARKENED GAME SCENE (alpha 0.7 black overlay) █████████  │
│  ███████████████████████████████████████████████████████████  │
│                                                              │
│              ┌────────────────────────┐                      │
│              │      ═ PAUSED ═        │   y: 80              │
│              ├────────────────────────┤                      │
│              │  ▶ RESUME              │   y: 108             │
│              │    SETTINGS            │   y: 126             │
│              │    RESTART LEVEL       │   y: 144             │
│              │    QUIT TO MENU        │   y: 162             │
│              └────────────────────────┘                      │
│                                                              │
│                                                              │
│               [ESC] RESUME                   y: 250          │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element           | Position (x, y)     | Size (w×h)      | Color               | Notes                                          |
|--------------------|--------------------|-----------------|-----------------------|------------------------------------------------|
| **Dark overlay**   | 0, 0               | 480×270         | `--bg-overlay` (`#0a0a12` at 80% alpha) | Drawn over frozen game frame    |
| **Panel border**   | 152, 72             | 176×108         | `--cyan` box-drawing | Terminal panel style                           |
| **Title "PAUSED"** | center-x, 80        | auto×16         | `--cyan`             | Heading (2×), centered in panel                |
| **Divider**        | 152, 98              | 176×1          | `--cyan` at 50%      | Horizontal rule using `─` glyphs              |
| **Menu items**     | 168, 108–162         | auto×16 each   | `--white-dim`/`--cyan`| Heading (2×), 18 px vertical spacing          |
| **Caret `▶`**      | item.x−16, item.y   | 8×16           | `--cyan`, blink       |                                                |
| **Key hint**       | center-x, 250       | auto×8          | `--white-dim`        | Body (1×), `[ESC] RESUME`                     |
| **Scanlines**      | 0, 0                | 480×270         | as per §1.5          | Active on overlay                              |

### Transitions

| Trigger         | Animation                                                        | Duration |
|-----------------|------------------------------------------------------------------|----------|
| **Open (ESC)**  | Glitch effect: 3 frames of horizontal slice displacement (rows shift ±2–4 px randomly), then overlay fades in alpha 0→0.8 over 100 ms | 150 ms |
| **Close (RESUME)** | Reverse: overlay alpha 0.8→0 over 100 ms, 2-frame glitch | 120 ms |

### Interactions

| Input         | Action                                        |
|---------------|-----------------------------------------------|
| ↑ / ↓         | Move caret                                    |
| Enter / Z     | Confirm                                       |
| ESC           | Instant RESUME (close pause)                  |
| RESTART LEVEL | Confirmation sub-prompt: "ARE YOU SURE? Y/N"  |
| QUIT TO MENU  | Confirmation sub-prompt: "ARE YOU SURE? Y/N"  |

### Confirmation Sub-Prompt

Replaces menu items area:
```
│  ARE YOU SURE?              │
│    ▶ YES        NO          │
```
- `YES` / `NO` use same caret system, horizontal layout.
- `YES` color: `--red`, `NO` color: `--white`.

---

## 5. SCREEN 4 — SETTINGS PANEL

### Layout (480 × 270)

Accessible from Main Menu or Pause Menu. Rendered as a full-screen terminal panel.

```
┌──────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────┐    │
│  │              ═ SETTINGS ═                            │    │
│  ├──────────────────────────────────────────────────────┤    │
│  │                                                      │    │
│  │  MUSIC VOLUME     ████████░░░░░░░░  75%              │    │
│  │  SFX VOLUME       ██████████████░░  90%              │    │
│  │                                                      │    │
│  │  DIFFICULTY        ‹ NORMAL ›                        │    │
│  │                                                      │    │
│  │  SCANLINES         [ ON ]                            │    │
│  │  FULLSCREEN        [ OFF ]                           │    │
│  │                                                      │    │
│  │  ── CONTROLS ──────────────────────                  │    │
│  │  MOVE         ARROW / WASD                           │    │
│  │  JUMP         SPACE                                  │    │
│  │  ATTACK       Z / J                                  │    │
│  │  HEAVY ATK    X / K                                  │    │
│  │  BLOCK/PARRY  C / L                                  │    │
│  │  INTERACT     E                                      │    │
│  │  PAUSE        ESC                                    │    │
│  │                                                      │    │
│  │             [ESC] BACK                               │    │
│  └──────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element           | Position (x, y)     | Size            | Color                    | Notes                                     |
|--------------------|--------------------|-----------------|--------------------------|--------------------------------------------|
| **Panel border**   | 40, 16              | 400×238         | `--cyan`                 | Terminal panel, box-drawing                |
| **Title**          | center-x, 24        | auto×16         | `--cyan`                 | Heading (2×)                               |
| **Slider label**   | 56, row-y           | auto×8          | `--white`                | Body (1×)                                  |
| **Slider track**   | 200, row-y          | 128×6           | `--bg-panel`             | Dark inset bar                             |
| **Slider fill**    | 200, row-y          | 0–128×6         | `--cyan`                 | Filled portion (Music) / `--amber` (SFX)   |
| **Slider value**   | 332, row-y          | auto×8          | `--white-dim`            | Body (1×), `75%`                           |
| **Difficulty selector** | 200, row-y     | auto×8          | `--white`                | `‹ VALUE ›` — left/right arrows to change  |
| **Toggle**         | 200, row-y          | auto×8          | `--green` ON / `--red` OFF | `[ ON ]` or `[ OFF ]`                   |
| **Controls section** | 56, section-y     | 320×auto        | `--white-dim` labels, `--amber` keys | Two-column: action + key binding  |
| **Back hint**      | center-x, 238       | auto×8          | `--white-dim`            | Body (1×)                                  |

### Interactions

| Input           | Action                                            |
|-----------------|---------------------------------------------------|
| ↑ / ↓           | Move between settings rows                        |
| ← / →           | Adjust slider (±5%), cycle difficulty, toggle on/off |
| Enter / Z       | Confirm toggle / same as →                        |
| ESC / X         | Back to previous screen (save settings automatically) |

### Slider Detail

```
  ████████████░░░░░░░░  75%
  ↑ filled            ↑ empty
```
- Track: 128 px wide, 6 px tall, `--bg-panel`.
- Fill: left-aligned, `--cyan` for Music / `--amber` for SFX.
- Selected slider: fill color has `shadowBlur=3` glow.
- Knob: 2×6 px bright `--white` line at fill edge.
- Adjusts in 5% steps (26 positions across 128 px → 1 step ≈ 5 px).

### Difficulty Selector

| Value    | Color        |
|----------|-------------|
| EASY     | `--green`   |
| NORMAL   | `--amber`   |
| HARD     | `--red`     |

Arrows `‹ ›` pulse when selected (`--cyan` at 1.5 Hz blink).

---

## 6. SCREEN 5 — GAME OVER SCREEN

### Layout (480 × 270)

```
┌──────────────────────────────────────────────────────────────┐
│  ███ RED TINT OVERLAY (rgba(255,51,51,0.15)) ████████████   │
│                                                              │
│         S Y S T E M   F A I L U R E                         │
│              (glitch effect)                    y: 60        │
│                                                              │
│         ┌────────────────────────────┐                       │
│         │  TIME      03:42.120      │          y: 110       │
│         │  SCORE     12,450         │          y: 124       │
│         │  DEATHS    7              │          y: 138       │
│         └────────────────────────────┘                       │
│                                                              │
│              ▶ RETRY                            y: 172       │
│                QUIT TO MENU                     y: 190       │
│                                                              │
│                                                              │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element              | Position (x, y)    | Size           | Color                | Notes                                           |
|-----------------------|-------------------|----------------|----------------------|-------------------------------------------------|
| **Red tint overlay**  | 0, 0              | 480×270        | `rgba(255,51,51,0.15)` | Over frozen game frame + dark overlay `--bg-overlay` |
| **Title "SYSTEM FAILURE"** | center-x, 60 | auto×24       | `--red` with glow    | Large Title (3×), letter-spaced 6 px            |
| **Title glitch**      | —                  | —              | —                    | Continuous: every 1–3 s, horizontal slice shift for 4 frames + RGB split |
| **Stats panel**       | 140, 102           | 200×52         | `--bg-panel`, `--red` border | Box-drawing panel                       |
| **Stat labels**       | 148, row-y         | auto×8         | `--white-dim`        | Body (1×), left-aligned                         |
| **Stat values**       | 300 right-align, row-y | auto×8    | `--white`            | Body (1×), right-aligned in panel               |
| **Menu items**        | center-x, 172–190  | auto×16 each  | `--white-dim`/`--cyan` | Heading (2×)                                  |
| **Caret**             | item.x−16, item.y  | 8×16          | `--cyan` blink        |                                                 |
| **Scanlines**         | active             | —              | —                    | Increased intensity: alpha 0.12 (darker)        |

### Transitions

| Trigger                | Animation                                              | Duration |
|------------------------|--------------------------------------------------------|----------|
| **Player death → screen** | Screen flash `--red` full alpha → 0 over 200 ms, then glitch (6 frames RGB split/noise), then fade in overlay + text | 800 ms total |
| **RETRY selected**     | Glitch out (4 frames), then instant level restart       | 200 ms   |
| **QUIT TO MENU**       | Fade to black 300 ms, transition to Main Menu           | 300 ms   |

### Visual Hierarchy

1. **Title** — largest, red, glowing, animated — immediate attention
2. **Stats panel** — central, bordered, secondary focus
3. **Menu actions** — bottom, standard size, actionable

---

## 7. SCREEN 6 — LEVEL COMPLETE SCREEN

### Layout (480 × 270)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│           S E C T O R   C L E A R E D                       │
│                                                 y: 40        │
│                                                              │
│         ┌──────────────────────────────────┐                 │
│         │  TIME           02:15.340       │    y: 76         │
│         │  SCORE          18,200          │    y: 90         │
│         │  COLLECTIBLES   3 / 4           │    y: 104        │
│         │  COMBAT RATING  A               │    y: 118        │
│         └──────────────────────────────────┘                 │
│                                                              │
│              ★  ★  ☆                           y: 148        │
│           (star rating 2/3)                                  │
│                                                              │
│              ▶ NEXT LEVEL                      y: 186        │
│                REPLAY                          y: 204        │
│                QUIT TO MENU                    y: 222        │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element               | Position (x, y)    | Size         | Color                   | Notes                                         |
|------------------------|-------------------|--------------|-------------------------|-----------------------------------------------|
| **Title "SECTOR CLEARED"** | center-x, 40  | auto×24      | `--cyan` with glow       | Large Title (3×), letter-spaced 4 px          |
| **Stats panel**        | 124, 68            | 232×64       | `--bg-panel`, `--cyan` border | Box-drawing panel                        |
| **Stat labels**        | 132, row-y         | auto×8       | `--white-dim`            | Body (1×)                                     |
| **Stat values**        | 340 right-align, row-y | auto×8  | `--white`                | Body (1×)                                     |
| **Combat rating**      | 340, 118           | auto×8       | Rating-coded (see below) | Body (1×)                                     |
| **Stars**              | center-x, 148      | 16×16 each   | `--amber` filled / `--white-dim` empty | 3 stars, 8 px gap between, from `ui.png` spritesheet |
| **Menu items**         | center-x, 186–222  | auto×16 each | `--white-dim`/`--cyan`   | Heading (2×), 18 px spacing                   |
| **Scanlines**          | active              | —            | —                       |                                                |

### Combat Rating Colors

| Rating | Color       |
|--------|-------------|
| S      | `--amber` with glow and pulse |
| A      | `--cyan`    |
| B      | `--green`   |
| C      | `--white`   |
| D      | `--white-dim` |

### Star Rating Criteria

| Stars | Requirement                                        |
|-------|----------------------------------------------------|
| ★☆☆   | Complete level                                    |
| ★★☆   | Complete under par time AND ≥50% collectibles     |
| ★★★   | Complete under par time AND 100% collectibles AND 0 deaths |

### Transitions

| Trigger               | Animation                                   | Duration |
|-----------------------|---------------------------------------------|----------|
| **Level end → screen** | Screen brightens (white flash alpha 0→0.3→0 over 400 ms), title types in char-by-char (typewriter, 40 ms/char) | 1200 ms |
| **Stats reveal**       | Each stat row appears sequentially, 200 ms apart, sliding from right (x+20→x, alpha 0→1) | 800 ms total |
| **Stars reveal**       | Stars appear one-by-one with 300 ms delay, filled stars have scale pop (1.5×→1× over 150 ms) + sparkle particle | 900 ms |
| **NEXT LEVEL**         | Fade to black 300 ms → next level load       | 300 ms   |

---

## 8. SCREEN 7 — DIALOG / CUTSCENE UI

### Layout (480 × 270)

Dialog box anchored to bottom of screen. Game world (or cutscene art) visible above.

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│           ~~~ GAME WORLD / CUTSCENE ART ~~~                 │
│                                                              │
│                                                              │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ ┌──────┐  MIRA CHEN                                   │  │
│  │ │PORTR.│  ─────────                                   │  │
│  │ │64×64 │  The data-spike is our only chance, Kael.    │  │
│  │ │      │  Get it to the Core. We handle the rest.     │  │
│  │ └──────┘                                [Z] NEXT ▸   │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element                | Position (x, y)   | Size         | Color                  | Notes                                          |
|-------------------------|-------------------|--------------|------------------------|-------------------------------------------------|
| **Dialog panel BG**     | 8, 194             | 464×68       | `--bg-panel` alpha 0.95 | Rounded-corner feel via box-drawing            |
| **Dialog panel border** | 8, 194             | 464×68       | `--cyan`               | 1 px box-drawing border                        |
| **Portrait frame**      | 16, 202            | 52×52        | `--cyan` border 1 px   | Contains character portrait sprite (48×48)      |
| **Portrait image**      | 18, 204            | 48×48        | Full color sprite       | From `cutscenes/` or `ui.png` spritesheet       |
| **Character name**      | 76, 202            | auto×8       | `--amber`              | Body (1×), UPPERCASE                            |
| **Name underline**      | 76, 212            | name-width×1 | `--amber` at 50%       | Decorative separator                            |
| **Dialog text**         | 76, 218            | 388×32 (max 4 lines) | `--white`       | Body (1×), typewriter effect, 30 ms/char        |
| **Advance hint**        | 464−8 right, 254   | auto×6       | `--white-dim`          | Small (0.75×), `[Z] NEXT ▸` or `[Z] SKIP ▸`   |

### Typewriter Effect

- Characters appear one at a time: 30 ms per character default, 10 ms if player holds Z.
- Punctuation pause: `.` `!` `?` add 150 ms delay; `,` adds 80 ms delay.
- When all text visible, advance hint blinks `--cyan` at 2 Hz.
- Pressing Z during typing: instantly shows full text.
- Pressing Z when full text shown: advance to next dialog line (or close if last).

### Character Portrait Behavior

- Default: slight idle animation (2-frame blink cycle every 4 s).
- During dialog from this character: portrait has `--cyan` border glow (`shadowBlur=3`).
- Different character speaking: previous portrait dims to 50% alpha, new portrait fades in.

### Cutscene Panel Transitions

Between cutscene scene changes:
- **Slide-in:** New panel slides from right (x 480→0, 300 ms, ease-out).
- **Glitch cut:** 3 frames of static noise, then instant scene change.
- **Fade:** Black fade 200 ms → new scene 200 ms.

### Skip Functionality

- Hold ESC for 1.5 s to skip entire cutscene → shows "SKIP ▸▸" progress bar filling at top, color `--white-dim`.
- If released before full: cancels skip.

---

## 9. SCREEN 8 — TUTORIAL PROMPTS

### Layout Context

Tutorial prompts appear as floating UI near the relevant game object/location, within the game world canvas space (they move with the camera).

```
                  ┌──────────────────┐
                  │  [SPACE] JUMP    │
                  └──────────────────┘
                         ↓
               ████████████████████████
               ██ PLATFORM / OBJECT ██
```

### Element Specifications

| Element           | Position              | Size         | Color                   | Notes                                          |
|--------------------|-----------------------|--------------|-------------------------|-------------------------------------------------|
| **Prompt BG**      | object.x center, object.y − 24 | auto+8 × 14 | `--bg-panel` alpha 0.85 | Positioned above relevant object     |
| **Prompt border**  | matches BG             | +2 px        | `--cyan` at 60% alpha   | 1 px border                                    |
| **Key icon**       | prompt.x + 4, prompt.y + 3 | 8×8       | `--amber` BG, `--bg-dark` text | Rounded square with key letter        |
| **Action text**    | key.x + 12, prompt.y + 3 | auto×8    | `--white`               | Body (1×), e.g., `JUMP`, `GRAB LEDGE`          |
| **Arrow indicator**| prompt center-x, prompt.y + 14 | 4×4 | `--cyan`                | Small downward triangle pointing to object      |

### Behavior

| Event                      | Action                                             |
|----------------------------|----------------------------------------------------|
| Player enters trigger zone | Prompt fades in (alpha 0→1, 200 ms)               |
| Player performs action     | Prompt fades out (alpha 1→0, 300 ms) + small sparkle |
| Player leaves zone (no action) | Prompt fades out (500 ms)                     |
| Already completed tutorial | Prompt does not re-appear (tracked in save data)  |

### Tutorial Sequence (Level 1)

| Trigger location | Prompt text         |
|------------------|---------------------|
| First gap        | `[SPACE] JUMP`      |
| First ledge      | `[↑] GRAB LEDGE`   |
| First drop-down  | `[↓] DROP`          |
| First enemy      | `[Z] ATTACK`        |
| First door       | `[E] INTERACT`      |

### Visual Style Notes

- Prompts are **non-intrusive**: small, semi-transparent, dismissed after use.
- Maximum 1 prompt visible at a time.
- Prompt position is world-relative (scrolls with camera), clamped to screen edges if object is near canvas boundary (8 px safe margin from edges).

---

## 10. SCREEN 9 — ACHIEVEMENTS PANEL

### Layout (480 × 270)

Accessible from Main Menu. Full-screen terminal panel with scrollable list.

```
┌──────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────┐    │
│  │             ═ ACHIEVEMENTS ═          4 / 10         │    │
│  ├──────────────────────────────────────────────────────┤    │
│  │                                                      │    │
│  │  ★ GHOST IN THE MACHINE          UNLOCKED 2026-01-15│    │
│  │    Complete any level undetected                     │    │
│  │  ─────────────────────────────────────────────────── │    │
│  │  ★ CHROME SYMPHONY               ████████░░ 38/50   │    │
│  │    Defeat 50 enemies                                 │    │
│  │  ─────────────────────────────────────────────────── │    │
│  │  ◆ ZERO DAY                       LOCKED            │    │
│  │    Finish Level 1 in under 90s                       │    │
│  │  ─────────────────────────────────────────────────── │    │
│  │  ◆ █████████████████              LOCKED            │    │
│  │    ████████████████████████████                       │    │
│  │  ─────────────────────────────────────────────────── │    │
│  │                                    ↓ SCROLL ↓        │    │
│  └──────────────────────────────────────────────────────┘    │
│                [ESC] BACK                                    │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element               | Position (x, y)    | Size          | Color                    | Notes                                          |
|------------------------|-------------------|---------------|--------------------------|-------------------------------------------------|
| **Panel border**       | 24, 12             | 432×238       | `--cyan`                 | Terminal panel                                  |
| **Title**              | center-x, 20       | auto×16       | `--cyan`                 | Heading (2×)                                    |
| **Counter**            | 432−8, 20          | auto×8        | `--white-dim`            | Body (1×), `4 / 10`                             |
| **Achievement rows**   | 32, 44+             | 416×28 each   | —                        | Scrollable, max ~7 visible, scroll with ↑/↓     |
| **Unlocked icon**      | 36, row.y           | 8×8           | `--amber`                | ★ star from bitmap font                        |
| **Locked icon**        | 36, row.y           | 8×8           | `--white-dim`            | ◆ diamond, dimmed                               |
| **Achievement name**   | 48, row.y           | auto×8        | `--white` (unlocked) / `--white-dim` (locked) | Body (1×), may be redacted for hidden achievements |
| **Status badge**       | right-align, row.y  | auto×8        | `--green` UNLOCKED / `--white-dim` LOCKED / progress | Body (1×)  |
| **Description**        | 48, row.y + 10      | auto×8        | `--white-dim`            | Body (1×)                                       |
| **Progress bar**       | 280, row.y          | 80×4          | `--cyan` fill / `--bg-panel` track | For progressive achievements (e.g., 38/50) |
| **Unlock date**        | right-align, row.y  | auto×6        | `--white-dim`            | Small, `2026-01-15`                             |
| **Scroll indicator**   | center-x, 242       | auto×6        | `--white-dim`, blink      | Small (0.75×), `↓ SCROLL ↓`                    |
| **Divider**            | 32, row-end         | 416×1         | `--white-dim` at 20%     | Thin separator                                  |

### States

| State                    | Visual                                     |
|--------------------------|---------------------------------------------|
| **Unlocked**             | ★ amber icon, `--white` name, `--green` "UNLOCKED" with date, full description |
| **Locked (known)**       | ◆ dim icon, `--white-dim` name, description visible, "LOCKED" label |
| **Locked (hidden)**      | ◆ dim icon, name = `████████`, description = `████████████`, "???" label |
| **In progress**          | ★ dim icon, progress bar + fraction, description visible |

### Scroll Behavior

- ↑ / ↓ moves selection highlight across achievements.
- List scrolls when selection moves beyond visible area (smooth scroll, 4 px/frame).
- Scrollbar: right edge of panel, 2 px wide, `--cyan` at 40% alpha, position indicates viewport.

---

## 11. SCREEN 10 — LEADERBOARD

### Layout (480 × 270)

Accessible from Main Menu. Terminal/console styling.

```
┌──────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────┐    │
│  │            ═ LEADERBOARD ═                           │    │
│  │         ── TOP 10 SPEEDRUN TIMES ──                  │    │
│  ├──────────────────────────────────────────────────────┤    │
│  │  RANK   NAME       SCORE        TIME                │    │
│  │  ────   ────       ─────        ────                │    │
│  │   01.   KAE       245,600      23:14.320            │    │
│  │   02.   MIR       198,300      27:05.100            │    │
│  │   03.   DEK       176,450      29:42.890            │    │
│  │   04.   AXM       155,200      31:18.440            │    │
│  │ ▶ 05.   YOU       142,100      33:55.670 ◄          │    │
│  │   06.   ---       ---          ---                  │    │
│  │   07.   ---       ---          ---                  │    │
│  │   08.   ---       ---          ---                  │    │
│  │   09.   ---       ---          ---                  │    │
│  │   10.   ---       ---          ---                  │    │
│  │                                                      │    │
│  │  YOUR BEST: 33:55.670   RANK: #05                   │    │
│  └──────────────────────────────────────────────────────┘    │
│                [ESC] BACK                                    │
└──────────────────────────────────────────────────────────────┘
```

### Element Specifications

| Element               | Position (x, y)    | Size          | Color                    | Notes                                          |
|------------------------|-------------------|---------------|--------------------------|-------------------------------------------------|
| **Panel border**       | 24, 12             | 432×238       | `--cyan`                 | Terminal panel                                  |
| **Title**              | center-x, 20       | auto×16       | `--cyan`                 | Heading (2×)                                    |
| **Subtitle**           | center-x, 38       | auto×8        | `--white-dim`            | Body (1×)                                       |
| **Column headers**     | table-x, 56        | auto×8        | `--amber`                | Body (1×), UPPERCASE                            |
| **Header underline**   | table-x, 66        | table-w×1     | `--amber` at 50%         | Using `─` characters                            |
| **Rank cells**         | 40, 70 + row*14    | auto×8        | `--white-dim`            | Body (1×), `01.` format                         |
| **Name cells**         | 88, "                | auto×8        | `--white`                | Body (1×), 3-letter initials                    |
| **Score cells**        | 168, "              | auto×8        | `--white`                | Body (1×), comma-separated                      |
| **Time cells**         | 296, "              | auto×8        | `--white`                | Body (1×), `MM:SS.mmm`                          |
| **Player row**         | full row            | full width    | `--cyan` text, `▶ ◄` markers | Highlighted with glow, background `--bg-panel` at higher alpha |
| **Empty slots**        | "                   | "             | `--white-dim` at 30%     | `---` placeholders                              |
| **Player best summary**| 40, 224             | auto×8        | `--cyan`                 | Body (1×), `YOUR BEST: ... RANK: #05`           |
| **Back hint**          | center-x, 254       | auto×8        | `--white-dim`            | Body (1×)                                       |
| **Scanlines**          | active              | —             | —                        |                                                  |

### Table Column Layout (x offsets)

| Column | Start x | Width    |
|--------|---------|----------|
| RANK   | 40      | 40 px    |
| NAME   | 88      | 72 px    |
| SCORE  | 168     | 120 px   |
| TIME   | 296     | 128 px   |

### Player Row Highlight

- Background: `--cyan` at 8% alpha, full row width.
- Text: all columns `--cyan` instead of `--white`.
- `▶` prefix (left) and `◄` suffix (right) — blinking at 1.5 Hz.
- If no scores yet: show `NO DATA` centered, color `--white-dim`.

### Data Source

- All data from `localStorage` (`neonrift_save.speedrunBest` and best scores).
- Default entries (pre-populated): 4 lore-based entries (KAE, MIR, DEK, AXM) with default times.
- Player overwrites lowest entry when beating their score.

---

## 12. GLOBAL INTERACTION STATES

### Menu Item States

| State       | Text color    | Glow          | Caret | Additional                          |
|-------------|--------------|---------------|-------|-------------------------------------|
| **Default** | `--white-dim` | none          | no    |                                      |
| **Focused** | `--cyan`      | `shadowBlur=3`| `▶` blinking | Transition: 100 ms color lerp |
| **Active (pressed)** | `--white` | `shadowBlur=5` | `▶` solid | Hold for 1 frame, release triggers action |
| **Disabled**| `--white-dim` 40% alpha | none | skip in nav | Non-interactive                  |

### Slider States

| State       | Fill color   | Knob           | Border                             |
|-------------|-------------|----------------|-------------------------------------|
| **Default** | token color  | `--white-dim`  | none                                |
| **Focused** | token color  | `--white`      | `--cyan` 1 px glow                 |
| **Adjusting** | brighter  | `--cyan`       | glow intensified                    |

### Toggle States

| State       | Label         | Color                              |
|-------------|--------------|-------------------------------------|
| **ON**      | `[ ON ]`     | `--green`                           |
| **OFF**     | `[ OFF ]`    | `--red` at 60% alpha                |
| **Focused** | brackets glow `--cyan` | —                          |

### Button-style Confirmations (RETRY, NEXT LEVEL, etc.)

Same as menu item states — these are text-based menu items, not graphical buttons.

---

## 13. ANIMATION & TRANSITION REFERENCE

### Transition Types

| Name              | Description                                                                 | Duration | Use                             |
|--------------------|-----------------------------------------------------------------------------|----------|---------------------------------|
| **Glitch Cut**     | 3–6 frames of random horizontal row displacement (±2–8 px) + brief RGB split + static noise overlay | 100–200 ms | Pause open/close, scene changes |
| **Fade to Black**  | Alpha lerp: 0 → 1 over duration. Black fill rect.                         | 200–400 ms | Level transitions, quit          |
| **Fade from Black**| Alpha lerp: 1 → 0 over duration.                                          | 200–400 ms | Level start, return from black   |
| **White Flash**    | Full-canvas white rect, alpha spikes 0 → 0.4 → 0                          | 300 ms    | Level complete, checkpoint         |
| **Typewriter**     | Characters appear sequentially                                              | 30 ms/char | Dialog text, title reveals       |
| **Slide In**       | Element x-offset lerps from +20 px to 0, alpha 0 → 1                      | 200 ms    | Stats reveal, panel elements     |
| **Scale Pop**      | Element scales 1.5× → 1× with ease-out                                    | 150 ms    | Star reveal, achievement unlock  |
| **Pulse**          | Alpha oscillates between 0.6 and 1.0 in sine wave                         | Continuous, 500 ms cycle | Low health, selected items |
| **Scanline Scroll**| Bright scanline bar (4 px tall, 5% alpha white) scrolls top-to-bottom      | 4 s loop  | Menu screens overlay              |

### Per-Screen Transitions Summary

| From → To                | Enter transition      | Exit transition       |
|--------------------------|-----------------------|-----------------------|
| Boot → Main Menu         | Fade from black       | —                     |
| Main Menu → Game (NEW)   | Fade to black         | Fade from black       |
| Main Menu → Settings     | Slide in panel        | Slide out panel       |
| Main Menu → Achievements | Slide in panel        | Slide out panel       |
| Main Menu → Leaderboard  | Slide in panel        | Slide out panel       |
| Gameplay → Pause         | Glitch cut + overlay  | Glitch cut (reverse)  |
| Gameplay → Game Over     | Red flash + glitch    | Glitch cut (RETRY) / Fade to black (QUIT) |
| Gameplay → Level Complete| White flash + typewriter | Fade to black        |
| Gameplay → Dialog        | Panel slides up       | Panel slides down     |

---

## 14. ACCESSIBILITY NOTES

### Contrast Ratios

All text meets minimum contrast ratios against their backgrounds:

| Text / Background                      | Ratio    | WCAG Level |
|-----------------------------------------|----------|------------|
| `--white` (#e0e0e0) / `--bg-panel` (#12121f) | 12.5:1 | AAA        |
| `--cyan` (#00f0ff) / `--bg-panel` (#12121f) | 10.8:1  | AAA        |
| `--amber` (#ffaa00) / `--bg-panel` (#12121f) | 9.2:1  | AAA        |
| `--white-dim` (#8888a0) / `--bg-panel` (#12121f) | 5.1:1 | AA      |
| `--red` (#ff3333) / `--bg-dark` (#0a0a12) | 5.8:1   | AA         |

### Keyboard Navigation

- **All screens are fully keyboard-navigable** — no mouse/pointer required.
- Focus order follows visual top-to-bottom layout.
- Active focus is always visible (caret `▶` + color shift).
- ESC always goes "back" (close panel, unpause, return to menu).
- No focus traps — user can always escape any screen.

### Text Readability

- Minimum text size: 6×6 px (Small) — used only for non-essential hints.
- All critical information: 8×8 px (Body) minimum.
- Menu items: 16×16 px (Heading) — easily readable even at native 480×270.
- All text UPPERCASE for bitmap font clarity (no lowercase ambiguity at small sizes).
- Minimum 2 px spacing between text lines.

### Motion Sensitivity

- Glitch effects are brief (≤200 ms) and infrequent (every 4–6 s).
- Scanline effect can be **toggled OFF** in Settings.
- No continuous rapid flashing — all pulse effects are smooth sine waves, not hard on/off.

### Color Independence

- No information is conveyed by color alone:
  - Health bar: segmented (count is readable) + position (left = more).
  - Stars: filled ★ vs outline ☆ shape difference.
  - Achievements: ★ vs ◆ icon shape for unlocked vs locked.
  - Difficulty: text label always present alongside color.

---

## APPENDIX A — COORDINATE QUICK REFERENCE

All values in native 480×270 pixel space.

| Screen        | Key anchor points                                                |
|---------------|------------------------------------------------------------------|
| Main Menu     | Logo center (240, 52), Menu start (240, 110), spacing 18 px     |
| HUD           | Health (8, 8), Stamina (8, 18), Score (472 right, 8), Shards (8, 28) |
| Pause Menu    | Panel (152, 72) 176×108, Menu start (168, 108)                  |
| Settings      | Panel (40, 16) 400×238                                           |
| Game Over     | Title (240, 60), Stats panel (140, 102) 200×52, Menu (240, 172) |
| Level Complete| Title (240, 40), Stats (124, 68) 232×64, Stars (240, 148), Menu (240, 186) |
| Dialog        | Panel (8, 194) 464×68, Portrait (16, 202) 52×52, Text (76, 218) |
| Tutorial      | Dynamic — relative to game object, 24 px above                   |
| Achievements  | Panel (24, 12) 432×238, Rows start y=44, row height 28 px       |
| Leaderboard   | Panel (24, 12) 432×238, Table start y=70, row height 14 px      |

---

## APPENDIX B — ASSET REQUIREMENTS

### UI Spritesheet (`assets/sprites/ui.png`)

| Sprite          | Size (px) | Count | Notes                              |
|-----------------|-----------|-------|------------------------------------|
| Star filled     | 16×16     | 1     | Amber `--amber`                    |
| Star empty      | 16×16     | 1     | Outline `--white-dim`              |
| Data shard icon | 8×8       | 1     | Amber diamond                      |
| Keycard icon    | 10×10     | 1     | Magenta card shape                 |
| Key icons (WASD, arrows, Z, X, C, E, SPACE, ESC) | 8×8 each | 12 | For tutorial prompts |
| Health segment  | 12×6      | 2     | Filled + empty                     |
| Caret `▶`       | 8×8       | 1     | Cyan arrow                         |

### Bitmap Font (`assets/fonts/terminal.png`)

- Grid: 16 columns × 6 rows (96 characters).
- Glyph size: 8×8 px each.
- Character map: ASCII 32–127 (space through tilde) + box-drawing characters in extended rows.
- Color: white (#ffffff) on transparent — tinted at draw-time via `ctx.globalCompositeOperation = 'source-atop'` or pre-colored spritesheets per token color.

### Character Portraits (`assets/sprites/cutscenes/`)

| Character  | Size    | Frames |
|------------|---------|--------|
| Kael Voss  | 48×48   | 2 (neutral, determined)  |
| Mira Chen  | 48×48   | 2 (neutral, urgent)      |
| Dek Rourke | 48×48   | 2 (nervous, betrayal)    |
| AXIOM      | 48×48   | 3 (calm, geometric shift)|

---

*End of UX/UI Design Specification — NEONRIFT: SHADOW PROTOCOL v1.0*
