/**
 * @fileoverview Achievement definitions
 *
 * Fields:
 *   id           — unique key
 *   name         — display name
 *   desc         — short description
 *   hidden       — (optional) if true, show redacted until unlocked
 *   maxProgress  — (optional) for progressive achievements (total needed)
 */

export const ACHIEVEMENTS = [
  // ─── Combat ─────────────────────────────────────────
  { id: 'first_kill', name: 'FIRST BLOOD', desc: 'Defeat your first enemy' },
  { id: 'ten_kills', name: 'CYBERKILLER', desc: 'Defeat 10 enemies total', maxProgress: 10 },
  { id: 'fifty_kills', name: 'NEON REAPER', desc: 'Defeat 50 enemies total', maxProgress: 50 },
  { id: 'no_damage', name: 'GHOST PROTOCOL', desc: 'Complete a level without taking damage' },
  { id: 'boss_slayer', name: 'BOSS SLAYER', desc: 'Defeat a boss enemy' },
  { id: 'all_bosses', name: 'APEX PREDATOR', desc: 'Defeat all bosses', maxProgress: 2 },

  // ─── Collection ─────────────────────────────────────
  { id: 'all_shards_1', name: 'DATA HOARDER', desc: 'Collect all shards in Level 1' },
  { id: 'collector_50', name: 'SHARD COLLECTOR', desc: 'Collect 50 data shards total', maxProgress: 50 },
  { id: 'collector_200', name: 'DATA ARCHAEOLOGIST', desc: 'Collect 200 data shards total', maxProgress: 200 },

  // ─── Speed ──────────────────────────────────────────
  { id: 'speedrun_1', name: 'SPEED DEMON', desc: 'Complete Level 1 in under 60 seconds' },
  { id: 'speedster', name: 'SPEEDSTER', desc: 'Complete any level in under 45 seconds' },
  { id: 'speedrun_all', name: 'LIGHT SPEED', desc: 'Complete full speedrun in under 30 minutes' },

  // ─── Movement ───────────────────────────────────────
  { id: 'wall_jump', name: 'WALL RUNNER', desc: 'Perform your first wall jump' },
  { id: 'dodge_master', name: 'DODGE MASTER', desc: 'Perform 100 dodges total', maxProgress: 100 },

  // ─── Story / Progression ────────────────────────────
  { id: 'complete_act1', name: 'UNDERGROUND', desc: 'Complete Act 1 — The Undergrid' },
  { id: 'complete_act2', name: 'MIDWIRE', desc: 'Complete Act 2 — The Midwire' },
  { id: 'complete_game', name: 'SHADOW BREAKER', desc: 'Defeat AXIOM and complete the game' },

  // ─── Hidden ─────────────────────────────────────────
  { id: 'secret_no_kills', name: 'PACIFIST', desc: 'Complete a level without defeating any enemies', hidden: true },
  { id: 'secret_full_health', name: 'UNTOUCHABLE', desc: 'Defeat a boss without taking damage', hidden: true },
  { id: 'secret_all_shards', name: 'COMPLETIONIST', desc: 'Collect every data shard in the game', hidden: true },
];
