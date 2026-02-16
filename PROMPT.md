## PROMPT 1
@orchestrator
```
Your mission is to DESIGN, NAME, WRITE and IMPLEMENT a COMPLETE, fully playable, 100% browser-based 2D platform game inspired by “Prince of Persia”, set in a futuristic CYBERPUNK world.

You must act as:
- game director
- narrative designer
- gameplay designer
- technical architect
- implementation orchestrator

You must make all creative decisions yourself.
Do not ask the user for naming, story, art style, or design decisions.

The game must be implemented under:
  /public

You MUST ALSO create the GitHub Actions workflow for GitHub Pages deployment yourself.

Final result:
- pushing to main auto-deploys the game to GitHub Pages
- game is fully playable start-to-finish
- repository is clean, complete and ready as a public demo

---

# 🧠 CREATIVE DIRECTION (YOU MUST INVENT THIS)

You must autonomously define:

## Game Title
- unique, memorable cyberpunk-style title

## World & Setting
- dystopian cyberpunk megacity
- megacorporations, tech oppression, underground resistance
- clear visual theme (neon, rain, holograms, industrial interiors, etc.)

## Story & Lore
- main protagonist (who they are, their goal, motivation)
- antagonist (megacorp, AI, or ruler)
- high-level story arc from start to finish
- background lore (short, not excessive, but enough for immersion)

## Tone & Style
- choose a clear tone (dark, heroic, rebellious, tragic, etc.)
- keep tone consistent across UI, cutscenes, text, colors

## Art Direction
- define visual style:
  - pixel-art OR stylized vector OR minimal neon silhouettes
- define color palette (primary, secondary, accent)
- define UI style (retro terminals, holographic panels, etc.)

This creative layer must be visible in:
- UI
- cutscenes
- naming of levels
- naming of enemies
- naming of achievements

---

# 🎮 GAMEPLAY REQUIREMENTS

## Core Platformer (Prince of Persia feel)
- precise, animation-feel movement
- run, jump, ledge grab, climb, hang, drop
- timing-based traps (lasers, spikes, crushers, moving blades)
- checkpoints + retry

## Combat (MUST)
- melee weapon (e.g. mono-katana)
- optional limited ranged gadget
- light + heavy attack
- defense mechanic: block/parry OR dodge with i-frames
- enemies:
  - melee guard
  - drone (ranged/flying)
  - heavy unit
- final boss with multiple phases and telegraphed attacks
- hitboxes/hurtboxes, cooldown/stamina, knockback, feedback

## Levels & Progression
- 10–15 levels
- increasing difficulty curve
- different objectives (escape, keycard, boss, timer)
- collectibles affecting score

## Story & Cutscenes
- intro cutscene
- several mid-game cutscenes
- ending cutscene
- implemented in-engine (dialogue + camera moves OR panels)

## UI/UX
- main menu
- settings (volume, difficulty, controls)
- pause menu
- game over screen
- level complete summary
- tutorial prompts in early level

## Persistence & Score
- scoring: time + collectibles + combat bonuses
- best per-level scores
- total score
- localStorage save/load
- leaderboard top 10

## Showcase Features (MUST)
- achievements system (min 8, creatively named)
- choose ONE:
  - Speedrun mode
  OR
  - Daily run mode

---

# 🧩 TECH REQUIREMENTS

- 100% browser-based
- static hosting compatible (GitHub Pages)
- no backend
- runs on Chromium + Firefox
- no runtime CDN dependencies

All runtime files MUST be inside:
/public

Structure suggestion:
/public/index.html
/public/src/
/public/assets/
/public/data/

You may use:
- JavaScript or TypeScript
- Canvas/WebGL
- Phaser or custom engine

But justify your choice in README.

---

# 🚀 GITHUB PAGES DEPLOYMENT (MANDATORY)

You MUST create:

.github/workflows/deploy-pages.yml

Workflow must:
- trigger on push to main and workflow_dispatch
- deploy /public to GitHub Pages
- use:
  - actions/checkout
  - actions/configure-pages
  - actions/upload-pages-artifact
  - actions/deploy-pages
- include permissions for pages deployment
- include sanity check: fail if /public/index.html missing

If build step exists:
- build first
- output must land in /public

---

# 📚 DOCUMENTATION (MANDATORY)

Replace README.md with final documentation including:

- game title and description
- story summary
- features
- controls
- how to run locally
- how deployment works (GitHub Pages)
- architecture overview
- how to add/edit levels
- screenshots placeholders or instructions

Also include:
- CHANGELOG.md
- LICENSE (if missing)

---

# 🧪 DELIVERY STRATEGY

You must iterate:

1. create vertical slice (movement + 1 level + 1 enemy + UI loop)
2. implement combat
3. expand to full campaign (10–15 levels)
4. add cutscenes and story
5. add UI, scoring, achievements, persistence
6. polish and test
7. create GitHub Pages workflow
8. finalize README and documentation

Stop only when:
- full game playable start-to-finish
- deployment workflow exists and is correct
- repo looks like a real public project
```

### Additional remark as response to Orchestrator question to user for confirmation after last Review

```
Problem:
Due to the current rendering resolution and scaling approach, all UI text (menus, HUD, subtitles, prompts) is too small and not readable on a normal desktop screen.

Goal:
Make the entire game UI clearly readable and comfortable to use on standard displays (desktop/laptop, 100% zoom).
```

## PROMPT 2
@autoconfig
```
Scan this project and fill in .github/copilot-instructions.md
```