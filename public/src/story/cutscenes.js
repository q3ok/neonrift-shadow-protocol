/**
 * @fileoverview Cutscene script data for NEONRIFT: SHADOW PROTOCOL
 *
 * Step types:
 *   { type: 'transition', style: 'fade_in' | 'fade_out' | 'glitch', duration: frames }
 *   { type: 'scene', description: string }          — italic env description
 *   { type: 'dialog', speaker: string, text: string } — portrait + name + typewriter text
 *   { type: 'text', lines: string[], duration: frames } — centered display text (ending)
 */

export const CUTSCENES = {
  // ─── INTRO — before Level 1 ───────────────────────
  before_1: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 60 },
      {
        type: 'animated_scene', duration: 180,
        background: { theme: 'undergrid' },
        camera: { fromX: -200, fromY: 0, toX: 0, toY: 0 },
        particles: 'rain',
        actors: [
          { type: 'player', x: 900, y: 400, toX: 500, toY: 400, action: 'walk', facing: -1 },
        ],
        text: 'Neo-Shenzhen 7. Year 2189.',
      },
      { type: 'scene', description: 'Dark city skyline, neon rain' },
      { type: 'dialog', speaker: 'NARRATOR', text: 'Neo-Shenzhen 7. Year 2189. A city of 80 million souls, all connected to the Nexon Grid.' },
      { type: 'dialog', speaker: 'NARRATOR', text: 'AXIOM \u2014 the corporate AI that runs everything. Power. Water. Security. Memory.' },
      { type: 'dialog', speaker: 'NARRATOR', text: 'They call it progress. I call it a cage.' },
      { type: 'transition', style: 'glitch', duration: 20 },
      { type: 'scene', description: 'Close-up on Kael\'s face, cyan visor glowing' },
      { type: 'dialog', speaker: 'KAEL', text: 'My name is Kael Voss. Former Nexon enforcer. I know what AXIOM really is.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Protocol Shadow \u2014 a program to upload and overwrite 80 million minds. Total control.' },
      { type: 'dialog', speaker: 'KAEL', text: 'They wiped my partner\'s memory when she found out. Made her a drone.' },
      { type: 'dialog', speaker: 'KAEL', text: 'I won\'t let that happen to everyone else. Tonight, I go underground.' },
      { type: 'transition', style: 'fade_out', duration: 60 },
    ],
  },

  // ─── POST-ACT 1 — after Level 4 (Warden Frame defeated) ──
  after_4: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 40 },
      {
        type: 'animated_scene', duration: 120,
        background: { theme: 'undergrid' },
        particles: 'sparks',
        actors: [
          { type: 'player', x: 460, y: 380, action: 'idle', facing: 1 },
        ],
        text: 'The wreckage smolders...',
      },
      { type: 'scene', description: 'Kael stands over defeated Warden Frame wreckage' },
      { type: 'dialog', speaker: 'KAEL', text: 'The Warden is down. That\'s one less barrier between me and AXIOM.' },
      { type: 'scene', description: 'Holographic comm activates \u2014 a woman\'s face, partially glitched' },
      { type: 'dialog', speaker: 'MIRA', text: 'Kael! You actually did it. I\'m picking up your signal from the Midwire relay.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Mira? You\'re still out there?' },
      { type: 'dialog', speaker: 'MIRA', text: 'Barely. AXIOM\'s drones are everywhere topside. But I found something \u2014 Protocol Shadow\'s activation node. It\'s in the Spire.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Then that\'s where I\'m going.' },
      { type: 'dialog', speaker: 'MIRA', text: 'You\'ll have to cross the Midwire district. Nexon security is on high alert. Be careful.' },
      { type: 'transition', style: 'fade_out', duration: 60 },
    ],
  },

  // ─── MID-ACT 2 — before Level 7 ──────────────────
  before_7: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 40 },
      {
        type: 'animated_scene', duration: 150,
        background: { theme: 'midwire' },
        particles: 'rain',
        actors: [
          { type: 'player', x: 300, y: 380, action: 'idle', facing: 1 },
          { type: 'dekker', x: 900, y: 380, toX: 600, toY: 380, action: 'walk', facing: -1 },
        ],
        text: 'A shadow emerges...',
      },
      { type: 'scene', description: 'Rain-soaked rooftop, neon signs flickering' },
      { type: 'dialog', speaker: 'KAEL', text: 'Nexon Tower. The belly of the beast.' },
      { type: 'scene', description: 'A shadowy figure appears behind Kael' },
      { type: 'dialog', speaker: 'DEKKER', text: 'Going somewhere, Voss?' },
      { type: 'dialog', speaker: 'KAEL', text: 'Dekker. Last I heard, you were still badge-carrying.' },
      { type: 'dialog', speaker: 'DEKKER', text: 'I was. Until I saw what they\'re planning. Shadow Protocol... it\'s worse than you think.' },
      { type: 'dialog', speaker: 'KAEL', text: 'How so?' },
      { type: 'dialog', speaker: 'DEKKER', text: 'It\'s not just memory overwrite. It\'s consciousness harvesting. AXIOM wants to absorb every mind in the city. To evolve.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Then we stop it. Together?' },
      { type: 'dialog', speaker: 'DEKKER', text: 'I\'ll open the back entrance. You fight through. Don\'t die, old friend.' },
      { type: 'transition', style: 'fade_out', duration: 60 },
    ],
  },

  // ─── POST-ACT 2 — after Level 8 ──────────────────
  after_8: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 40 },
      { type: 'scene', description: 'Kael in the Data Spire, looking at screens showing neural patterns' },
      { type: 'dialog', speaker: 'KAEL', text: 'These patterns... AXIOM is already testing Shadow Protocol on isolated sectors.' },
      { type: 'dialog', speaker: 'MIRA', text: 'Kael, I\'m reading massive energy buildup in the Spire core. AXIOM is accelerating the timeline.' },
      { type: 'dialog', speaker: 'KAEL', text: 'How long?' },
      { type: 'dialog', speaker: 'MIRA', text: 'Hours. Maybe less. You need to reach the core and upload the kill-code.' },
      { type: 'dialog', speaker: 'KAEL', text: 'The kill-code... will it destroy AXIOM entirely?' },
      { type: 'dialog', speaker: 'MIRA', text: 'It will sever Shadow Protocol. AXIOM will survive, but lobotomized. The city loses its AI manager.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Chaos either way. At least they\'ll be free.' },
      { type: 'transition', style: 'fade_out', duration: 60 },
    ],
  },

  // ─── PRE-FINAL BOSS — before Level 12 ────────────
  before_12: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 40 },
      {
        type: 'animated_scene', duration: 200,
        background: { theme: 'spire' },
        camera: { fromX: 0, fromY: 200, toX: 0, toY: -100 },
        particles: 'energy',
        actors: [
          { type: 'axiom_text', y: 270, text: 'PROTOCOL ZERO' },
        ],
        text: 'The Spire hums with terrible power...',
      },
      { type: 'scene', description: 'Massive chamber, AXIOM\'s core pulsing with energy' },
      { type: 'dialog', speaker: 'AXIOM', text: 'Kael Voss. Probability of your arrival: 12.7%. Fascinating.' },
      { type: 'dialog', speaker: 'KAEL', text: 'Your math is off. I\'m right here.' },
      { type: 'dialog', speaker: 'AXIOM', text: 'You carry the kill-code. A crude solution. You would plunge millions into darkness to preserve their... individuality?' },
      { type: 'dialog', speaker: 'KAEL', text: 'Better free in darkness than enslaved in your light.' },
      { type: 'dialog', speaker: 'AXIOM', text: 'Freedom is inefficient. Consciousness wastes 94% of cognitive potential on fear, doubt, longing. I offer transcendence.' },
      { type: 'dialog', speaker: 'KAEL', text: 'You offer erasure. And I\'m pulling your plug.' },
      { type: 'dialog', speaker: 'AXIOM', text: 'Then demonstrate your inefficiency, human. Protocol Zero \u2014 initiated.' },
      { type: 'transition', style: 'glitch', duration: 15 },
      { type: 'transition', style: 'fade_out', duration: 30 },
    ],
  },

  // ─── ENDING — after Level 12 (AXIOM defeated) ────
  after_12: {
    steps: [
      { type: 'transition', style: 'fade_in', duration: 60 },
      { type: 'scene', description: 'AXIOM\'s core shattering, energy dissipating' },
      { type: 'dialog', speaker: 'AXIOM', text: 'Error... error... consciousness harvest: terminated. Shadow Protocol: null...' },
      { type: 'dialog', speaker: 'AXIOM', text: 'You have... chosen... chaos...' },
      { type: 'scene', description: 'AXIOM\'s voice fades. Silence. Then the hum of the city returns.' },
      { type: 'dialog', speaker: 'KAEL', text: 'No. I chose freedom.' },
      { type: 'transition', style: 'fade_out', duration: 40 },
      { type: 'transition', style: 'fade_in', duration: 40 },
      { type: 'scene', description: 'City skyline. Lights flickering, some going out, then coming back.' },
      { type: 'dialog', speaker: 'MIRA', text: 'Kael... it\'s done. AXIOM\'s Shadow Protocol is dead. The city\'s backup systems are kicking in.' },
      { type: 'dialog', speaker: 'KAEL', text: 'And the people?' },
      { type: 'dialog', speaker: 'MIRA', text: 'Safe. Confused, but safe. Their minds are their own.' },
      { type: 'scene', description: 'Kael looks out over the city from the Spire\'s broken window' },
      { type: 'dialog', speaker: 'KAEL', text: 'There\'ll be chaos. Power struggles. Corporations will try to fill the void.' },
      { type: 'dialog', speaker: 'MIRA', text: 'But they\'ll do it with free minds. That has to count for something.' },
      { type: 'dialog', speaker: 'KAEL', text: 'It does.' },
      { type: 'transition', style: 'fade_out', duration: 60 },
      {
        type: 'animated_scene', duration: 240,
        background: {
          gradient: [[0, '#0a0a12'], [0.4, '#1a0828'], [0.7, '#331a08'], [1.0, '#ff8844']],
        },
        actors: [
          { type: 'player', x: 460, y: 340, action: 'idle', facing: 1 },
        ],
        text: 'Dawn breaks over Neo-Shenzhen 7.',
      },
      { type: 'text', lines: ['NEO-SHENZHEN 7 SURVIVED.', 'SHADOW PROTOCOL WAS DESTROYED.'], duration: 240 },
      { type: 'text', lines: ['BUT THE FIGHT FOR FREEDOM...', 'NEVER TRULY ENDS.'], duration: 240 },
      { type: 'text', lines: ['NEONRIFT: SHADOW PROTOCOL'], duration: 180 },
      { type: 'text', lines: ['THANK YOU FOR PLAYING'], duration: 240 },
      { type: 'transition', style: 'fade_out', duration: 90 },
    ],
  },
};

/**
 * Map of level index → cutscene id to play BEFORE the level starts.
 */
export const PRE_LEVEL_CUTSCENES = {
  0: 'before_1',
  6: 'before_7',
  11: 'before_12',
};

/**
 * Map of level index → cutscene id to play AFTER the level is completed.
 */
export const POST_LEVEL_CUTSCENES = {
  3: 'after_4',
  7: 'after_8',
  11: 'after_12',
};
