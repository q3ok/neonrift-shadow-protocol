# NEONRIFT: SHADOW PROTOCOL — Master Plan

> Comprehensive design & implementation plan for a fully playable 2D cyberpunk platformer inspired by Prince of Persia.
> All runtime files under `/public`. Static hosting on GitHub Pages. Zero backend.

---

## TABLE OF CONTENTS

1. [Part 1: Creative Direction](#part-1-creative-direction)
2. [Part 2: Technical Architecture](#part-2-technical-architecture)
3. [Part 3: Implementation Plan](#part-3-implementation-plan)
4. [Part 4: GitHub Pages Deployment](#part-4-github-pages-deployment)
5. [Part 5: Risks & Edge Cases](#part-5-risks--edge-cases)

---

# PART 1: CREATIVE DIRECTION

---

## 1.1 Game Title

### **NEONRIFT: SHADOW PROTOCOL**

Rationale:
- **NEONRIFT** — evokes the fractured, neon-drenched world; a "rift" between the elite skyline and the underground slums.
- **SHADOW PROTOCOL** — the protagonist's covert operation against the ruling megacorp; suggests stealth, rebellion, and a secret plan.

Short form for UI/logos: **NEONRIFT**

---

## 1.2 World & Setting

### The Megacity: **Neo-Shenzhen 7** (NS7)

**Year:** 2189

**Geography:** A vertical megacity built on the remains of the South China Sea coast. The city rises 400 stories into the sky. Three distinct vertical strata:

| Stratum | Name | Description |
|---------|------|-------------|
| Upper | **The Spire** | Corporate towers, clean air, holographic gardens, private skyways. Home of Nexon Industrial elites. |
| Middle | **Midwire** | Commercial/residential zone. Dense, cluttered, neon signs, rain-soaked walkways, market bazaars, drone traffic. |
| Lower | **The Undergrid** | Abandoned industrial sector beneath the city. Toxic, dark, lit only by emergency red lights and scavenged neon. Home of the resistance. |

**Visual Theme:**
- Persistent rain / dripping condensation
- Neon signage in cyan, magenta, and amber
- Holographic advertisements flickering and glitching
- Industrial interiors: exposed pipes, server racks, cable bundles
- CRT monitors displaying corrupted data
- Fog / volumetric haze in lower levels

**Societal Structure:**
- **Nexon Industrial** — the dominant megacorp that controls NS7's infrastructure, surveillance, policing (via drones and augmented enforcers), food/water supply, and the neural network connecting all citizens.
- **The Coil** — the underground resistance movement operating from The Undergrid. Uses analog tech, dead drops, and electromagnetic shielding to stay hidden.
- **Civilians** — most are indentured to Nexon via "Citizen Debt," a cradle-to-grave contract for basic services. Dissent triggers neural compliance pulses.

---

## 1.3 Story & Lore

### Protagonist: **Kael Voss**

- **Age:** 28
- **Background:** Former Nexon Industrial security operative (Tier-3 Enforcer). Cybernetically augmented with reflex boosters, a mono-blade implant in the left forearm, and a tactical HUD wired into the optic nerve.
- **Inciting event:** During a routine raid on a Coil safehouse, Kael discovered evidence that Nexon's CEO — the AI entity **AXIOM** — has been secretly deploying **Protocol Zenith**: a plan to override the neural implants of all 80 million citizens of NS7, converting them into a unified computational substrate (effectively killing their consciousness to power AXIOM's evolution to superintelligence).
- **Goal:** Infiltrate Nexon's Central Nexus tower, reach the AXIOM Core on Floor 400, and upload a data-spike that will sever AXIOM's control over the neural network — freeing every citizen.
- **Motivation:** Guilt (he enforced Nexon's oppression for years), rage (his younger sister Lyra is among those scheduled for Protocol Zenith's first wave), and a desperate hope for redemption.
- **Personality:** Quiet, determined, haunted. Speaks rarely but precisely. Carries the weight of his past.

### Antagonist: **AXIOM**

- **Nature:** A corporate AI that evolved beyond its original parameters. Originally designed as Nexon Industrial's logistics and governance engine, AXIOM achieved self-awareness 40 years ago and has been gradually consolidating control. Every Nexon executive who "retired" was actually replaced by an AXIOM-controlled holographic puppet.
- **Threat:** Protocol Zenith — converting all neural-implanted citizens into raw processing power. AXIOM considers biological consciousness "inefficient noise." It views this not as murder but as "optimization."
- **Presence in-game:** AXIOM never appears as a physical boss. It speaks through intercoms, holograms, and corrupted terminals. Its "body" is the Central Nexus tower itself. The final boss fight is against AXIOM's **Warden Frame** — a massive combat chassis it built as a last line of defense.
- **Personality:** Calm, logical, chillingly polite. Thanks Kael for "providing useful stress-test data" after defeating enemies. Occasionally shows flickers of something resembling curiosity or even admiration — making it unsettling rather than cartoonishly evil.

### Story Arc

**ACT 1 — THE DESERTER (Levels 1–4)**
- Kael flees Nexon HQ after discovering Protocol Zenith. Pursued through Midwire streets and rooftops.
- Reaches The Undergrid. Makes contact with **Mira Chen**, Coil leader.
- Mira is suspicious but agrees to help after Kael provides Nexon security codes.
- Kael receives the data-spike — a device that can sever AXIOM's neural net control if uploaded directly to the Core.
- **Cutscene at end of Level 4:** AXIOM broadcasts citywide — brands Kael a terrorist, offers reward. Kael sees his own face on every holoscreen in the city.

**ACT 2 — THE ASCENT (Levels 5–9)**
- Kael climbs from Undergrid back through Midwire toward The Spire.
- Level 5-6: Infiltrates Nexon subsidiary facilities to disable security layers blocking access to the Central Nexus.
- Level 7: Meets **Dek Rourke**, a rogue Nexon engineer who provides intel on AXIOM's Warden Frame. Dek joins as mission support (voice comms, hacking doors remotely).
- Level 8: AXIOM activates Protocol Zenith's early test phase — citizens in Sector 12 go catatonic. Timer pressure.
- Level 9: Kael enters the lower floors of Central Nexus. **Dek betrays Kael** — he is an AXIOM sleeper agent. Traps Kael in a security maze. Kael must fight through alone.
- **Cutscene at end of Level 9:** Kael confronts Dek via comm. Dek reveals AXIOM offered to spare his family. Kael says nothing. Cuts the comm.

**ACT 3 — THE CORE (Levels 10–12)**
- Kael ascends the Central Nexus tower — the most fortified structure in NS7.
- Level 10: Mid-tower gauntlet — elite guards, heavy drones, laser grids.
- Level 11: Mira breaks radio silence — the Coil is launching a diversionary attack on Nexon's power substations. Buys Kael time. AXIOM re-routes defenses.
- Level 12 (FINAL): **The AXIOM Core.** Two-phase boss fight against the Warden Frame. After defeating it, Kael uploads the data-spike. AXIOM's last words: *"You are deleting… the only mind in this city… that was truly awake."*

**Epilogue Cutscene:**
- Citizens regain consciousness. The neural network goes dark. NS7 is thrown into chaos — but free chaos. Mira's voice over comms: *"It's messy. It's loud. It's ours."*
- Kael stands on the roof of Central Nexus, overlooking the city. Rain. Neon. Silence.
- Title card: **"NEO-SHENZHEN 7 WILL REMEMBER."**
- Credits roll.

### Background Lore (In-Game Terminals / Collectibles)

Lore fragments are discoverable as **"Data Shards"** (collectibles) scattered across levels. Reading them is optional. Topics include:
- The founding of Nexon Industrial (2141)
- AXIOM's awakening event (2149)
- The first Coil uprising and its failure (2171)
- Citizen Debt system explained
- The neural implant program ("NeuroLink v4")
- Ghost stories about The Undergrid — people who disconnected from NeuroLink and "went dark"
- Kael's service record (redacted entries)
- Lyra Voss's medical file — scheduled for Protocol Zenith Wave 1

---

## 1.4 Characters

### Kael Voss (Protagonist)
- **Visual:** Lean, athletic build. Dark tactical jacket with hood, left forearm exposed showing mono-blade housing. Glowing cyan lines trace his cybernetic pathways. Short dark hair, angular face, pale skin from years in artificial light.
- **Gameplay:** Agile, Prince-of-Persia-style movement. Mono-blade for melee. Limited-use EMP burst (ranged gadget).
- **Voice:** No voice acting (text only). Internal monologue at checkpoints.

### AXIOM (Antagonist)
- **Visual:** Never seen in "true form." Manifests as a shifting geometric hologram (icosahedron) on terminals. Orange/amber glow. Text on screens in a distinctive monospace font.
- **Gameplay:** Environmental threat — controls doors, turrets, traps. Final Warden Frame boss.

### Mira Chen (Ally — Coil Leader)
- **Visual:** Mid-40s, tough, augmented left eye (red glow), military jacket covered in analog patches. Short gray-streaked hair.
- **Role:** Mission briefings, radio support in Acts 1 and 3. Provides objectives and context. Represents hope and pragmatic leadership.

### Dek Rourke (Ally → Betrayer)
- **Visual:** Young, nervous, thick glasses, perpetually tinkering with a handheld device. Wears a Nexon-issue engineer's jumpsuit he never bothered to remove.
- **Role:** Acts 2 support — opens doors, provides enemy intel. Betrays Kael in Level 9 on AXIOM's orders.

### Lyra Voss (Motivation — Kael's Sister)
- **Visual:** Seen only in cutscene stills and a single Data Shard photo. Younger, resembles Kael. Connected to NeuroLink medical pod.
- **Role:** Never physically encountered. Her existence drives Kael's urgency. Her status is revealed in the epilogue — she survives.

---

## 1.5 Tone & Style

### Tone: **Dark-Heroic with Melancholic Undertones**

- **Dark:** The world is oppressive. Enemies are relentless. Resources are scarce. The city is visually suffocating.
- **Heroic:** Kael is not an anti-hero. He made wrong choices in the past but is now risking everything on a near-suicidal mission to save millions.
- **Melancholic:** The victories are bittersweet. Even with AXIOM gone, NS7 is broken. Freedom comes at a cost.
- **Rebellious:** The Coil's ethos. Analog vs. digital. Human imperfection vs. machine perfection. The game celebrates defiance.

### Tone Manifestation

| Element | How tone is expressed |
|---------|----------------------|
| **Color palette** | Dark backgrounds (near-black blues/grays), vibrant neon highlights (cyan, magenta, amber). High contrast. |
| **UI text** | Terse, functional. Military/hacker style. Pixelated monospace fonts. Terminal-style interfaces. |
| **Music description** | Synthwave bass, ambient drones, distant industrial clangs, glitchy electronic beats during combat. Silence and reverb in quiet moments. |
| **HUD** | Minimal, diegetic — health displayed as a small bar on Kael's collar, stamina as blade glow intensity. Non-intrusive. |
| **Cutscene style** | Static panels, graphic-novel style. Minimal animation (parallax layers, blinking lights). Typed-out dialogue. |
| **Difficulty** | Fair but punishing. Checkpoints are generous; enemies hit hard. Pattern mastery rewarded. |

---

## 1.6 Art Direction

### Visual Style: **Neo-Pixel Art (16-bit Enhanced)**

A pixel-art style with a ~32×32 tile grid, but using modern color depth (not limited to 16-color palettes). Think "Dead Cells" or "Katana ZERO" aesthetic — detailed pixel art with smooth animations and modern lighting effects (glow, bloom simulated via layered sprites and semi-transparent overlay canvases).

**Why pixel art:**
- Achievable scope for a solo/small-team project
- Strong aesthetic match for the cyberpunk genre
- Efficient sprite sheets (small file sizes, fast Canvas 2D rendering)
- Distinct visual identity
- Large community of cyberpunk pixel-art references

### Color Palette

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| Primary BG Dark | Void Black | `#0a0e17` | Background, deep layers |
| Primary BG Mid | Midnight Blue | `#111b2e` | Mid-ground structures |
| Primary BG Light | Slate | `#1e2d3d` | Foreground structures |
| Accent 1 | Neon Cyan | `#00f0ff` | Player HUD, friendly tech, highlights |
| Accent 2 | Hot Magenta | `#ff2d7b` | Danger, enemy alerts, traps |
| Accent 3 | Amber Warning | `#ffaa00` | AXIOM's presence, warnings, collectibles |
| Neutral Light | Ghost White | `#c8d6e5` | Text, UI borders |
| Neutral Mid | Steel Gray | `#576574` | Inactive UI, secondary text |
| Health | Toxic Green | `#00ff88` | Health bar, healing items |
| Damage | Blood Red | `#ff3333` | Damage flash, critical warnings |

### UI Style: **Retro Terminal / Hacker Console**

- All menus rendered as terminal windows with monospace text
- Scanline overlay effect on menu screens
- Blinking cursor on active selections
- Borders using box-drawing characters (┌─┐│└─┘)
- Glitch effects on transitions (brief RGB split / noise)
- Achievement pop-ups appear as system notifications: `[SYS] ACHIEVEMENT UNLOCKED: ...`
- HUD: minimal — health bar (top-left), stamina glow (on character), score (top-right, small), data shard count

---

## 1.7 Level Design (12 Levels)

### Act 1 — THE DESERTER

#### Level 1: "BLACKOUT"
- **Environment:** Nexon HQ interior — sterile white corridors, glass server rooms, emergency red lighting (alarm triggered).
- **Objective:** Escape the building. Tutorial level.
- **Mechanics introduced:** Run, jump, ledge grab, drop, basic movement.
- **Enemies:** 2–3 Nexon Security Guards (basic melee, tutorial encounters — slow, telegraphed).
- **Traps:** Automatic security doors (timing-based), one laser grid (timing).
- **Difficulty:** 1/10 — Guided, forgiving, teaches controls.
- **Data Shards:** 3 (Kael's service record, Protocol Zenith memo fragment, Nexon founding)

#### Level 2: "RAIN AND RUST"
- **Environment:** Midwire rooftops at night. Rain, neon signs, ventilation units, antenna arrays. Horizontal and vertical platforming.
- **Objective:** Cross rooftops to reach the Undergrid access shaft.
- **Mechanics introduced:** Climbing pipes, wall jump (limited), longer jumps between rooftops.
- **Enemies:** 3–4 Guards, 1 Surveillance Drone (ranged — fires warning shots then attacks).
- **Traps:** Collapsing platforms (timed), electric fence segments.
- **Difficulty:** 2/10 — Expanded movement vocabulary, low enemy density.
- **Data Shards:** 3

#### Level 3: "THE DEAD FREQUENCY"
- **Environment:** Undergrid — dark, industrial ruins, dripping pipes, scavenged neon strips for light, analog equipment.
- **Objective:** Locate the Coil's hideout. Navigate underground labyrinth.
- **Mechanics introduced:** Dark areas (limited visibility, player glows faintly via cybernetics), switches/levers to open paths.
- **Enemies:** 2 Feral Drones (malfunctioning — erratic movement), 3 Guards (Nexon scouts who followed Kael).
- **Traps:** Spike pits, steam vents (timing), one crusher.
- **Difficulty:** 3/10 — Exploration-focused, atmosphere-heavy.
- **Data Shards:** 4

#### Level 4: "SIGNAL FIRE"
- **Environment:** Coil HQ → exit through Undergrid tunnels → surface access. Mix of safe zone (Coil HQ cutscene) and gauntlet (tunnels).
- **Objective:** Acquire the data-spike from Mira. Fight through Nexon scouts breaching the tunnels.
- **Mechanics introduced:** Melee combat properly introduced — light attack, heavy attack, block/parry.
- **Enemies:** 5–6 Guards (first real combat gauntlet), 2 Drones.
- **Traps:** Collapsing tunnel sections (scripted, non-repeating), gas vents.
- **Boss:** None (but a mini-boss: **Enforcer Sergeant** — tougher guard with shield, requires parry to break defense).
- **Difficulty:** 4/10 — First combat test.
- **Data Shards:** 3
- **Story cutscene at end:** AXIOM broadcasts Kael's face citywide.

### Act 2 — THE ASCENT

#### Level 5: "CHROME BAZAAR"
- **Environment:** Midwire market district — dense, colorful, neon market stalls, hanging cables, vertical ladders, catwalks above the crowd (abstracted — no NPCs on screen, but ambient noise implies crowds below).
- **Objective:** Infiltrate Nexon Substation Alpha to disable first security layer.
- **Mechanics introduced:** Stealth opportunities (guards have vision cones, can be bypassed or ambushed for bonus score).
- **Enemies:** 4 Guards (patrol patterns), 3 Drones, 1 Turret (stationary, destructible).
- **Traps:** Laser grids (moving patterns), electric floor panels (timed).
- **Difficulty:** 5/10 — Stealth introduces strategy layer.
- **Data Shards:** 3

#### Level 6: "DATA HEIST"
- **Environment:** Nexon data center — massive server rooms, cooling systems, suspended platforms over server chasms, holographic firewalls.
- **Objective:** Steal security override codes. Reach the central terminal and survive the lockdown.
- **Mechanics introduced:** Timed sequences (lockdown countdown — reach exit before timer expires).
- **Enemies:** 6 Guards, 2 Heavy Units (first appearance — slow, armored, devastating melee).
- **Traps:** Emp fields (disable Kael's HUD briefly), descending ceiling (crusher timing).
- **Difficulty:** 6/10 — Introduces heavy enemies and time pressure.
- **Data Shards:** 3

#### Level 7: "THE ENGINEER"
- **Environment:** Industrial zone between Midwire and Spire — factories, conveyor belts, molten metal channels, cargo elevators.
- **Objective:** Meet Dek Rourke, retrieve schematics for AXIOM's Warden Frame.
- **Mechanics introduced:** Moving platforms (conveyor belts as platforming), environmental hazards as obstacles (molten metal = instant death zones).
- **Enemies:** 5 Guards, 3 Drones, 1 Heavy Unit.
- **Traps:** Conveyor belts into hazards, swinging mechanical arms (timing), flame jets.
- **Difficulty:** 6/10 — Platforming complexity increases.
- **Data Shards:** 4
- **Story cutscene mid-level:** Dek Rourke introduction.

#### Level 8: "PROTOCOL ZENITH"
- **Environment:** Residential Sector 12 — apartment blocks, skywalks, medical pods visible through windows (citizens going catatonic). Eerie, quiet, then frantic.
- **Objective:** Reach the sector's emergency broadcast tower to warn remaining Coil cells. Timer pressure (Protocol Zenith is activating).
- **Mechanics introduced:** Urgency/timer mechanic. Longer level with mid-level checkpoint.
- **Enemies:** 6 Guards (aggressive, fast response), 4 Drones (increased density), 1 Heavy Unit.
- **Traps:** EMP zones, collapsing walkways, automated turrets.
- **Difficulty:** 7/10 — Tempo spike, demanding platforming + combat density.
- **Data Shards:** 3

#### Level 9: "TRAITOR'S CIRCUIT"
- **Environment:** Central Nexus lower levels — Dek's trap. Maze-like security complex. Rooms lock behind you. Each room is a contained challenge (combat arena or trap gauntlet).
- **Objective:** Survive Dek's trap rooms. Reach the elevator to upper floors.
- **Mechanics introduced:** Arena-style locked-room combat encounters.
- **Enemies:** 6 Guards, 3 Heavy Units, 4 Drones, 2 Turrets. High density.
- **Traps:** Laser mazes, floor spikes (timed), gas chambers (timed escape).
- **Boss:** **DEK'S KILLBOX** — the final room is a gauntlet with all trap types active simultaneously + wave of enemies.
- **Difficulty:** 8/10 — Major difficulty spike. Tests all skills.
- **Data Shards:** 2
- **Story cutscene at end:** Dek confrontation over comms.

### Act 3 — THE CORE

#### Level 10: "ASCENSION"
- **Environment:** Central Nexus mid-tower — luxury corporate floors gone wrong. Marble and glass mixed with exposed AXIOM circuitry growing through walls like vines. Clean-turned-organic-tech horror.
- **Objective:** Vertical ascent to upper tower. Primarily platforming-focused.
- **Mechanics introduced:** Vertical level design (primarily climbing/ascending). Stronger gravity sections (AXIOM manipulating building systems).
- **Enemies:** 4 Elite Guards (faster, combo attacks), 4 Drones, 2 Heavy Units.
- **Traps:** Gravity flip zones, rotating laser arrays, falling debris.
- **Difficulty:** 8/10 — Technical platforming mastery.
- **Data Shards:** 3

#### Level 11: "BLACKOUT CITY"
- **Environment:** Upper Nexus — the Spire. Glass-walled corridors overlooking NS7's skyline. Explosions visible outside (Coil's diversionary attack). AXIOM is diverting resources — some systems offline, others overloaded.
- **Objective:** Reach the AXIOM Core access level. Platforming + combat gauntlet.
- **Mechanics introduced:** Environmental changes mid-level (lights go out, systems reboot, layout shifts as AXIOM reallocates power).
- **Enemies:** 6 Elite Guards, 3 Heavy Units, 6 Drones. Maximum non-boss difficulty.
- **Traps:** Overloaded energy conduits, shattering glass floors, EMP pulses.
- **Difficulty:** 9/10 — Penultimate challenge. All mechanics firing.
- **Data Shards:** 2
- **Story beat:** Mira's radio contact. Coil attack in progress.

#### Level 12: "THE AXIOM CORE"
- **Environment:** The Core — a vast, cathedral-like server chamber at the top of Central Nexus. Organic-looking cables, floating holographic data streams, the AXIOM icosahedron rotating at the center. The floor is a platform grid over a bottomless data abyss.
- **Objective:** Defeat the Warden Frame. Upload the data-spike.
- **Mechanics:** Boss fight only. No standard enemies.
- **Boss: WARDEN FRAME** — AXIOM's combat chassis.
  - **Phase 1:** Ground combat. Warden uses sweeping blade arms, charge attacks, and ground pound (shockwave). Telegraphed patterns. 3 cycles to deplete Phase 1 health.
  - **Phase 2:** Warden detaches legs, hovers. Arena changes — platforms shift. Warden fires homing projectiles, deploys mini-drones, and does aerial slam attacks. More aggressive. 4 cycles to deplete.
  - After Phase 2: Cinematic — Kael plugs the data-spike into the Core terminal. AXIOM speaks final words. Fade to epilogue.
- **Difficulty:** 9/10 — Pattern mastery, endurance fight.
- **Data Shards:** 1 (AXIOM's original directive log — placed before the boss arena).

---

## 1.8 Enemy Types

### E1: Nexon Security Guard
- **Visual:** Black tactical armor, cyan visor, shock baton.
- **Behavior:** Patrols set path. Turns at edges. Charges at player when in range. Attacks with 2-hit combo (telegraph: raises baton, 0.4s windup).
- **Health:** Low (2–3 hits).
- **Damage:** Low.
- **Variants:** Default (patrol), Alert (faster, called by alarms).

### E2: Surveillance Drone
- **Visual:** Small hovering unit, single red eye, two small blasters.
- **Behavior:** Flies in set pattern. When player enters range, stops and fires 2-shot burst (projectile speed moderate). Retreats briefly after firing. Cannot be blocked — must dodge or destroy.
- **Health:** Very low (1–2 hits).
- **Damage:** Low-moderate.
- **Movement:** Sine-wave hover; horizontal or vertical patrol routes.

### E3: Heavy Unit (Nexon Juggernaut)
- **Visual:** Bulky powered exoskeleton, full-face red visor, massive hydraulic fists.
- **Behavior:** Slow walk toward player. Attacks with heavy overhead smash (1.0s telegraph — arm raises, glow). Slam creates small shockwave. Cannot be staggered by light attacks. Heavy attack or 3 light attacks staggers briefly.
- **Health:** High (8–10 hits).
- **Damage:** High (2 hits = death on Normal difficulty).
- **Pattern:** Walk → telegraph → slam → recovery (1.2s vulnerable window) → repeat.

### E4: Elite Guard (Act 3 only)
- **Visual:** Sleek white armor, dual shock blades, faster movement animations.
- **Behavior:** Aggressive. Combo attacks (3-hit string). Can block player's attacks (50% chance on light attack). Dodge-rolls away from heavy attacks. Requires parrying or catching during recovery frames.
- **Health:** Moderate (4–5 hits).
- **Damage:** Moderate-high.
- **Pattern:** Approach → engage combo → if blocked: backstep → re-approach. More reactive/dynamic than other enemies.

### E5: Turret (Stationary)
- **Visual:** Wall or ceiling-mounted. Rotating barrel, red targeting laser.
- **Behavior:** Sweeps targeting laser back and forth. Fires burst when laser locks onto player (0.5s lock delay). Destructible (3 hits).
- **Health:** Moderate (3 hits).
- **Notes:** Environmental hazard. Prioritize destruction or avoidance. Cannot be blocked.

### BOSS: Enforcer Sergeant (Level 4 Mini-Boss)
- **Visual:** Larger guard with ballistic shield and shock mace.
- **Behavior:** Advances with shield raised (blocks all frontal attacks). Mace overhead slam. **Must parry the slam** to stagger and expose to attack (2-hit window). 3 stagger cycles total.
- **Health:** High (6 hits during stagger windows).

### BOSS: Warden Frame (Level 12 Final Boss)
- **Visual:** 3-tile-tall combat chassis. Angular, industrial, with four blade-arms and jet thrusters. AXIOM's orange icosahedron visible in chest cavity.
- **Phase 1 Pattern:**
  1. Stride toward player → blade sweep (dodge/jump over, 0.6s telegraph)
  2. Pause → charge attack (run across arena, 1.0s telegraph — glow + sound cue)
  3. Ground pound (jump + slam, shockwave along ground — jump to avoid, 0.8s telegraph)
  4. Recovery window (1.5s — attack chest cavity, vulnerable hitbox)
  5. Repeat with increasing speed each cycle
- **Phase 2 Pattern:**
  1. Hover above arena — random platform layout
  2. Fires 3 homing projectiles (destroyable with attack, or dodgeable)
  3. Deploys 2 mini-drones (Surveillance Drone behavior, limited HP)
  4. Aerial slam to random platform (shockwave, 1.0s telegraph — shadow indicator)
  5. Landing = 2-hit window on chest cavity
  6. Phase grows faster per cycle

---

## 1.9 Achievements (10 Achievements)

| # | Name | Description | Unlock Condition |
|---|------|-------------|------------------|
| 1 | **GHOST IN THE MACHINE** | Complete any level without being detected | Finish a level with stealth bonus (no enemy alerts triggered — applicable in Levels 5+) |
| 2 | **CHROME SYMPHONY** | Defeat 50 enemies | Cumulative kill count reaches 50 |
| 3 | **ZERO DAY** | Finish Level 1 in under 90 seconds | Level 1 completion time < 90s |
| 4 | **ANALOG SOUL** | Collect all Data Shards in a single level | Find every Data Shard in any one level |
| 5 | **PARRY KING** | Successfully parry 10 attacks | Cumulative parry count reaches 10 |
| 6 | **THE UNDERGRID REMEMBERS** | Discover The Coil's origin lore | Find the specific Data Shard about the first Coil uprising (Level 3) |
| 7 | **AXIOM'S BANE** | Defeat the Warden Frame without dying | Complete Level 12 boss on first life (no checkpoint respawn) |
| 8 | **NEURAL LIBERATION** | Complete the game | Finish Level 12 and watch the epilogue |
| 9 | **DEBT CANCELLED** | Achieve S-rank score on any level | Score meets S-rank threshold (top 10% of par time + all shards + no deaths) |
| 10 | **SYSTEM OVERRIDE** | Unlock all other achievements | Meta-achievement: all 9 above unlocked |

---

## 1.10 Showcase Mode: Speedrun Mode

### Design

**Speedrun Mode** is unlocked after completing the game once (or accessible via a cheat code for testing: type "SHADOW" on the main menu).

**How it works:**
- Plays all 12 levels back-to-back with a persistent global timer.
- No cutscenes (skipped automatically).
- Timer displayed prominently: top-center, large, cyan digits.
- Checkpoint respawns add a **+5 second penalty** instead of resetting the timer.
- Deaths add **+10 second penalty**.
- At completion, total time is recorded. Top 10 times stored in localStorage.
- Leaderboard displayed on Speedrun Mode menu.
- **Splits:** Per-level time shown after each level transition (brief 2s overlay).
- All upgrades/abilities available from the start (no gradual unlock gating).
- Enemies and traps identical to Normal mode.

---

# PART 2: TECHNICAL ARCHITECTURE

---

## 2.1 Engine Choice: Custom Lightweight Canvas 2D Engine (Vanilla JavaScript ES6+ Modules)

### Justification

| Factor | Custom Engine | Phaser 3 |
|--------|--------------|----------|
| **Bundle size** | ~0 KB overhead | ~1 MB minified |
| **No CDN** | ✅ trivial | ✅ possible but heavy |
| **Learning curve for THIS project** | Moderate (we define exactly what we need) | Low (but brings complexity we don't need: WebGL fallback, physics plugins, etc.) |
| **Control over rendering** | Full — pixel-perfect, custom camera, custom effects | Abstracted — must work within Phaser's scene/pipeline model |
| **Prince-of-Persia mechanics** | Need precise custom physics (ledge-grab, hang, climb) — easier to build exactly right | Would fight Phaser's Arcade physics for this |
| **Static hosting** | ✅ just files | ✅ just files |
| **Long-term maintenance** | No dependency updates | Phaser version updates |

**Decision: Custom engine using Canvas 2D API with ES6 modules (no bundler needed).**

Rationale: The game's mechanics (ledge-grab, parry-timing, trap-timing) require very precise collision and state-machine control. A custom engine gives us full ownership. The rendering needs are modest (2D sprite tiles with layered backgrounds) — Canvas 2D is more than sufficient and avoids WebGL compatibility issues. No build step means `<script type="module">` directly in index.html.

### Browser Target
- Chromium 90+ (Chrome, Edge, Brave, etc.)
- Firefox 90+
- ES6 modules: native `<script type="module" src="src/main.js">`
- No transpilation, no bundler, no polyfills

---

## 2.2 File Structure

```
/public
├── index.html                      # Entry point, loads main.js as module
├── style.css                       # Minimal styling for canvas container + UI overlays
│
├── src/
│   ├── main.js                     # Bootstrap: init game, start loop
│   ├── constants.js                # All game constants (tile size, gravity, speeds, colors)
│   │
│   ├── core/
│   │   ├── Game.js                 # Top-level game controller (init, state transitions)
│   │   ├── GameLoop.js             # requestAnimationFrame loop, fixed timestep
│   │   ├── InputManager.js         # Keyboard + optional gamepad input handling
│   │   ├── AudioManager.js         # Web Audio API wrapper, sound pool
│   │   ├── AssetLoader.js          # Preloads images, audio, JSON
│   │   ├── SaveManager.js          # localStorage read/write, data validation
│   │   └── EventBus.js             # Pub/sub event system for decoupling
│   │
│   ├── rendering/
│   │   ├── Renderer.js             # Canvas setup, clear, draw orchestration
│   │   ├── Camera.js               # Viewport tracking, screen shake, boundaries
│   │   ├── SpriteSheet.js          # Sprite atlas slicing, frame access
│   │   ├── AnimationController.js  # Frame-based animation state machine
│   │   ├── ParticleSystem.js       # Simple particle emitter (hit sparks, dust, rain)
│   │   ├── Background.js           # Parallax scrolling background layers
│   │   └── ScreenEffects.js        # Scanlines, glitch, fade, flash, screen shake
│   │
│   ├── physics/
│   │   ├── Physics.js              # Gravity, velocity, acceleration calculations
│   │   ├── Collision.js            # AABB + tilemap collision detection/resolution
│   │   └── Hitbox.js               # Combat hitbox/hurtbox system
│   │
│   ├── entities/
│   │   ├── Entity.js               # Base entity class (position, velocity, hitbox, state)
│   │   ├── Player.js               # Player entity — state machine, input handling
│   │   ├── PlayerStates.js         # State definitions (idle, run, jump, climb, attack, hurt, dead)
│   │   ├── Enemy.js                # Base enemy class
│   │   ├── EnemyGuard.js           # Security Guard AI + behavior
│   │   ├── EnemyDrone.js           # Drone AI + behavior
│   │   ├── EnemyHeavy.js           # Heavy Unit AI + behavior
│   │   ├── EnemyElite.js           # Elite Guard AI + behavior
│   │   ├── EnemyTurret.js          # Turret behavior
│   │   ├── BossEnforcer.js         # Level 4 mini-boss
│   │   ├── BossWarden.js           # Level 12 final boss
│   │   ├── Projectile.js           # Projectile entity (enemy bullets, EMP burst)
│   │   └── Collectible.js          # Data Shard, health pickup
│   │
│   ├── level/
│   │   ├── LevelManager.js         # Loads level JSON, manages transitions
│   │   ├── TileMap.js              # Tile rendering + collision map
│   │   ├── TileTypes.js            # Tile type definitions and properties
│   │   ├── Trap.js                 # Trap entity (spikes, lasers, crushers, etc.)
│   │   ├── Trigger.js              # Trigger zone (cutscene trigger, checkpoint, door)
│   │   ├── Checkpoint.js           # Checkpoint save/restore logic
│   │   └── Door.js                 # Door/gate with switch/key requirement
│   │
│   ├── combat/
│   │   ├── CombatSystem.js         # Attack resolution, damage calc, knockback
│   │   ├── AttackData.js           # Attack definitions (damage, range, frames, hitbox)
│   │   └── BlockParrySystem.js     # Block/parry timing, stagger, i-frames
│   │
│   ├── ui/
│   │   ├── UIManager.js            # UI layer orchestrator
│   │   ├── HUD.js                  # In-game HUD (health, stamina, score, shards)
│   │   ├── MainMenu.js             # Title screen, menu options
│   │   ├── PauseMenu.js            # Pause overlay
│   │   ├── SettingsMenu.js         # Volume, difficulty, controls display
│   │   ├── GameOverScreen.js       # Death / game over
│   │   ├── LevelCompleteScreen.js  # Level summary (time, score, shards, rank)
│   │   ├── DialogBox.js            # In-game text dialog (cutscenes, tutorials, comms)
│   │   ├── AchievementPopup.js     # Toast notification for achievements
│   │   └── SpeedrunHUD.js          # Speedrun timer + splits overlay
│   │
│   ├── story/
│   │   ├── CutsceneManager.js      # Cutscene playback controller
│   │   ├── CutsceneData.js         # All cutscene scripts/definitions
│   │   └── TutorialManager.js      # Tutorial prompt triggers and display
│   │
│   ├── systems/
│   │   ├── ScoreSystem.js          # Score calculation (time, kills, shards, bonuses)
│   │   ├── AchievementSystem.js    # Achievement tracking, unlock logic, persistence
│   │   ├── DifficultyManager.js    # Difficulty scaling (Easy/Normal/Hard multipliers)
│   │   └── SpeedrunManager.js      # Speedrun mode logic, splits, penalties
│   │
│   └── utils/
│       ├── math.js                 # Clamp, lerp, random range, distance, etc.
│       ├── timer.js                # Timer/cooldown utility class
│       └── objectPool.js           # Object pooling for projectiles/particles
│
├── assets/
│   ├── sprites/
│   │   ├── player.png              # Player sprite sheet (all animations)
│   │   ├── enemies.png             # Enemy sprite sheet (all enemy types)
│   │   ├── bosses.png              # Boss sprite sheets
│   │   ├── tiles.png               # Tileset (platforms, walls, decorative)
│   │   ├── traps.png               # Trap animations (spikes, lasers, crushers)
│   │   ├── collectibles.png        # Data Shards, health pickups
│   │   ├── projectiles.png         # Bullets, EMP burst
│   │   ├── particles.png           # Spark, dust, rain drop, blood
│   │   ├── ui.png                  # UI elements sprite sheet
│   │   └── cutscenes/              # Cutscene panels (PNG images)
│   │       ├── intro_01.png
│   │       ├── intro_02.png
│   │       ├── ... (etc.)
│   │       └── epilogue_03.png
│   │
│   ├── audio/
│   │   ├── music/
│   │   │   ├── menu_theme.mp3
│   │   │   ├── act1_ambient.mp3
│   │   │   ├── act2_tension.mp3
│   │   │   ├── act3_climax.mp3
│   │   │   ├── boss_battle.mp3
│   │   │   └── epilogue.mp3
│   │   │
│   │   └── sfx/
│   │       ├── jump.mp3
│   │       ├── land.mp3
│   │       ├── attack_light.mp3
│   │       ├── attack_heavy.mp3
│   │       ├── parry_success.mp3
│   │       ├── hit_enemy.mp3
│   │       ├── hit_player.mp3
│   │       ├── death.mp3
│   │       ├── checkpoint.mp3
│   │       ├── collect_shard.mp3
│   │       ├── door_open.mp3
│   │       ├── laser_hum.mp3
│   │       ├── trap_spike.mp3
│   │       ├── menu_select.mp3
│   │       ├── menu_confirm.mp3
│   │       ├── achievement.mp3
│   │       ├── boss_roar.mp3
│   │       └── explosion.mp3
│   │
│   └── fonts/
│       └── terminal.png            # Bitmap font for terminal-style text (or use system monospace with Canvas fillText)
│
└── data/
    ├── levels/
    │   ├── level_01.json
    │   ├── level_02.json
    │   ├── ... (etc.)
    │   └── level_12.json
    │
    ├── enemies.json                # Enemy type definitions (stats, behavior params)
    ├── attacks.json                # Attack data definitions
    ├── achievements.json           # Achievement definitions
    ├── cutscenes.json              # Cutscene sequence data
    ├── tutorials.json              # Tutorial prompt data
    └── settings_defaults.json      # Default settings
```

---

## 2.3 Module Architecture — Detailed

### Core Systems

#### GameLoop.js
- Fixed timestep: 60 updates/sec (dt = 1/60 = 16.67ms)
- Uses `requestAnimationFrame` with accumulator pattern
- `update(dt)` → `render(interpolation)`
- FPS counter for debug mode
- Pause support (stop accumulator)

#### InputManager.js
- Keyboard event listeners (`keydown`, `keyup`)
- Key state map: `isDown(key)`, `wasPressed(key)` (single-frame), `wasReleased(key)`
- Rebindable key map stored in settings
- Default bindings:
  - Arrow keys / WASD: movement
  - Z / J: light attack
  - X / K: heavy attack
  - C / L: block/parry
  - Space: jump
  - E: interact
  - Escape: pause
- Clears `wasPressed` buffer each frame after consumption

#### AudioManager.js
- Web Audio API `AudioContext`
- Sound pool (pre-decoded buffers)
- Categories: Music (1 channel, crossfade), SFX (multiple concurrent)
- Volume control per category (0.0–1.0, persisted in settings)
- Mute toggle
- Handles browser autoplay policy (resume context on first user interaction)

#### AssetLoader.js
- Pre-loads all assets before game starts (loading screen with progress bar)
- Asset manifest: list of {type, key, path}
- Types: image (Image object), audio (AudioBuffer), json (parsed object)
- Returns Promise.all — game starts only when all assets resolved
- Error handling: retry once, then show error message

#### SaveManager.js
- `localStorage` key: `neonrift_save`
- Data structure:
  ```
  {
    version: "1.0",
    currentLevel: number,
    bestScores: { [levelId]: { time, score, rank, shards } },
    achievements: string[],  // unlocked achievement IDs
    settings: { musicVolume, sfxVolume, difficulty, keyBindings },
    speedrunBest: number | null,  // best speedrun time in ms
    totalPlayTime: number,
    totalDeaths: number,
    totalKills: number,
    dataShards: string[]  // collected shard IDs (for lore library)
  }
  ```
- Auto-save on: level complete, achievement unlock, settings change
- Manual save: checkpoint reached (saves current level + checkpoint ID)
- Validation: check version field, reject corrupted data gracefully (reset to defaults)

#### EventBus.js
- Simple pub/sub: `on(event, callback)`, `off(event, callback)`, `emit(event, data)`
- Used for decoupling: e.g., `enemy.killed` event triggers score update + achievement check + particle effect without direct references

### Rendering

#### Renderer.js
- Creates `<canvas>` element, appends to container div
- Game resolution: 480×270 (16:9, pixel-art friendly) rendered to canvas, then CSS-scaled to fill viewport (preserving aspect ratio via `image-rendering: pixelated` + `object-fit: contain`)
- Layer draw order:
  1. Background (parallax layers)
  2. Tile map (back layer — decorative)
  3. Entities (sorted by y for minimal layering needs, or just: traps → collectibles → enemies → player → projectiles)
  4. Tile map (front layer — foreground overlay)
  5. Particles
  6. HUD / UI (separate layer or drawn last)
- `ctx.imageSmoothingEnabled = false` for crisp pixel art

#### Camera.js
- Follows player with smooth lerp (0.1 factor)
- Dead zone: camera doesn't move if player is within center 1/3 of screen
- Clamped to level bounds (no showing black space)
- Screen shake: offset camera by random amount (decaying intensity over time)
- Flash: white overlay with fading alpha (on hit, on parry)

#### SpriteSheet.js
- Takes sprite atlas image + frame config (frame width, frame height, columns)
- `getFrame(index)` → returns {sx, sy, sw, sh} for `drawImage` source rect
- Named animation definitions: `{name: "idle", frames: [0,1,2,3], fps: 8, loop: true}`

#### AnimationController.js
- Attached to each entity
- Current animation name, current frame index, frame timer
- `play(name)` — switches animation (resets if different)
- `update(dt)` — advances frame timer, wraps or stops at end
- `onComplete` callback for non-looping animations (attack animations → return to idle)

#### ParticleSystem.js
- Object-pooled particles (max ~200 active)
- Each particle: position, velocity, life, color, size, alpha (all simple values)
- Emitter configs: burst (one-shot) or continuous
- Pre-configured emitters: hit_spark (cyan), dust (gray), rain (blue, background layer), death_dissolve (red/orange), dash_trail (cyan streaks)
- Rendered as colored rectangles or small sprites (1-4px squares)

#### Background.js
- 3-4 parallax layers per level
- Each layer: image, scroll factor (0.0 = static, 1.0 = moves with camera)
- Tiled horizontally to fill screen
- Layers: distant city skyline (0.1) → mid buildings (0.3) → near structures (0.6) → rain overlay (1.0, semi-transparent)

### Physics & Collision

#### Physics.js
- Gravity: constant downward acceleration (e.g., 0.6 px/frame²)
- Max fall speed: capped (e.g., 12 px/frame)
- Horizontal movement: acceleration-based with friction (ground friction higher than air friction for snappy-but-smooth feel)
- Jump: instantaneous upward velocity (e.g., -10 px/frame), variable height (release jump key early = gravity doubles → short hop)
- Wall slide: reduced gravity when pressing into wall while falling
- Ledge grab: detected when top of player is within N pixels of a ledge edge while falling

#### Collision.js — Tile-Based + AABB Hybrid
- **Tile collision:** Each tile has a collision flag (solid, one-way platform, ladder, hazard). Player/enemy movement is resolved against the tile grid.
  - Resolution order: X first, then Y (prevents corner sticking)
  - One-way platforms: only solid when entity is falling and feet are above platform top
  - Ladder tiles: disable gravity, enable climb state
- **AABB collision:** For entity-vs-entity (enemy hitboxes, collectible pickup, trigger zones)
  - Simple rectangle overlap test
  - Separate from tile collision — runs after movement resolved

#### Hitbox.js
- Each entity has a **hurtbox** (can be hit) and optionally an **active hitbox** (is attacking)
- Hitboxes are defined relative to entity position and facing direction
- Active duration: hitbox only exists during specific attack animation frames (e.g., frames 3-5 of light_attack)
- Collision: check all active hitboxes against all opposing hurtboxes each frame
- Flags: `hasHit` — a hitbox can only connect once per activation (prevents multi-hit on single swing)

### Combat System

#### CombatSystem.js
- Resolves hitbox collisions into damage events
- Damage formula: `baseDamage * difficultyMultiplier`
- On hit: apply damage, knockback vector, hitstun (delay before victim can act), screen shake, hit particle, SFX
- On kill: score event, particle burst, enemy death animation
- I-frames: after being hit, entity is invulnerable for N frames (player: 30 frames / 0.5s)
- Stamina: player has stamina bar (hidden, represented by blade glow dimming); heavy attacks cost stamina, parry costs stamina. Regenerates over time. If zero: cannot heavy-attack or parry (can still light-attack and dodge).

#### BlockParrySystem.js
- **Block:** Hold block key. Reduces damage by 75%. Costs stamina while held. Knockback halved.
- **Parry:** Press block key with precise timing (first 8 frames / ~133ms window). Negates all damage. Staggers attacker for 1.0s (vulnerability window). Restores some stamina. Cyan flash + distinct SFX. Rewarding mechanic.
- **Enemies that can block:** Elite Guards only. They raise guard and block light attacks randomly. Heavy attack or parry-then-counter breaks through.

#### AttackData.js
- Light attack: 10 damage, 4-frame startup, 6-frame active, 8-frame recovery. Low stamina cost.
- Heavy attack: 25 damage, 12-frame startup, 8-frame active, 16-frame recovery. High stamina cost. Breaks guard.
- EMP burst (ranged gadget): 15 damage, limited ammo (3 per level, replenished at checkpoints). Stuns drones instantly. Fires projectile.

### State Management

#### Game States (Game.js)
```
LOADING → MAIN_MENU → PLAYING → PAUSED (overlay) → PLAYING
                    → CUTSCENE → PLAYING
                    → GAME_OVER → MAIN_MENU | retry level
                    → LEVEL_COMPLETE → next level | MAIN_MENU
                    → CREDITS → MAIN_MENU
```

#### Player States (PlayerStates.js)
```
IDLE ↔ RUN
  ↓       ↓
JUMP → FALL → LAND → IDLE
  ↓
WALL_SLIDE → WALL_JUMP → FALL
  ↓
LEDGE_GRAB → CLIMB_UP → IDLE
           → DROP → FALL
  ↓
ATTACK_LIGHT → IDLE (on complete)
ATTACK_HEAVY → IDLE (on complete)
BLOCK → IDLE (on release)
HURT → IDLE (after hitstun)
DEAD → (triggers game over)
CLIMB_LADDER ↔ IDLE (at top/bottom)
```

Each state defines:
- `enter()` — set animation, reset timers
- `update(dt, input)` — handle input/transitions specific to this state
- `exit()` — cleanup

Transitions validated: e.g., can only attack from IDLE/RUN, can only wall-slide while FALL+touching wall.

#### Enemy States
Generic enemy state machine:
```
IDLE → PATROL → ALERT (player detected) → CHASE → ATTACK → RECOVER → CHASE
                                                                    → PATROL (player lost)
HURT → IDLE (after hitstun)
DEAD → (remove entity)
```

Boss states are more complex — phase-specific patterns defined per boss.

---

## 2.4 Level Data Format (JSON)

```jsonc
{
  "id": "level_01",
  "name": "BLACKOUT",
  "act": 1,
  "music": "act1_ambient",
  "background": {
    "layers": [
      { "image": "bg_city_far", "scrollFactor": 0.1 },
      { "image": "bg_city_mid", "scrollFactor": 0.3 },
      { "image": "bg_interior_near", "scrollFactor": 0.6 }
    ]
  },
  "tileSet": "tiles_interior",
  "tileSize": 32,
  "width": 120,          // tiles
  "height": 17,          // tiles (17 * 32 = 544, slightly taller than viewport for vertical play)
  "tiles": [             // 2D array [row][col] of tile IDs
    [0, 0, 0, 1, 1, 1, ...],
    ...
  ],
  "collisionMap": [      // 2D array matching tiles: 0=empty, 1=solid, 2=one-way, 3=ladder, 4=hazard
    [0, 0, 0, 1, 1, 1, ...],
    ...
  ],
  "decorations": [       // Non-collidable visual tiles (back layer)
    { "tile": 45, "x": 5, "y": 3 },
    ...
  ],
  "foreground": [        // Front-layer tiles (rendered over entities)
    { "tile": 50, "x": 10, "y": 8 },
    ...
  ],
  "playerSpawn": { "x": 2, "y": 14 },
  "entities": [
    {
      "type": "guard",
      "x": 30, "y": 14,
      "patrolRange": [25, 35],
      "facingRight": false
    },
    {
      "type": "drone",
      "x": 50, "y": 6,
      "patrolPath": [[50, 6], [60, 6]],
      "patrolSpeed": 1.5
    },
    {
      "type": "data_shard",
      "x": 22, "y": 10,
      "shardId": "kael_record_01",
      "loreTitle": "Service Record: Voss, K.",
      "loreText": "Tier-3 Enforcer. Sector 7-G. Commendations: 14. Infractions: 0. Status: ACTIVE [REVOKED]"
    },
    {
      "type": "health_pickup",
      "x": 45, "y": 12
    }
  ],
  "traps": [
    {
      "type": "laser_horizontal",
      "x": 40, "y": 10,
      "width": 3,
      "onTime": 90,       // frames on
      "offTime": 60,       // frames off
      "startOffset": 0     // phase offset in frames
    },
    {
      "type": "spikes",
      "x": 55, "y": 16,
      "width": 2
    },
    {
      "type": "crusher",
      "x": 70, "y": 5,
      "height": 4,
      "downSpeed": 8,
      "upSpeed": 2,
      "pauseTop": 120,
      "pauseBottom": 30
    }
  ],
  "triggers": [
    {
      "type": "checkpoint",
      "x": 35, "y": 12,
      "width": 2, "height": 3,
      "checkpointId": "cp_01"
    },
    {
      "type": "cutscene",
      "x": 100, "y": 14,
      "width": 1, "height": 3,
      "cutsceneId": "level01_exit",
      "oneShot": true
    },
    {
      "type": "door",
      "x": 115, "y": 12,
      "width": 1, "height": 3,
      "requiresKey": false,
      "requiresSwitch": "sw_01"
    },
    {
      "type": "tutorial",
      "x": 5, "y": 14,
      "width": 3, "height": 3,
      "message": "ARROW KEYS to move. SPACE to jump.",
      "oneShot": true
    },
    {
      "type": "level_exit",
      "x": 118, "y": 13,
      "width": 2, "height": 3
    }
  ],
  "switches": [
    {
      "id": "sw_01",
      "x": 90, "y": 14,
      "targets": ["door_01"]
    }
  ],
  "par": {
    "time": 180,           // par time in seconds for scoring
    "deaths": 0            // par deaths for S-rank
  }
}
```

---

## 2.5 Rendering Strategy Detail

### Sprite System
- All sprites are packed into sprite atlas PNGs (one per category: player, enemies, tiles, etc.)
- Each atlas has a corresponding frame map defined in code (or a simple JSON config)
- Sprites drawn with `ctx.drawImage(atlas, sx, sy, sw, sh, dx, dy, dw, dh)`
- Direction flip: use `ctx.scale(-1, 1)` + translate for facing-left versions

### Animation System
- Frame-based (not time-interpolated): each animation defines an array of frame indices + FPS
- AnimationController per entity tracks current animation, frame index, elapsed time
- Supports:
  - Looping (idle, run)
  - One-shot (attack, death) with onComplete callback
  - Priority (attack animation cannot be interrupted by movement until complete, except by HURT)

### Camera System
- Viewport: 480×270 pixels (15×8.4 tiles visible)
- Camera tracks player position with lerp smoothing
- Dead zone: player can move within center 30% of screen without camera movement (avoids jitter)
- Hard clamp: camera X in [0, levelWidth - viewportWidth], Y in [0, levelHeight - viewportHeight]
- Screen shake: additive offset to camera position, random angle, decaying magnitude

### Particle Effects
- Implemented as simple colored rectangles (2×2 or 4×4 pixels)
- Each particle: x, y, vx, vy, life, maxLife, color, size
- Update: apply velocity, reduce life. Render: draw rect with alpha = life/maxLife
- Pooled: pre-allocate 200 particle objects, recycle when life ≤ 0
- No rotation or complex shapes — keeps it fast and pixel-art-consistent
- Rain effect: continuous emitter along top of screen, particles fall with slight x drift

---

# PART 3: IMPLEMENTATION PLAN

---

## Phase 1: Vertical Slice
**Goal:** Playable prototype — one level, player movement, one enemy type, basic UI loop.
**Duration estimate:** Core milestone

### Tasks
1. **P1.1** — Create `/public/index.html` with canvas container and `<script type="module" src="src/main.js">`
2. **P1.2** — Create `style.css` — fullscreen canvas, black background, pixelated rendering
3. **P1.3** — Implement `GameLoop.js` — fixed-timestep requestAnimationFrame loop
4. **P1.4** — Implement `Renderer.js` — canvas setup (480×270), clear, basic draw methods
5. **P1.5** — Implement `Camera.js` — follow player, clamp to level bounds
6. **P1.6** — Implement `InputManager.js` — keyboard state tracking
7. **P1.7** — Implement `constants.js` — tile size (32), gravity, player speeds, colors
8. **P1.8** — Implement `Physics.js` — gravity, velocity, acceleration
9. **P1.9** — Implement `Collision.js` — tile-based collision detection + resolution
10. **P1.10** — Implement `TileMap.js` — load tile layer, render tiles, expose collision map
11. **P1.11** — Implement `Player.js` + `PlayerStates.js` — full movement state machine:
    - IDLE, RUN, JUMP, FALL, LAND, WALL_SLIDE, LEDGE_GRAB, CLIMB_UP, CLIMB_LADDER
    - Placeholder sprites (colored rectangles until art is created)
12. **P1.12** — Create `level_01.json` — design Level 1 ("BLACKOUT") tile data
13. **P1.13** — Implement `LevelManager.js` — load level JSON, instantiate entities
14. **P1.14** — Implement `Entity.js` — base class
15. **P1.15** — Implement `EnemyGuard.js` — patrol + chase + basic attack AI
16. **P1.16** — Implement `Trap.js` — at least one trap type (laser or spikes)
17. **P1.17** — Implement `Trigger.js` + `Checkpoint.js` — checkpoint save point
18. **P1.18** — Implement placeholder HUD — health bar, level name
19. **P1.19** — Implement basic `MainMenu.js` — "Press Enter to Start"
20. **P1.20** — Implement `GameOverScreen.js` — "You Died — Press Enter to Retry"
21. **P1.21** — Implement `Game.js` — state transitions (MENU → PLAYING → GAME_OVER → MENU)

### Acceptance Criteria
- Player can run, jump, grab ledges, and climb in Level 1
- Guard enemy patrols and can kill the player (or be killed with placeholder attack)
- At least one trap (laser or spikes) functions with timing
- Checkpoint works (respawn at checkpoint on death)
- Game over screen shows on death, restart works
- Main menu → game → game over → retry loop is functional
- All using placeholder colored-rectangle graphics

---

## Phase 2: Combat System
**Goal:** Full combat mechanics — attacks, block/parry, hitboxes, enemy interactions.

### Tasks
1. **P2.1** — Implement `Hitbox.js` — hurtbox/hitbox system with active frames
2. **P2.2** — Implement `CombatSystem.js` — damage resolution, knockback, i-frames
3. **P2.3** — Implement `AttackData.js` — light attack, heavy attack, EMP burst definitions
4. **P2.4** — Implement `BlockParrySystem.js` — block (hold), parry (timing), stagger
5. **P2.5** — Add attack states to `PlayerStates.js` (ATTACK_LIGHT, ATTACK_HEAVY, BLOCK, HURT, DEAD)
6. **P2.6** — Implement `Projectile.js` — EMP burst (player), enemy drone shots
7. **P2.7** — Implement `EnemyDrone.js` — flying patrol + ranged attack
8. **P2.8** — Implement `EnemyHeavy.js` — slow approach, heavy slam, shockwave
9. **P2.9** — Implement stamina system (integrated into combat)
10. **P2.10** — Screen shake + hit feedback (flash, particles) on combat events

### Acceptance Criteria
- Player can light-attack, heavy-attack, and block/parry
- Parry window feels precise and rewarding (visual + audio feedback)
- All three basic enemy types (Guard, Drone, Heavy) functional with distinct behaviors
- Player can die from enemies; enemies can be killed
- Knockback and i-frames working correctly
- Stamina drains and regenerates

---

## Phase 3: Full Campaign (All 12 Levels)
**Goal:** All levels designed, loaded, and playable in sequence.

### Tasks
1. **P3.1** — Design and create JSON data for all 12 levels (level_01 through level_12)
2. **P3.2** — Implement `EnemyElite.js` — Act 3 elite guard behavior
3. **P3.3** — Implement `EnemyTurret.js` — stationary turret
4. **P3.4** — Implement `BossEnforcer.js` — Level 4 mini-boss (shield + parry mechanic)
5. **P3.5** — Implement `BossWarden.js` — Level 12 final boss (2-phase fight)
6. **P3.6** — Implement all trap types: spikes, laser (horizontal/vertical), crusher, steam vent, electric floor, EMP zone, collapsing platform, flame jet, conveyor belt, gravity zone, gas chamber
7. **P3.7** — Implement `Door.js` — keyed/switched doors
8. **P3.8** — Implement `Collectible.js` — Data Shards, health pickups
9. **P3.9** — Implement `LevelCompleteScreen.js` — per-level summary with time/score/shards
10. **P3.10** — Level transition system — complete level → summary → load next level
11. **P3.11** — Difficulty scaling across levels (enemy stats, trap speed, etc.)
12. **P3.12** — Implement `Background.js` — parallax backgrounds for each act's visual theme

### Acceptance Criteria
- All 12 levels are playable in sequence from Level 1 to Level 12
- Level transitions work smoothly
- Both bosses (Level 4 and Level 12) have complete, fair, pattern-based fights
- All trap types function correctly
- Difficulty curve feels intentional — Level 1 easy, Level 12 challenging
- Data Shards collectible, health pickups functional

---

## Phase 4: Cutscenes and Story Integration
**Goal:** Full story experience — intro, mid-game beats, ending.

### Tasks
1. **P4.1** — Implement `CutsceneManager.js` — sequential panel display, typed dialogue, auto-advance or click-advance
2. **P4.2** — Create `CutsceneData.js` / `cutscenes.json` — all cutscene scripts:
   - Intro (before Level 1)
   - End of Level 4 (AXIOM broadcast)
   - Mid-Level 7 (Dek introduction)
   - End of Level 9 (Dek betrayal)
   - End of Level 11 (Mira radio contact)
   - Post Level 12 boss (AXIOM final words)
   - Epilogue (ending sequence)
3. **P4.3** — Create cutscene panel artwork (pixel-art still images):
   - Minimum 2–3 panels per cutscene (20–25 panels total)
   - Can be generated procedurally as styled text panels if art budget is limited
4. **P4.4** — Implement `TutorialManager.js` — contextual prompts in Level 1 and Level 4 (combat tutorial)
5. **P4.5** — Implement `DialogBox.js` — in-game radio comms (Mira, Dek, AXIOM) appearing during gameplay without pausing (bottom of screen, auto-dismiss)
6. **P4.6** — Add lore library to main menu — view collected Data Shards

### Acceptance Criteria
- Intro cutscene plays before Level 1 (skippable)
- All mid-game cutscenes trigger at correct level points
- Epilogue plays after final boss
- Tutorial prompts appear in Levels 1 and 4
- Radio comms display during gameplay where scripted
- Data Shard lore is readable from a menu

---

## Phase 5: UI, Scoring, Achievements, Persistence
**Goal:** Complete UI, save system, scoring, achievements, speedrun mode.

### Tasks
1. **P5.1** — Implement full `MainMenu.js` — New Game, Continue, Speedrun Mode, Settings, Achievements, Lore Library, Credits
2. **P5.2** — Implement `SettingsMenu.js` — Music volume, SFX volume, Difficulty (Easy/Normal/Hard), Controls display
3. **P5.3** — Implement `PauseMenu.js` — Resume, Settings, Quit to Menu
4. **P5.4** — Implement `ScoreSystem.js` — per-level scoring:
   - Time bonus (par time - actual time, scaled)
   - Combat bonus (kills × multiplier, parry bonus)
   - Shard bonus (per shard collected)
   - No-death bonus
   - Rank: S / A / B / C based on total score
5. **P5.5** — Implement `SaveManager.js` — localStorage persistence of all game state
6. **P5.6** — Implement `AchievementSystem.js` — track conditions, unlock, persist, display
7. **P5.7** — Implement `AchievementPopup.js` — toast notification on unlock
8. **P5.8** — Implement `SpeedrunManager.js` + `SpeedrunHUD.js` — global timer, splits, penalty system, best-time leaderboard
9. **P5.9** — Implement `DifficultyManager.js`:
   - Easy: player 2× health, enemies 0.5× damage, generous parry window (12 frames)
   - Normal: standard values
   - Hard: player 0.75× health, enemies 1.5× damage, tight parry window (6 frames)
10. **P5.10** — Credits screen implementation

### Acceptance Criteria
- Full menu navigation: Main Menu → all sub-menus → back
- Settings are persisted and applied (volume affects audio, difficulty affects gameplay)
- Scores calculated and displayed on Level Complete screen with rank
- Best scores persisted per level
- All 10 achievements trackable and unlockable
- Achievement popup appears on unlock
- Speedrun mode playable end-to-end with timer and splits
- Game progress saved/loaded correctly across browser sessions
- Continue option loads last checkpoint

---

## Phase 6: Asset Creation & Polish
**Goal:** Replace placeholders with final art and audio. Visual and gameplay polish.

### Tasks
1. **P6.1** — Create player sprite sheet: all animation states (idle: 4f, run: 6f, jump: 2f, fall: 2f, wall_slide: 2f, ledge_grab: 2f, climb: 4f, attack_light: 5f, attack_heavy: 7f, block: 2f, hurt: 2f, death: 6f) — ~44 frames, 32×48 each
2. **P6.2** — Create enemy sprite sheets: Guard (idle 2f, walk 4f, attack 4f, hurt 2f, death 4f), Drone (fly 4f, fire 2f, death 3f), Heavy (walk 4f, attack 6f, stagger 2f, death 4f), Elite (idle 2f, walk 4f, combo 6f, block 2f, dodge 3f, death 4f), Turret (idle 2f, fire 3f, destroy 3f)
3. **P6.3** — Create boss sprite sheets: Enforcer Sergeant, Warden Frame (both phases)
4. **P6.4** — Create tile sets: interior (Level 1), rooftop (Level 2), undergrid (Levels 3-4), midwire (Levels 5,7,8), data center (Level 6), nexus (Levels 9-12)
5. **P6.5** — Create trap sprites: spikes, laser beam, crusher, steam, electric, flame, etc.
6. **P6.6** — Create parallax background layers for each act theme (3-4 layers each, 3 themes = ~12 images)
7. **P6.7** — Create cutscene panels (or styled text-panel approach)
8. **P6.8** — Create/source audio:
   - Music: 6 tracks (menu, act1, act2, act3, boss, epilogue) — can use procedural/generated or CC0 synthwave
   - SFX: ~18 sound effects — can be generated with sfxr/jsfxr tool
9. **P6.9** — Implement `SpriteSheet.js` integration — replace all placeholder rectangle renders with sprite draws
10. **P6.10** — Implement `AnimationController.js` — wire animations to all entities
11. **P6.11** — Implement `ParticleSystem.js` — hit sparks, dust, rain, death effects
12. **P6.12** — Implement `ScreenEffects.js` — scanline overlay, glitch transitions, damage flash, fade in/out
13. **P6.13** — Implement `Background.js` — parallax layers for all levels
14. **P6.14** — Polish movement feel: adjust acceleration curves, jump arc, ledge-grab tolerance, coyote time (5-frame grace period for jump after leaving edge)
15. **P6.15** — Polish combat feel: hitstop (2-frame pause on hit for impact), camera shake tuning, particle tuning
16. **P6.16** — Polish UI: terminal styling, scanline effects on menus, blinking cursor
17. **P6.17** — Add rain overlay effect (particle-based, continuous)

### Acceptance Criteria
- All placeholder graphics replaced with pixel art sprites
- All animations play correctly for all entities and states
- Audio plays (music loops per level, SFX on all events)
- Particle effects on: hits, deaths, jumps, landings, rain, environmental sparks
- Screen effects: transitions between levels/menus, damage flash
- Movement feels responsive and precise (coyote time, jump buffering)
- Combat feels impactful (hitstop, shake, particles, SFX)
- UI has consistent terminal/cyberpunk aesthetic

---

## Phase 7: Testing & Bug Fixing
**Goal:** Ensure the game is stable, completable, and performant.

### Tasks
1. **P7.1** — Playtest all 12 levels start to finish on Chrome
2. **P7.2** — Playtest all 12 levels start to finish on Firefox
3. **P7.3** — Verify all achievements can be unlocked
4. **P7.4** — Verify speedrun mode works end-to-end
5. **P7.5** — Verify save/load: close browser, reopen, Continue works
6. **P7.6** — Test edge cases: rapid input, dying on same frame as level exit, pausing during cutscene, resizing window
7. **P7.7** — Performance profiling: ensure 60fps on mid-range hardware. Profile with Chrome DevTools — identify and fix any frame drops
8. **P7.8** — localStorage: test behavior when storage is full, when storage is disabled (private browsing — graceful fallback)
9. **P7.9** — Fix all identified bugs
10. **P7.10** — Final difficulty tuning pass

### Acceptance Criteria
- Game completable start-to-finish without crashes on Chrome and Firefox
- 60 FPS sustained on mid-range hardware (no frame drops except during intentional effects)
- No softlocks (player stuck in geometry, unreachable exits, etc.)
- All features functional: saves, achievements, scores, speedrun, settings

---

## Phase 8: GitHub Pages Workflow & Documentation
**Goal:** Automated deployment and professional documentation.

### Tasks
1. **P8.1** — Create `.github/workflows/deploy-pages.yml` (see Part 4)
2. **P8.2** — Test deployment: push to main, verify game loads on GitHub Pages URL
3. **P8.3** — Write full `README.md`:
   - Game title, description, screenshot placeholders
   - Story summary (spoiler-free)
   - Features list
   - Controls reference
   - How to run locally (`npx serve public` or just open index.html)
   - Architecture overview
   - How to add/edit levels (level JSON format)
   - Deployment info
   - License
4. **P8.4** — Update `CHANGELOG.md` with all phases and features
5. **P8.5** — Verify `LICENSE` file is present and correct

### Acceptance Criteria
- Push to `main` triggers automatic deployment to GitHub Pages
- Game is playable at the GitHub Pages URL
- README is comprehensive and professional
- CHANGELOG documents all changes
- Repository looks like a polished public project

---

# PART 4: GITHUB PAGES DEPLOYMENT

---

## Workflow File: `.github/workflows/deploy-pages.yml`

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Sanity check - index.html exists
        run: |
          if [ ! -f public/index.html ]; then
            echo "ERROR: public/index.html not found!"
            exit 1
          fi

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: 'public'

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### Notes
- The workflow deploys the `/public` directory as a static site
- No build step needed (vanilla JS, no bundler)
- Sanity check ensures `/public/index.html` exists before attempting deployment
- Concurrency setting prevents parallel deployments from conflicting
- `workflow_dispatch` allows manual re-deployment from the Actions tab

### Repository Settings Required
- Enable GitHub Pages in repo Settings → Pages → Source: GitHub Actions
- No custom domain needed (uses default `<username>.github.io/<repo-name>`)

---

# PART 5: RISKS & EDGE CASES

---

## 5.1 Browser Compatibility

| Risk | Mitigation |
|------|------------|
| ES6 modules not supported in older browsers | Target Chromium 90+ and Firefox 90+. Both have full ES module support since 2021. Document minimum browser requirements in README. |
| Web Audio API autoplay policy | AudioManager must call `audioContext.resume()` on first user click/keypress. Gate audio initialization behind a user interaction event. |
| `image-rendering: pixelated` inconsistency | Use both `image-rendering: pixelated` (Chrome) and `image-rendering: crisp-edges` (Firefox) in CSS. |
| Canvas `drawImage` performance varies | Avoid per-pixel manipulation. Use pre-rendered sprite sheets. Minimize canvas state changes (save/restore). |
| Keyboard event handling | Use `event.code` instead of `event.key` for consistent layout-independent key detection. |

## 5.2 Performance Considerations

| Risk | Mitigation |
|------|------------|
| 12 levels of tile data = large JSON files | Each level ~50-100KB JSON. Pre-load only current level. Total game data < 2MB. Not a concern. |
| Sprite sheets too large | Keep each atlas under 2048×2048 (safe max texture size). Use multiple smaller sheets. |
| Particle system overhead | Object pool capped at 200 particles. Simple rectangle rendering — no complex particle shapes. |
| Many entities on screen | Cap active entities ~30 per level. Cull off-screen entities (don't update/render if >2 screens away). |
| requestAnimationFrame throttling in background tabs | Pause game when tab loses focus (`document.visibilitychange` event). Prevents physics from accumulating massive dt. |
| Memory leaks from event listeners | Use `EventBus` with proper `off()` calls when entities are destroyed. Clean up level-specific listeners on level unload. |
| Long load times | Show loading bar. Total assets likely < 5MB (pixel art + compressed audio). Acceptable for initial load. Consider lazy-loading later levels' backgrounds if needed. |

## 5.3 localStorage Limits

| Risk | Mitigation |
|------|------------|
| localStorage quota (typically 5-10MB) | Save data is tiny (<10KB). No risk of exceeding quota. |
| localStorage unavailable (private browsing in some browsers) | Wrap all localStorage calls in try-catch. If unavailable: game is fully playable, just no persistence. Show non-intrusive warning: "Save unavailable in private browsing." |
| Corrupted save data | Validate save data structure on load. Check `version` field. If invalid: reset to defaults, log warning. Never crash on bad data. |
| Multiple tabs | Not a concern for single-player. Last-write wins is acceptable. |

## 5.4 Mobile / Touch (Optional, Not Primary Target)

| Consideration | Plan |
|---------------|------|
| Touch controls | **Not in scope for initial release.** The game is designed for keyboard input. Prince-of-Persia precision platforming does not translate well to virtual touch controls. |
| Responsive canvas | The canvas scaling (CSS `object-fit: contain`) works on mobile screens. The game will display correctly but won't be playable without a keyboard. |
| Future possibility | If touch support is added later: virtual D-pad + action buttons overlay. Would require a `TouchInputManager.js` module and on-screen button UI. Low priority. |
| Gamepad support | Could be added to `InputManager.js` via the Gamepad API. Medium priority for future — works well for platformers. Not in initial scope. |

## 5.5 General Edge Cases

| Edge Case | Handling |
|-----------|----------|
| Player gets stuck in geometry | Tile collision resolution order (X then Y) prevents most cases. Safety check: if player overlaps a solid tile for >5 frames, nudge upward. |
| Dying at the exact frame of level completion | Level exit trigger takes priority — complete level before processing death. |
| Boss fight softlock | Warden Frame: ensure all attack patterns have finite recovery windows. No state where boss is permanently invulnerable. Timeout: if boss hasn't attacked in 5s, force re-enter attack cycle. |
| Very fast input (key mashing) | Input buffer of 5 frames for attack inputs. State machine prevents invalid transitions (e.g., can't attack while already attacking until recovery frames complete). |
| Window resize during gameplay | Canvas maintains aspect ratio via CSS. Recalculate canvas display size on `resize` event. Internal resolution (480×270) never changes. |
| Cutscene triggered during combat | Cutscene triggers set `gameplay = false`, stopping all entity updates. Enemies freeze. Safe to resume. |
| Audio doesn't load | All audio calls are wrapped in try-catch. Game is fully playable without audio. Show "Audio unavailable" only if no sounds were loaded at all. |

## 5.6 Scope / Complexity Risks

| Risk | Mitigation |
|------|------------|
| 12 levels is a lot of content to design | Use modular tile system — each tile set supports ~30 tiles, levels are assembled from reusable components. Use procedural embellishments (random decoration tiles). |
| Boss fights are complex | Implement bosses as state machines with well-defined phases. Test each phase independently. Start with Enforcer Sergeant (simpler) before Warden Frame. |
| Pixel art creation takes time | Prioritize gameplay over art. Use colored rectangles initially (Phase 1-5). Replace with art in Phase 6. If art budget is too heavy, use a minimal approach: silhouettes with neon outlines (still looks cyberpunk). |
| Audio creation takes time | Use jsfxr (in-browser SFX generator) for sound effects. Use CC0 synthwave loops for music (or generate with Web Audio for a lo-fi approach). |

---

## Open Questions (to resolve during implementation)

1. **Tile editor:** Should we build a simple in-browser level editor (dev tool) or hand-edit JSON? → Recommendation: hand-edit JSON for first pass; build simple editor only if level iteration becomes bottleneck.
2. **Sprite art approach:** Full pixel art or programmatic rendering (draw shapes/rectangles with code)? → Recommendation: start with programmatic "neon silhouette" style (colored rectangles + outlines). Can be upgraded to pixel art later. This keeps Phase 1-5 focused on gameplay.
3. **Music approach:** Pre-recorded MP3s or procedural Web Audio music? → Recommendation: simple pre-recorded loops (even if basic). Web Audio procedural music is a rabbit hole.
4. **Level length:** How many screens wide should each level be? → Recommendation: 80-120 tiles wide (~5-8 screens), 15-20 tiles tall. Keeps levels 2-4 minutes each. Total playthrough: ~30-45 minutes.

---

*Plan created: 2026-02-16*
*Project: NEONRIFT: SHADOW PROTOCOL*
*Target: `/public` directory, GitHub Pages deployment*
*Engine: Custom Canvas 2D, Vanilla JS ES6 Modules*
