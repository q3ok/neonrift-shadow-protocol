/**
 * @fileoverview Main Game class — game loop, state management, orchestration
 */

import { CONFIG } from '../data/config.js';
import { Input } from './Input.js';
import { Camera } from './Camera.js';
import { AudioManager } from './AudioManager.js';
import { Renderer } from '../rendering/Renderer.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';
import { ParticleSystem } from '../rendering/ParticleSystem.js';
import { Effects } from '../rendering/Effects.js';
import { BitmapFont } from '../rendering/BitmapFont.js';
import { Player } from '../entities/Player.js';
import { Projectile } from '../entities/Projectile.js';
import { EntityFactory } from '../entities/EntityFactory.js';
import { LevelManager } from '../level/LevelManager.js';
import { HUD } from '../ui/HUD.js';
import { MainMenu } from '../ui/MainMenu.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { GameOverScreen } from '../ui/GameOverScreen.js';
import { LevelCompleteScreen } from '../ui/LevelCompleteScreen.js';
import { Tutorial } from '../ui/Tutorial.js';
import { SettingsMenu } from '../ui/SettingsMenu.js';
import { AchievementsPanel } from '../ui/AchievementsPanel.js';
import { LeaderboardPanel } from '../ui/LeaderboardPanel.js';
import { InitialsInput } from '../ui/InitialsInput.js';
import { SaveManager } from '../systems/SaveManager.js';
import { ScoreManager } from '../systems/ScoreManager.js';
import { AchievementManager } from '../systems/AchievementManager.js';
import { ReplayManager } from '../systems/ReplayManager.js';
import { Collision } from './Collision.js';
import { CutsceneManager } from '../story/CutsceneManager.js';
import { PRE_LEVEL_CUTSCENES, POST_LEVEL_CUTSCENES } from '../story/cutscenes.js';
import { DifficultySelect } from '../ui/DifficultySelect.js';
import { SaveSlotPanel } from '../ui/SaveSlotPanel.js';
import { TRAINING_LEVEL } from '../data/levels.js';

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CONFIG.WIDTH;
    canvas.height = CONFIG.HEIGHT;

    // Disable smoothing for pixel art
    this.ctx.imageSmoothingEnabled = false;

    // Core systems
    this.input = new Input();
    this.camera = new Camera();
    this.audio = new AudioManager();
    this.renderer = new Renderer(this.ctx);
    this.particles = new ParticleSystem(300);
    this.effects = new Effects();
    this.levelManager = new LevelManager();
    this.saveManager = new SaveManager();
    this.scoreManager = new ScoreManager();

    // Replay / ghost system
    this.replayManager = new ReplayManager();

    // UI
    this.hud = new HUD();
    this.mainMenu = new MainMenu();
    this.pauseMenu = new PauseMenu();
    this.gameOverScreen = new GameOverScreen();
    this.levelCompleteScreen = new LevelCompleteScreen();
    this.tutorial = new Tutorial();
    this.settingsMenu = null; // Created after audio init
    this.achievementsPanel = new AchievementsPanel();
    this.leaderboardPanel = new LeaderboardPanel();
    this.initialsInput = new InitialsInput();
    this.cutsceneManager = new CutsceneManager();
    this.achievementManager = new AchievementManager();
    this.difficultySelect = new DifficultySelect();
    this.saveSlotPanel = new SaveSlotPanel();

    // Game state
    this.state = CONFIG.STATES.MENU;
    this._prevState = null; // for settings return
    /** @type {string|null} State before entering INITIALS_INPUT (for cancel) */
    this._prevStateBeforeInitials = null;

    // ─── Difficulty ──────────────────────────────────
    /** @type {string} Current difficulty ID */
    this._difficulty = CONFIG.DEFAULT_DIFFICULTY;
    /** @type {number} Active save slot index (-1 = no slot) */
    this._activeSaveSlot = -1;
    /** @type {'SAVE'|'LOAD'|null} Save slot panel mode context */
    this._saveSlotContext = null;

    /** @type {Player|null} */
    this.player = null;
    /** @type {import('../entities/Enemy.js').Enemy[]} */
    this.enemies = [];
    /** @type {(import('../entities/LaserTrap.js').LaserTrap|import('../entities/SpikeTrap.js').SpikeTrap)[]} */
    this.traps = [];
    /** @type {import('../entities/DataShard.js').DataShard[]} */
    this.shards = [];
    /** @type {import('../entities/LifeShard.js').LifeShard[]} */
    this.lifeShards = [];
    /** @type {import('../entities/HealthPack.js').HealthPack[]} */
    this.healthPacks = [];
    /** @type {Projectile[]} */
    this.projectiles = [];
    /** @type {boolean} Boss defeated flag for boss levels */
    this._bossDefeated = false;

    /** @type {number} Level start time in ms */
    this._levelStartTime = 0;
    /** @type {number} Elapsed play time in seconds */
    this._playTime = 0;
    /** @type {boolean} Audio initialized */
    this._audioInitialized = false;
    /** @type {number} Total shards in current level */
    this._totalShards = 0;
    /** @type {Set<number>} Collected shard IDs (persisted) */
    this._collectedShardIds = new Set();
    /** @type {Set<string>} Collected life shard IDs (persisted) */
    this._collectedLifeShardIds = new Set();
    /** @type {boolean} Player took damage this level */
    this._tookDamage = false;
    /** @type {number} Timer for "MAX HP INCREASED!" text display */
    this._hpUpgradeTimer = 0;

    // ─── Speedrun state ──────────────────────────────
    /** @type {boolean} Speedrun mode active */
    this._speedrunMode = false;
    /** @type {number} Speedrun total start time (performance.now) */
    this._speedrunStartTime = 0;
    /** @type {number} Speedrun total elapsed seconds */
    this._speedrunElapsed = 0;
    /** @type {number} Speedrun level start time */
    this._speedrunLevelStart = 0;
    /** @type {Object<number,number>} Current run split times (levelIndex → seconds) */
    this._speedrunSplits = {};
    /** @type {number} Total kills across entire game/session */
    this._totalKills = 0;
    /** @type {number} Kills in current level (for pacifist achievement) */
    this._levelKillCount = 0;
    /** @type {number} Total shards across entire game/session */
    this._totalShardsCollected = 0;
    /** @type {number} Total dodge count */
    this._totalDodges = 0;
    /** @type {number} Total play time accumulated across all levels */
    this._totalPlayTime = 0;

    // ─── Cutscene replay prevention ──────────────────
    /** @type {Set<string>} Cutscene IDs already played this session */
    this._playedCutscenes = new Set();

    // ─── Ghost/Replay state ──────────────────────────
    /** @type {boolean} Ghost display enabled (toggled with G key) */
    this._ghostEnabled = true;
    /** @type {number} Ghost frame counter for delta time */
    this._ghostFrameCount = 0;

    // Load best ghost from localStorage on startup
    const bestGhost = this.replayManager.loadBestGhost();
    if (bestGhost) {
      this.replayManager.setBestGhost(bestGhost);
    }

    // ─── Training mode ───────────────────────────────
    /** @type {boolean} Training mode active */
    this._trainingMode = false;
    /** @type {number} Respawn countdown timer in training mode (frames) */
    this._trainingRespawnTimer = 0;
    /** @type {{type:string,x:number,y:number,patrolLeft:number,patrolRight:number}|null} Stored training enemy for respawn */
    this._trainingEnemyData = null;
    /** @type {number} Enemy respawn cooldown frames in training mode */
    this._trainingEnemyRespawnTimer = 0;

    // Game loop
    this._lastTime = 0;
    this._accumulator = 0;
    this._frameCount = 0;
    this._running = false;
  }

  /**
   * Start the game loop.
   */
  start() {
    this._running = true;
    this._lastTime = performance.now();
    this._loop(this._lastTime);
  }

  /**
   * Main game loop with fixed timestep.
   * @param {number} timestamp
   */
  _loop(timestamp) {
    if (!this._running) return;

    const elapsed = timestamp - this._lastTime;
    this._lastTime = timestamp;
    this._accumulator += Math.min(elapsed, 100); // Cap to prevent spiral of death

    while (this._accumulator >= CONFIG.FRAME_TIME) {
      this._update();
      this._accumulator -= CONFIG.FRAME_TIME;
    }

    this._render();
    requestAnimationFrame((t) => this._loop(t));
  }

  /**
   * Initialize audio on first user interaction.
   */
  _initAudio() {
    if (this._audioInitialized) return;
    this.audio.init();
    this._audioInitialized = true;
    this.settingsMenu = new SettingsMenu(this.audio, this.effects);
    // Wire difficulty callbacks
    this.settingsMenu.setDifficultyCallbacks(
      () => this._difficulty,
      (id) => { this._difficulty = id; },
      false
    );
  }

  /**
   * Fixed timestep update.
   */
  _update() {
    this.input.update();
    this._frameCount++;

    // Init audio on any key press
    if (!this._audioInitialized) {
      if (this.input.enter || this.input.jumpPressed || this.input.escape) {
        this._initAudio();
      }
    }

    switch (this.state) {
      case CONFIG.STATES.MENU:
        this._updateMenu();
        break;
      case CONFIG.STATES.PLAYING:
        this._updatePlaying();
        break;
      case CONFIG.STATES.PAUSED:
        this._updatePaused();
        break;
      case CONFIG.STATES.GAME_OVER:
        this._updateGameOver();
        break;
      case CONFIG.STATES.LEVEL_COMPLETE:
        this._updateLevelComplete();
        break;
      case CONFIG.STATES.SETTINGS:
        this._updateSettings();
        break;
      case CONFIG.STATES.CUTSCENE:
        this._updateCutscene();
        break;
      case CONFIG.STATES.ACHIEVEMENTS:
        this._updateAchievements();
        break;
      case CONFIG.STATES.LEADERBOARD:
        this._updateLeaderboard();
        break;
      case CONFIG.STATES.INITIALS_INPUT:
        this._updateInitialsInput();
        break;
      case CONFIG.STATES.DIFFICULTY_SELECT:
        this._updateDifficultySelect();
        break;
      case CONFIG.STATES.SAVE_SLOTS:
        this._updateSaveSlots();
        break;
    }
  }

  // ─── STATE UPDATES ───────────────────────────────

  _updateMenu() {
    // Update CONTINUE availability
    this.mainMenu.setHasSave(this.saveManager.hasSave());

    const action = this.mainMenu.update(this.input, this.audio);
    if (action === 'NEW GAME') {
      this._initAudio();
      this.difficultySelect.reset();
      this.state = CONFIG.STATES.DIFFICULTY_SELECT;
    } else if (action === 'CONTINUE') {
      this._initAudio();
      this._saveSlotContext = 'LOAD';
      this.saveSlotPanel.open('LOAD', this.saveManager.getSlots());
      this.state = CONFIG.STATES.SAVE_SLOTS;
    } else if (action === 'SPEEDRUN') {
      this._initAudio();
      this._speedrunMode = true;
      this.hud.speedrunMode = true;
      this.scoreManager.reset();
      this._collectedShardIds.clear();
      this._collectedLifeShardIds.clear();
      this._playedCutscenes.clear();
      this._totalKills = 0;
      this._totalShardsCollected = 0;
      this._totalDodges = 0;
      this._totalPlayTime = 0;
      this._speedrunStartTime = performance.now();
      this._speedrunElapsed = 0;
      this._speedrunSplits = {};
      // Start replay recording
      this.replayManager.startRun();
      // Update ghost HUD state
      this.hud.ghostAvailable = this.replayManager.hasGhost();
      this.hud.ghostEnabled = this._ghostEnabled;
      this._startLevel(0);
    } else if (action === 'ACHIEVEMENTS') {
      this._initAudio();
      this.achievementsPanel.open(this.achievementManager);
      this.state = CONFIG.STATES.ACHIEVEMENTS;
    } else if (action === 'TRAINING') {
      this._initAudio();
      this._startTrainingMode();
    } else if (action === 'LEADERBOARD') {
      this._initAudio();
      this.leaderboardPanel.open(this.scoreManager.highScore);
      this.state = CONFIG.STATES.LEADERBOARD;
    } else if (action === 'SETTINGS') {
      this._initAudio();
      this._prevState = CONFIG.STATES.MENU;
      this.state = CONFIG.STATES.SETTINGS;
      if (this.settingsMenu) this.settingsMenu.reset();
    }
  }

  _updatePlaying() {
    if (this.input.escape) {
      if (!this._speedrunMode) {
        this.state = CONFIG.STATES.PAUSED;
        this.pauseMenu.reset();
        // Disable save in hardcore, speedrun, and training modes
        const diffPreset = this.getDifficultyPreset();
        this.pauseMenu.setSaveDisabled(diffPreset.hardcore || this._speedrunMode || this._trainingMode);
        this.pauseMenu.setTrainingMode(this._trainingMode);
        return;
      }
      // In speedrun mode, Escape quits to menu
      this.audio.stopBGM();
      this.replayManager.endRecording(); // Stop any active recording
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this.hud.ghostAvailable = false;
      this.hud.ghostDelta = null;
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
      return;
    }

    // Update speedrun timer
    if (this._speedrunMode) {
      this._speedrunElapsed = (performance.now() - this._speedrunStartTime) / 1000;
      this.hud.speedrunTime = this._speedrunElapsed;
      this.hud.speedrunSplitTime = (performance.now() - this._speedrunLevelStart) / 1000;
      const bestSplits = this.saveManager.getBestSplits();
      const lvl = this.levelManager.currentLevelIndex;
      this.hud.speedrunBestSplit = bestSplits ? (bestSplits[lvl] ?? null) : null;

      // Ghost toggle (G key)
      if (this.input.ghostToggle) {
        this._ghostEnabled = !this._ghostEnabled;
        this.replayManager._ghostEnabled = this._ghostEnabled;
        this.hud.ghostEnabled = this._ghostEnabled;
      }

      // Ghost delta time calculation
      if (this.replayManager.hasGhost()) {
        const ghostTotal = this.replayManager.getGhostTotalTime(lvl - 1);
        const ghostLevelDur = this.replayManager.getGhostLevelDuration(lvl);
        if (ghostTotal != null && ghostLevelDur != null) {
          // Compare current cumulative time vs ghost cumulative time at same level point
          const currentSplit = this.hud.speedrunSplitTime;
          // Use ratio of current split to ghost level duration as proxy for delta
          const ghostCumul = ghostTotal + ghostLevelDur;
          const currentCumul = this._speedrunElapsed;
          // Simple approach: compare cumulative times for completed levels
          const completedGhostTime = ghostTotal;
          const completedRunTime = this._speedrunElapsed - currentSplit;
          this.hud.ghostDelta = completedRunTime - (completedGhostTime || 0);
        } else {
          this.hud.ghostDelta = null;
        }
      }
    }

    // Update achievement manager (notification timers)
    this.achievementManager.update();

    // Training mode: handle respawn timer
    if (this._trainingMode && this._trainingRespawnTimer > 0) {
      this._trainingRespawnTimer--;
      if (this._trainingRespawnTimer <= 0) {
        this._doStartTrainingLevel();
      }
      return;
    }

    // Training mode: handle enemy respawn
    if (this._trainingMode && this._trainingEnemyRespawnTimer > 0) {
      this._trainingEnemyRespawnTimer--;
      if (this._trainingEnemyRespawnTimer <= 0 && this._trainingEnemyData) {
        const enemy = EntityFactory.createEnemy(this._trainingEnemyData);
        if (enemy) {
          const enemyHpMult = this.getDifficultyMultiplier('enemyHpMult');
          const scaledHP = Math.ceil(enemy.maxHealth * enemyHpMult);
          enemy.maxHealth = scaledHP;
          enemy.health = scaledHP;
          enemy._damageMult = this.getDifficultyMultiplier('enemyDamageMult');
          this.enemies.push(enemy);
        }
      }
    }

    // Update player
    const result = this.player.update(this.input, this.levelManager.tileMap, this.audio, this.particles);

    // Record frame for speedrun ghost
    if (this._speedrunMode) {
      this.replayManager.recordFrame(this.player);
      this.replayManager.advanceGhost();
    }

    // Update replay feedback timer
    this.replayManager.updateFeedback();

    // Track wall jumps and dodges for achievements (FIX #6a, #6b)
    if (result.wallJumped && !this._trainingMode) {
      this.achievementManager.unlock('wall_jump');
    }
    if (result.dodged) {
      this._totalDodges++;
      if (!this._trainingMode) {
        this.achievementManager.addProgress('dodge_master');
      }
    }

    // Player death
    if (result.died) {
      this._tookDamage = true;
      if (this._trainingMode) {
        // Training mode: instant respawn after 60-frame delay
        this._trainingRespawnTimer = 60;
        return;
      }
      if (this._speedrunMode) {
        // Speedrun: auto-restart current level, timer continues
        // Discard current level recording (will re-record)
        this.replayManager.endRecording();
        this._doStartLevel(this.levelManager.currentLevelIndex);
        return;
      }
      this._playTime += (performance.now() - this._levelStartTime) / 1000;
      this._totalPlayTime += this._playTime;
      const deathScore = this.scoreManager.score;
      const diffPresetAtDeath = this.getDifficultyPreset();
      const finalDeathScore = Math.round(deathScore * diffPresetAtDeath.scoreMult);
      this.gameOverScreen.setStats(
        finalDeathScore,
        this.player.shardsCollected,
        this._totalPlayTime
      );
      this.gameOverScreen.setHardcore(diffPresetAtDeath.hardcore);
      this.gameOverScreen.setDifficulty(this._difficulty);
      this.gameOverScreen.setRawScore(deathScore);
      this.gameOverScreen.setLevelInfo(
        this.levelManager.levelData ? this.levelManager.levelData.name : '',
        this.levelManager.act,
        this.levelManager.currentLevelIndex,
        this.levelManager.totalLevels
      );
      this.state = CONFIG.STATES.GAME_OVER;
      this.audio.stopBGM();
      return;
    }

    // Player attack vs enemies — targeting priority system
    if (result.attackHitbox) {
      const targets = this._getTargetPriority(this.player, this.enemies, result.attackHitbox);
      const maxTargets = result.attackHitbox.damage >= CONFIG.PLAYER.ATTACK_HEAVY_DAMAGE ? 2 : 1;
      const hitTargets = targets.slice(0, maxTargets);

      for (const enemy of hitTargets) {
        const died = enemy.takeDamage(
          result.attackHitbox.damage,
          this.player.facing,
          this.audio,
          this.particles
        );
        if (died) {
          this.player.score += enemy.scoreValue;
          this.scoreManager.add(enemy.scoreValue);
          this.camera.shake(3, 8);
          this.effects.flash('#ffffff', 0.2);
          // Track kills for achievements (skip in training)
          if (!this._trainingMode) {
            this._totalKills++;
            this._levelKillCount++;
            this.achievementManager.unlock('first_kill');
            this.achievementManager.addProgress('ten_kills');
            this.achievementManager.addProgress('fifty_kills');
          }
          // Check if this was a boss
          if (this.levelManager.isBossLevel) {
            this._bossDefeated = true;
            this.camera.shake(8, 20);
            this.effects.flash('#ffffff', 0.6);
            this.achievementManager.unlock('boss_slayer');
            this.achievementManager.addProgress('all_bosses');
            // Secret: boss without damage
            if (!this._tookDamage) {
              this.achievementManager.unlock('secret_full_health');
            }
          }
        }
      }
    }

    // Update enemies
    for (const enemy of this.enemies) {
      if (!enemy.active || enemy._isCorpse) continue;
      enemy.update(this.levelManager.tileMap, this.player);

      // Collect pending projectiles from enemies
      if (enemy.pendingProjectiles && enemy.pendingProjectiles.length > 0) {
        for (const p of enemy.pendingProjectiles) {
          this.projectiles.push(new Projectile(p.x, p.y, p.vx, p.vy, enemy.damage));
        }
        enemy.pendingProjectiles = [];
      }

      // Collect pending enemy spawns (boss adds)
      if (enemy.pendingEnemies && enemy.pendingEnemies.length > 0) {
        for (const e of enemy.pendingEnemies) {
          const newEnemy = EntityFactory.createEnemy(e);
          if (newEnemy) this.enemies.push(newEnemy);
        }
        enemy.pendingEnemies = [];
      }

      // Enemy attack vs player (generic — all enemies with isAttacking)
      let enemyAttackedThisFrame = false;
      if (enemy.isAttacking(this.player)) {
        enemyAttackedThisFrame = true;
        // Apply difficulty multipliers to enemy damage
        const rawDamage = enemy.damage;
        const enemyDamageMult = enemy._damageMult || 1.0;
        const playerDamageMult = this.getDifficultyMultiplier('playerDamageMult');
        const scaledDamage = Math.max(1, Math.round(rawDamage * enemyDamageMult * playerDamageMult));
        const died = this.player.takeDamage(scaledDamage, enemy.facing, this.audio, this.particles);
        if (died) {
          this._tookDamage = true;
          this.camera.shake(5, 12);
          this.effects.flash(CONFIG.COLORS.RED, 0.3);
        } else if (this.player.state === 'HURT') {
          this._tookDamage = true;
          this.camera.shake(3, 6);
          this.effects.flash(CONFIG.COLORS.RED, 0.15);
        }
      }

      // Contact damage (walking into player)
      // Skip if enemy already dealt damage via isAttacking() this frame (FIX #1)
      if (!enemyAttackedThisFrame && enemy.state !== 'DEAD' && enemy.state !== 'HURT' && enemy.state !== 'ATTACK') {
        if (enemy.overlaps(this.player)) {
          const kbDir = this.player.x < enemy.x ? -1 : 1;
          const contactDamage = Math.max(1, Math.round(1 * this.getDifficultyMultiplier('playerDamageMult')));
          const died = this.player.takeDamage(contactDamage, kbDir, this.audio, this.particles);
          if (died || this.player.state === 'HURT') {
            this._tookDamage = true;
          }
        }
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.update(this.levelManager.tileMap);
      if (!proj.active) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (proj.hitsPlayer(this.player)) {
        const kbDir = this.player.x < proj.x ? -1 : 1;
        const projDamage = Math.max(1, Math.round(proj.damage * this.getDifficultyMultiplier('playerDamageMult')));
        const died = this.player.takeDamage(projDamage, kbDir, this.audio, this.particles);
        if (died || this.player.state === 'HURT') {
          this._tookDamage = true;
        }
        this.particles.neonSparks(proj.x, proj.y, CONFIG.COLORS.MAGENTA);
        proj.active = false;
        this.projectiles.splice(i, 1);
      }
    }

    // Process corpse enemies (fade timer, spike lock)
    for (const enemy of this.enemies) {
      if (!enemy._isCorpse) continue;
      enemy.updateCorpse();
    }

    // Clean up dead enemies (only remove fully faded corpses)
    const prevEnemyCount = this.enemies.filter(e => !e._isCorpse).length;
    this.enemies = this.enemies.filter(e => e.active);
    const newEnemyCount = this.enemies.filter(e => !e._isCorpse).length;
    // Training mode: schedule enemy respawn when an enemy dies
    if (this._trainingMode && newEnemyCount < prevEnemyCount && this._trainingEnemyData) {
      this._trainingEnemyRespawnTimer = 180; // 3 seconds
    }

    // Update traps
    for (const trap of this.traps) {
      trap.update();
      if (trap.damagesPlayer(this.player)) {
        const died = this.player.takeDamage(trap.damage, -this.player.facing, this.audio, this.particles);
        if (died || this.player.state === 'HURT') {
          this._tookDamage = true;
        }
      }
    }

    // Trap → enemy collision
    for (const trap of this.traps) {
      for (const enemy of this.enemies) {
        if (!enemy.active || enemy._isCorpse || enemy.state === 'DEAD' || enemy.trapImmune) continue;
        if (trap.damagesEntity(enemy)) {
          enemy.takeDamage(trap.damage, 0, this.audio, this.particles);
          this.particles.burst(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff2d7b', 6);
        }
      }
    }

    // Corpse → spike trap lock check
    for (const trap of this.traps) {
      if (typeof trap.lockOpen !== 'function' || typeof trap.overlapsExtended !== 'function') continue;
      for (const enemy of this.enemies) {
        if (!enemy._isCorpse) continue;
        if (trap.overlapsExtended(enemy)) {
          trap.lockOpen();
        }
      }
    }

    // Update collectibles
    for (const shard of this.shards) {
      shard.update();
      if (shard.checkCollect(this.player)) {
        this.player.shardsCollected++;
        this.player.score += shard.scoreValue;
        this.scoreManager.add(shard.scoreValue);
        this._collectedShardIds.add(shard.id);
        this._totalShardsCollected++;
        this.achievementManager.addProgress('collector_50');
        this.achievementManager.addProgress('collector_200');
        this.audio.playCollect();
        this.particles.neonSparks(shard.x + 4, shard.y + 4, CONFIG.COLORS.CYAN);
      }
    }

    for (const hp of this.healthPacks) {
      hp.update();
      if (hp.checkCollect(this.player)) {
        this.audio.playCollect();
        this.particles.neonSparks(hp.x + 4, hp.y + 4, CONFIG.COLORS.GREEN);
      }
    }

    // Life shard collection
    for (const ls of this.lifeShards) {
      ls.update();
      if (ls.checkCollect(this.player)) {
        this.player.score += ls.scoreValue;
        this.scoreManager.add(ls.scoreValue);
        this._collectedLifeShardIds.add(ls.id);
        this.audio.playCollect();
        this.particles.neonSparks(ls.x + 4, ls.y + 4, CONFIG.COLORS.MAGENTA);
        this.effects.flash('#ffffff', 0.15);

        const upgraded = this.player.collectLifeShard();
        if (upgraded) {
          this._hpUpgradeTimer = 120;
          this.particles.burst(
            this.player.x + this.player.width / 2,
            this.player.y + this.player.height / 2,
            CONFIG.COLORS.MAGENTA, 24, 3, 30, 2, 0.05
          );
          this.particles.burst(
            this.player.x + this.player.width / 2,
            this.player.y + this.player.height / 2,
            '#ffffff', 12, 2, 25, 1, 0.04
          );
          this.effects.flash(CONFIG.COLORS.MAGENTA, 0.25);
          this.camera.shake(3, 8);
        }
      }
    }

    // Checkpoint detection (no saves in speedrun/training)
    if (!this._speedrunMode && !this._trainingMode && this.player.overlapsTile(this.levelManager.tileMap, CONFIG.TILES.CHECKPOINT)) {
      const ts = CONFIG.TILE_SIZE;
      const cpCol = Math.floor((this.player.x + this.player.width / 2) / ts);
      const cpRow = Math.floor((this.player.y + this.player.height / 2) / ts);
      const cpX = cpCol * ts;
      const cpY = cpRow * ts - this.player.height + ts;
      if (this.player.checkpointX !== cpX || this.player.checkpointY !== cpY) {
        this.player.setCheckpoint(cpX, cpY);
        this.audio.playCheckpoint();
        this._saveGame();
      }
    }

    // Exit detection (boss levels require boss defeat first; no exit in training)
    if (!this._trainingMode && this.player.overlapsTile(this.levelManager.tileMap, CONFIG.TILES.EXIT)) {
      if (!this.levelManager.isBossLevel || this._bossDefeated) {
        this._completeLevel();
        return;
      }
    }

    // Update camera
    this.camera.follow(
      this.player.x + this.player.width / 2,
      this.player.y + this.player.height / 2
    );
    this.camera.update();

    // Update particles & effects
    this.particles.update();
    this.effects.update();

    // Update HUD
    this.hud.update();

    // Update tutorial
    this.tutorial.update(this.input, this.player);
  }

  _updatePaused() {
    const action = this.pauseMenu.update(this.input, this.audio);
    if (action === 'RESUME') {
      this.state = CONFIG.STATES.PLAYING;
    } else if (action === 'SAVE GAME') {
      this._saveSlotContext = 'SAVE_PAUSE';
      this.saveSlotPanel.open('SAVE', this.saveManager.getSlots(), this._difficulty);
      this.state = CONFIG.STATES.SAVE_SLOTS;
    } else if (action === 'SETTINGS') {
      this._prevState = CONFIG.STATES.PAUSED;
      this.state = CONFIG.STATES.SETTINGS;
      if (this.settingsMenu) this.settingsMenu.reset();
    } else if (action === 'RESTART') {
      this._startLevel(this.levelManager.currentLevelIndex);
    } else if (action === 'QUIT TO MENU') {
      this.audio.stopBGM();
      this._trainingMode = false;
      this.hud.trainingMode = false;
      this.pauseMenu.setTrainingMode(false);
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    } else if (action === 'QUIT TRAINING') {
      this.audio.stopBGM();
      this._trainingMode = false;
      this.hud.trainingMode = false;
      this.pauseMenu.setTrainingMode(false);
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  _updateGameOver() {
    const diffPreset = this.getDifficultyPreset();

    // Hardcore auto-flow: auto-transition to INITIALS_INPUT after countdown
    if (diffPreset.hardcore) {
      this.gameOverScreen.frame++;
      // After 120 frames (2 seconds), or Enter pressed early → go to initials
      if (this.gameOverScreen.frame >= 120 || this.input.enter) {
        // Clear save slot on hardcore death
        if (this._activeSaveSlot >= 0) {
          this.saveManager.deleteSlot(this._activeSaveSlot);
        }
        const rawScore = this.scoreManager.score;
        const finalScore = Math.round(rawScore * diffPreset.scoreMult);
        const totalTime = this._totalPlayTime;
        this._checkLeaderboardEntry(finalScore, totalTime, false);
        return;
      }
      // Allow navigating END GAME / QUIT TO MENU even in hardcore
      const hcAction = this.gameOverScreen.update(this.input, this.audio);
      if (hcAction === 'END GAME') {
        if (this._activeSaveSlot >= 0) {
          this.saveManager.deleteSlot(this._activeSaveSlot);
        }
        const rawScore = this.scoreManager.score;
        const finalScore = Math.round(rawScore * diffPreset.scoreMult);
        const totalTime = this._totalPlayTime;
        this._checkLeaderboardEntry(finalScore, totalTime, false);
      } else if (hcAction === 'QUIT TO MENU') {
        if (this._activeSaveSlot >= 0) {
          this.saveManager.deleteSlot(this._activeSaveSlot);
        }
        this.state = CONFIG.STATES.MENU;
        this.mainMenu.selected = 0;
      }
      return;
    }

    const action = this.gameOverScreen.update(this.input, this.audio);
    if (action === 'RETRY') {
      // Undo the totalPlayTime accumulation from death so retry doesn't double-count
      this._totalPlayTime -= this._playTime;
      this._startLevel(this.levelManager.currentLevelIndex);
    } else if (action === 'END GAME') {
      const rawScore = this.scoreManager.score;
      const finalScore = Math.round(rawScore * diffPreset.scoreMult);
      const totalTime = this._totalPlayTime;
      this._checkLeaderboardEntry(finalScore, totalTime, false);
    } else if (action === 'QUIT TO MENU') {
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  _updateLevelComplete() {
    const action = this.levelCompleteScreen.update(this.input, this.audio);
    if (action === 'NEXT LEVEL') {
      const currentIndex = this.levelManager.currentLevelIndex;
      const next = currentIndex + 1;

      // Check for post-level cutscene
      const postCutscene = POST_LEVEL_CUTSCENES[currentIndex];

      if (next < this.levelManager.totalLevels) {
        if (postCutscene && !this._speedrunMode && !this._playedCutscenes.has(postCutscene)) {
          this._playedCutscenes.add(postCutscene);
          this._playCutscene(postCutscene, () => this._startLevel(next));
        } else {
          this._startLevel(next);
        }
      } else {
        // Game complete!
        this._onGameComplete(postCutscene);
      }
    } else if (action === 'EXPORT REPLAY') {
      // Export speedrun replay to clipboard
      this.replayManager.exportToClipboard().then(() => {
        this.levelCompleteScreen.setExportFeedback(
          this.replayManager.feedbackMessage || 'EXPORTED',
          this.replayManager.feedbackColor
        );
      });
    } else if (action === 'REPLAY') {
      this._startLevel(this.levelManager.currentLevelIndex);
    } else if (action === 'QUIT TO MENU') {
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this.hud.ghostAvailable = false;
      this.hud.ghostDelta = null;
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  _updateSettings() {
    if (!this.settingsMenu) return;
    // Update difficulty lock state
    const diffPreset = this.getDifficultyPreset();
    this.settingsMenu.setDifficultyCallbacks(
      () => this._difficulty,
      (id) => { this._difficulty = id; },
      diffPreset.hardcore
    );
    const action = this.settingsMenu.update(this.input);
    if (action === 'BACK') {
      this.state = this._prevState || CONFIG.STATES.MENU;
    }
  }

  _updateCutscene() {
    this.cutsceneManager.update(this.input);
    if (!this.cutsceneManager.active) {
      // Cutscene finished — callback already called in CutsceneManager._finish
    }
  }

  _updateAchievements() {
    const action = this.achievementsPanel.update(this.input, this.audio);
    if (action === 'BACK') {
      this.state = CONFIG.STATES.MENU;
    }
  }

  _updateLeaderboard() {
    const action = this.leaderboardPanel.update(this.input, this.audio);
    if (action === 'BACK') {
      this.state = CONFIG.STATES.MENU;
    }
  }

  _updateInitialsInput() {
    const action = this.initialsInput.update(this.input, this.audio);
    if (action === 'CONFIRM') {
      const initials = this.initialsInput.getInitials();
      const score = this.initialsInput._score;
      const time = this.initialsInput._time;
      const difficulty = this.initialsInput._difficulty;
      const levelReached = this.initialsInput._levelReached;
      const completed = this.initialsInput._completed;
      this.leaderboardPanel.addEntry(initials, score, time, difficulty, levelReached, completed);
      this.leaderboardPanel.open(score);
      this.state = CONFIG.STATES.LEADERBOARD;
    } else if (action === 'CANCEL') {
      // Return to game over screen if came from there, otherwise menu
      if (this._prevStateBeforeInitials === CONFIG.STATES.GAME_OVER) {
        this.state = CONFIG.STATES.GAME_OVER;
      } else {
        this.state = CONFIG.STATES.MENU;
        this.mainMenu.selected = 0;
      }
    }
  }

  _updateDifficultySelect() {
    const action = this.difficultySelect.update(this.input, this.audio);
    if (action === 'BACK') {
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    } else if (action) {
      // action is a difficulty ID (e.g., 'OPERATIVE')
      this._difficulty = action;
      this._speedrunMode = false;
      this.hud.speedrunMode = false;

      // For new game: show save slot panel in SAVE mode
      this._saveSlotContext = 'SAVE';
      this.saveSlotPanel.open('SAVE', this.saveManager.getSlots(), this._difficulty);
      this.state = CONFIG.STATES.SAVE_SLOTS;
    }
  }

  _updateSaveSlots() {
    const result = this.saveSlotPanel.update(this.input, this.audio);
    if (!result) return;

    if (result.action === 'BACK') {
      if (this._saveSlotContext === 'SAVE') {
        // Came from difficulty select (new game flow) — go back to difficulty
        this.state = CONFIG.STATES.DIFFICULTY_SELECT;
      } else if (this._saveSlotContext === 'LOAD') {
        // Came from main menu CONTINUE
        this.state = CONFIG.STATES.MENU;
      } else if (this._saveSlotContext === 'SAVE_PAUSE') {
        // Came from pause menu SAVE
        this.state = CONFIG.STATES.PAUSED;
        this.pauseMenu.reset();
      }
      return;
    }

    if (result.action === 'DELETE') {
      this.saveManager.deleteSlot(result.slotIndex);
      this.saveSlotPanel.refreshSlots(this.saveManager.getSlots());
      return;
    }

    if (result.action === 'LOAD') {
      this._activeSaveSlot = result.slotIndex;
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this._loadGame(result.slotIndex);
      return;
    }

    if (result.action === 'SAVE') {
      if (this._saveSlotContext === 'SAVE' || this._saveSlotContext === 'SAVE_PAUSE') {
        this._activeSaveSlot = result.slotIndex;

        if (this._saveSlotContext === 'SAVE') {
          // New game — start fresh
          this._difficulty = result.difficulty || this._difficulty;
          this.scoreManager.reset();
          this._collectedShardIds.clear();
          this._collectedLifeShardIds.clear();
          this._playedCutscenes.clear();
          this._totalKills = 0;
          this._totalShardsCollected = 0;
          this._totalDodges = 0;
          this._totalPlayTime = 0;

          // Don't save for hardcore — no saves allowed
          const diffPreset = this.getDifficultyPreset();
          if (!diffPreset.hardcore) {
            this._saveGameToSlot(result.slotIndex);
          }

          this._startLevel(0);
        } else {
          // Mid-game save from pause menu
          this._saveGameToSlot(result.slotIndex);
          this.state = CONFIG.STATES.PAUSED;
          this.pauseMenu.reset();
        }
      }
    }
  }

  // ─── CUTSCENE HELPERS ────────────────────────────

  /**
   * Get the current difficulty preset object.
   * @returns {Object} Difficulty preset from CONFIG.DIFFICULTY
   */
  getDifficultyPreset() {
    return CONFIG.DIFFICULTY[this._difficulty] || CONFIG.DIFFICULTY[CONFIG.DEFAULT_DIFFICULTY];
  }

  /**
   * Get enemies in hitbox range, sorted by distance to player (nearest first).
   * @param {import('../entities/Player.js').Player} player
   * @param {import('../entities/Enemy.js').Enemy[]} enemies
   * @param {{x:number,y:number,w:number,h:number}} hitbox
   * @returns {import('../entities/Enemy.js').Enemy[]}
   */
  _getTargetPriority(player, enemies, hitbox) {
    const inRange = [];
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    for (const enemy of enemies) {
      if (!enemy.active || enemy.state === 'DEAD' || enemy._isCorpse) continue;
      if (enemy.overlapsHitbox(hitbox)) {
        const dx = (enemy.x + enemy.width / 2) - pcx;
        const dy = (enemy.y + enemy.height / 2) - pcy;
        inRange.push({ enemy, dist: dx * dx + dy * dy });
      }
    }
    inRange.sort((a, b) => a.dist - b.dist);
    return inRange.map(e => e.enemy);
  }

  /**
   * Get a specific difficulty multiplier.
   * @param {string} param One of: playerDamageMult, enemyHpMult, enemyDamageMult, staminaDrainMult, scoreMult
   * @returns {number}
   */
  getDifficultyMultiplier(param) {
    const preset = this.getDifficultyPreset();
    return preset[param] ?? 1.0;
  }

  /**
   * Play a cutscene and execute callback on completion.
   * @param {string} cutsceneId
   * @param {Function} onComplete
   */
  _playCutscene(cutsceneId, onComplete) {
    this.state = CONFIG.STATES.CUTSCENE;
    this.cutsceneManager.play(cutsceneId, onComplete);
  }

  /**
   * Handle game completion (all levels beaten).
   * @param {string|undefined} postCutscene Ending cutscene id
   */
  _onGameComplete(postCutscene) {
    // Award story achievements
    this.achievementManager.unlock('complete_game');
    const currentAct = this.levelManager.act;
    if (currentAct >= 1) this.achievementManager.unlock('complete_act1');
    if (currentAct >= 2) this.achievementManager.unlock('complete_act2');

    // Capture speedrun state before resetting (FIX #3)
    const wasSpeedrun = this._speedrunMode;

    // Speedrun completion
    if (this._speedrunMode) {
      const totalTime = this._speedrunElapsed;
      const isRecord = this.saveManager.saveSpeedrunBest(totalTime);
      if (totalTime < 1800) { // under 30 minutes
        this.achievementManager.unlock('speedrun_all');
      }
      // Save best ghost if new record
      if (isRecord) {
        this.replayManager.saveBestGhost(totalTime).catch(() => {});
      }
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this.hud.ghostAvailable = false;
      this.hud.ghostDelta = null;
    }

    // Check leaderboard qualification (apply difficulty score multiplier)
    const rawScore = this.scoreManager.score;
    const diffPreset = this.getDifficultyPreset();
    const finalScore = Math.round(rawScore * diffPreset.scoreMult);
    const totalTime = this._totalPlayTime;

    if (postCutscene && !wasSpeedrun) {
      this._playCutscene(postCutscene, () => {
        this._checkLeaderboardEntry(finalScore, totalTime, true);
      });
    } else {
      this._checkLeaderboardEntry(finalScore, totalTime, true);
    }
  }

  /**
   * After game ends, check if player qualifies for leaderboard.
   * @param {number} score
   * @param {number} time
   * @param {boolean} [completed=true] Whether the run was completed
   */
  _checkLeaderboardEntry(score, time, completed = true) {
    // Store previous state so InitialsInput cancel can return correctly
    this._prevStateBeforeInitials = this.state;

    if (this.leaderboardPanel.qualifies(score)) {
      this.initialsInput.open(score, time);
      this.initialsInput.setMetadata(
        this._difficulty,
        completed,
        completed ? null : this.levelManager.currentLevelIndex
      );
      this.state = CONFIG.STATES.INITIALS_INPUT;
    } else {
      this.leaderboardPanel.open(null);
      this.state = CONFIG.STATES.LEADERBOARD;
    }
  }

  // ─── LEVEL MANAGEMENT ────────────────────────────

  /**
   * Start a level (with cutscene check).
   * @param {number} index Level index
   */
  _startLevel(index) {
    // Check for pre-level cutscene (skip in speedrun, skip if already played)
    const preCutscene = PRE_LEVEL_CUTSCENES[index];
    if (preCutscene && !this._speedrunMode && !this._playedCutscenes.has(preCutscene)) {
      this._playedCutscenes.add(preCutscene);
      this._playCutscene(preCutscene, () => this._doStartLevel(index));
      return;
    }
    this._doStartLevel(index);
  }

  /**
   * Actually load and start a level (no cutscene check).
   * @param {number} index Level index
   */
  _doStartLevel(index) {
    const data = this.levelManager.loadLevel(index);
    const tileMap = this.levelManager.tileMap;

    // Setup camera bounds
    this.camera.setBounds(tileMap.pixelWidth, tileMap.pixelHeight);

    // Set background theme
    this.renderer.setTheme(this.levelManager.bgTheme);

    // Create player
    this.player = new Player(data.playerSpawn.x, data.playerSpawn.y);
    this.player.score = this.scoreManager.score;
    this.player._game = this; // Reference for difficulty-aware fall damage

    // Create enemies via EntityFactory (apply difficulty HP multiplier)
    const enemyHpMult = this.getDifficultyMultiplier('enemyHpMult');
    this.enemies = [];
    for (const e of data.enemies) {
      const enemy = EntityFactory.createEnemy(e);
      if (enemy) {
        // Apply difficulty health multiplier
        const scaledHP = Math.ceil(enemy.maxHealth * enemyHpMult);
        enemy.maxHealth = scaledHP;
        enemy.health = scaledHP;
        // Store enemy damage multiplier for use in combat
        enemy._damageMult = this.getDifficultyMultiplier('enemyDamageMult');
        this.enemies.push(enemy);
      }
    }

    // Create traps via EntityFactory
    this.traps = [];
    for (const t of data.traps) {
      const trap = EntityFactory.createTrap(t);
      if (trap) this.traps.push(trap);
    }

    // Create collectibles
    this.shards = [];
    for (const s of data.shards) {
      if (!this._collectedShardIds.has(s.id)) {
        this.shards.push(EntityFactory.createShard(s));
      }
    }
    this._totalShards = data.shards.length;

    this.healthPacks = [];
    for (const h of (data.healthPacks || [])) {
      this.healthPacks.push(EntityFactory.createHealthPack(h));
    }

    // Create life shards
    this.lifeShards = [];
    for (const ls of (data.lifeShards || [])) {
      if (!this._collectedLifeShardIds.has(ls.id)) {
        this.lifeShards.push(EntityFactory.createLifeShard(ls));
      }
    }

    // Clear projectiles
    this.projectiles = [];

    // Boss level setup
    this._bossDefeated = false;

    // Setup tutorial
    this.tutorial.setup(data.tutorials || []);

    // Camera snap to player
    this.camera.x = this.player.x - CONFIG.WIDTH / 2;
    this.camera.y = this.player.y - CONFIG.HEIGHT / 2;

    // Show level name
    this.hud.showLevelName(data.name);

    // Update HUD with level progress and difficulty
    this.hud.setDifficulty(this._difficulty);
    this.hud.setLevelProgress(
      this.levelManager.act,
      this.levelManager.getLevelInActIndex(),
      this.levelManager.getLevelsInCurrentAct(),
      this.levelManager.isBossLevel,
      this.levelManager.totalShardsInCurrentLevel
    );

    // Reset timers
    this._levelStartTime = performance.now();
    this._playTime = 0;
    this._tookDamage = false;
    this._levelKillCount = 0;

    // Speedrun split timing
    if (this._speedrunMode) {
      this._speedrunLevelStart = performance.now();
      // Start recording ghost data for this level
      this.replayManager.startRecording(index);
      // Start ghost playback for this level
      this.replayManager.startGhostForLevel(index);
      this.hud.ghostAvailable = this.replayManager.hasGhost();
      this.hud.ghostEnabled = this._ghostEnabled;
    }

    // Start BGM
    this.audio.startBGM();

    // Set state
    this.state = CONFIG.STATES.PLAYING;
  }

  /**
   * Complete the current level.
   */
  _completeLevel() {
    this._playTime += (performance.now() - this._levelStartTime) / 1000;
    this._totalPlayTime += this._playTime;
    this.audio.stopBGM();
    this.audio.playLevelComplete();

    const levelIndex = this.levelManager.currentLevelIndex;
    const levelTime = this._playTime;

    // ── Achievement checks ──
    // No damage
    if (!this._tookDamage) {
      this.achievementManager.unlock('no_damage');
    }
    // Speed checks
    if (levelIndex === 0 && levelTime < 60) {
      this.achievementManager.unlock('speedrun_1');
    }
    if (levelTime < 45) {
      this.achievementManager.unlock('speedster');
    }
    // All shards in level 1
    if (levelIndex === 0 && this.player.shardsCollected >= this._totalShards && this._totalShards > 0) {
      this.achievementManager.unlock('all_shards_1');
    }
    // No kills (pacifist) — check if enemies existed but none killed
    // (enemies list only has active, dead ones were removed, so check _totalKills delta)
    // Pacifist: no kills this level (only if enemies existed)
    if (this._levelKillCount === 0 && this.enemies.length > 0) {
      this.achievementManager.unlock('secret_no_kills');
    }
    // Completionist: all shards across the entire game collected
    if (this._collectedShardIds.size >= this.levelManager.totalShardsInGame && this.levelManager.totalShardsInGame > 0) {
      this.achievementManager.unlock('secret_all_shards');
    }
    // Act completion
    if (levelIndex === 3) this.achievementManager.unlock('complete_act1');
    if (levelIndex === 7) this.achievementManager.unlock('complete_act2');

    // ── Speedrun splits ──
    if (this._speedrunMode) {
      const splitTime = (performance.now() - this._speedrunLevelStart) / 1000;
      this._speedrunSplits[levelIndex] = splitTime;
      this.saveManager.saveSplit(levelIndex, splitTime);

      // End ghost recording for this level
      this.replayManager.endRecording();

      // In speedrun, auto-advance (skip level complete screen for faster flow)
      const next = levelIndex + 1;
      if (next < this.levelManager.totalLevels) {
        this._doStartLevel(next);
        return;
      } else {
        // Speedrun complete!
        this._onGameComplete(POST_LEVEL_CUTSCENES[levelIndex]);
        return;
      }
    }

    this.levelCompleteScreen.setStats(
      this.player.score,
      this.player.shardsCollected,
      this._totalShards,
      this._playTime
    );
    this.levelCompleteScreen.setSpeedrunMode(this._speedrunMode);

    this.state = CONFIG.STATES.LEVEL_COMPLETE;
  }

  /**
   * Save game at checkpoint (to active slot).
   */
  _saveGame() {
    // No saves in hardcore, speedrun, or training mode
    const diffPreset = this.getDifficultyPreset();
    if (diffPreset.hardcore || this._speedrunMode || this._trainingMode) return;
    if (this._activeSaveSlot < 0) return;

    this._saveGameToSlot(this._activeSaveSlot);
  }

  /**
   * Save game state to a specific slot.
   * @param {number} slotIndex 0-2
   */
  _saveGameToSlot(slotIndex) {
    this.saveManager.save(slotIndex, {
      level: this.levelManager.currentLevelIndex,
      score: this.scoreManager.score,
      health: this.player ? this.player.health : CONFIG.PLAYER.MAX_HEALTH,
      maxHealth: this.player ? this.player.maxHealth : CONFIG.PLAYER.MAX_HEALTH,
      shardsCollected: this.player ? this.player.shardsCollected : 0,
      collectedShardIds: [...this._collectedShardIds],
      lifeShardsCollected: this.player ? this.player.lifeShardsCollected : 0,
      collectedLifeShardIds: [...this._collectedLifeShardIds],
      checkpointX: this.player ? this.player.checkpointX : 0,
      checkpointY: this.player ? this.player.checkpointY : 0,
      difficulty: this._difficulty,
      playTime: this._totalPlayTime + (performance.now() - this._levelStartTime) / 1000,
    });
  }

  /**
   * Load game from a save slot.
   * @param {number} slotIndex 0-2
   */
  _loadGame(slotIndex) {
    const data = this.saveManager.load(slotIndex);
    if (!data) {
      // No save — start new game
      this.scoreManager.reset();
      this._startLevel(0);
      return;
    }

    // Restore difficulty from save
    this._difficulty = data.difficulty || CONFIG.DEFAULT_DIFFICULTY;
    this._activeSaveSlot = slotIndex;

    this.scoreManager.score = data.score || 0;
    this._collectedShardIds = new Set(data.collectedShardIds || []);
    this._collectedLifeShardIds = new Set(data.collectedLifeShardIds || []);
    this._totalPlayTime = data.playTime || 0;
    this._startLevel(data.level || 0);

    // Restore state
    if (this.player) {
      this.player.health = data.health || CONFIG.PLAYER.MAX_HEALTH;
      this.player.maxHealth = data.maxHealth || CONFIG.PLAYER.MAX_HEALTH;
      this.player.shardsCollected = data.shardsCollected || 0;
      this.player.lifeShardsCollected = data.lifeShardsCollected || 0;
      this.player.score = this.scoreManager.score;
      if (data.checkpointX != null) {
        this.player.x = data.checkpointX;
        this.player.y = data.checkpointY;
        this.player.setCheckpoint(data.checkpointX, data.checkpointY);
      }
    }
  }

  // ─── TRAINING MODE ────────────────────────────────

  /**
   * Start training mode from the main menu.
   */
  _startTrainingMode() {
    this._trainingMode = true;
    this._speedrunMode = false;
    this.hud.speedrunMode = false;
    this.hud.trainingMode = true;
    this.scoreManager.reset();
    this._collectedShardIds.clear();
    this._collectedLifeShardIds.clear();
    this._totalKills = 0;
    this._totalShardsCollected = 0;
    this._totalDodges = 0;
    this._totalPlayTime = 0;
    this._trainingRespawnTimer = 0;
    this._trainingEnemyRespawnTimer = 0;

    // Store enemy data for respawning
    if (TRAINING_LEVEL.enemies.length > 0) {
      this._trainingEnemyData = TRAINING_LEVEL.enemies[0];
    }

    this._doStartTrainingLevel();
  }

  /**
   * Load and start the training level directly (bypasses LevelManager index).
   */
  _doStartTrainingLevel() {
    const data = TRAINING_LEVEL;

    // Manually set up the level via LevelManager's tileMap
    this.levelManager.loadTrainingLevel(data);
    const tileMap = this.levelManager.tileMap;

    // Setup camera bounds
    this.camera.setBounds(tileMap.pixelWidth, tileMap.pixelHeight);

    // Set background theme
    this.renderer.setTheme(data.bgTheme);

    // Create player at spawn (use OPERATIVE defaults for training)
    this.player = new Player(data.playerSpawn.x, data.playerSpawn.y);
    this.player.score = 0;
    this.player._game = this;

    // Create enemies via EntityFactory (apply difficulty HP multiplier)
    const enemyHpMult = this.getDifficultyMultiplier('enemyHpMult');
    this.enemies = [];
    for (const e of data.enemies) {
      const enemy = EntityFactory.createEnemy(e);
      if (enemy) {
        const scaledHP = Math.ceil(enemy.maxHealth * enemyHpMult);
        enemy.maxHealth = scaledHP;
        enemy.health = scaledHP;
        enemy._damageMult = this.getDifficultyMultiplier('enemyDamageMult');
        this.enemies.push(enemy);
      }
    }

    // Create traps
    this.traps = [];
    for (const t of data.traps) {
      const trap = EntityFactory.createTrap(t);
      if (trap) this.traps.push(trap);
    }

    // Create collectibles
    this.shards = [];
    for (const s of data.shards) {
      this.shards.push(EntityFactory.createShard(s));
    }
    this._totalShards = data.shards.length;

    this.healthPacks = [];
    for (const h of (data.healthPacks || [])) {
      this.healthPacks.push(EntityFactory.createHealthPack(h));
    }

    this.lifeShards = [];
    for (const ls of (data.lifeShards || [])) {
      this.lifeShards.push(EntityFactory.createLifeShard(ls));
    }

    // Clear projectiles
    this.projectiles = [];
    this._bossDefeated = false;

    // Setup tutorial
    this.tutorial.setup(data.tutorials || []);

    // Camera snap to player
    this.camera.x = this.player.x - CONFIG.WIDTH / 2;
    this.camera.y = this.player.y - CONFIG.HEIGHT / 2;

    // Show level name
    this.hud.showLevelName(data.name);

    // Update HUD with training progress and difficulty
    this.hud.setDifficulty(this._difficulty);
    this.hud.setLevelProgress(0, 0, 0, false, data.shards ? data.shards.length : 0);

    // Reset timers
    this._levelStartTime = performance.now();
    this._playTime = 0;
    this._tookDamage = false;
    this._levelKillCount = 0;
    this._trainingRespawnTimer = 0;
    this._trainingEnemyRespawnTimer = 0;

    // Start BGM
    this.audio.startBGM();

    // Set state
    this.state = CONFIG.STATES.PLAYING;
  }

  // ─── RENDER ───────────────────────────────────────

  _render() {
    const ctx = this.ctx;

    switch (this.state) {
      case CONFIG.STATES.MENU:
        this.mainMenu.render(ctx);
        break;

      case CONFIG.STATES.PLAYING:
      case CONFIG.STATES.PAUSED:
        this._renderGame(ctx);
        if (this.state === CONFIG.STATES.PAUSED) {
          this.pauseMenu.render(ctx);
        }
        break;

      case CONFIG.STATES.GAME_OVER:
        this._renderGame(ctx);
        this.gameOverScreen.render(ctx);
        break;

      case CONFIG.STATES.LEVEL_COMPLETE:
        this._renderGame(ctx);
        this.levelCompleteScreen.render(ctx);
        break;

      case CONFIG.STATES.SETTINGS:
        if (this._prevState === CONFIG.STATES.PAUSED || this._prevState === CONFIG.STATES.PLAYING) {
          this._renderGame(ctx);
        } else {
          this.mainMenu.render(ctx);
        }
        if (this.settingsMenu) this.settingsMenu.render(ctx);
        break;

      case CONFIG.STATES.CUTSCENE:
        this.cutsceneManager.render(ctx);
        break;

      case CONFIG.STATES.ACHIEVEMENTS:
        this.achievementsPanel.render(ctx);
        break;

      case CONFIG.STATES.LEADERBOARD:
        this.leaderboardPanel.render(ctx);
        break;

      case CONFIG.STATES.INITIALS_INPUT:
        this.initialsInput.render(ctx);
        break;

      case CONFIG.STATES.DIFFICULTY_SELECT:
        this.difficultySelect.render(ctx);
        break;

      case CONFIG.STATES.SAVE_SLOTS:
        // Render appropriate background based on context
        if (this._saveSlotContext === 'SAVE_PAUSE') {
          this._renderGame(ctx);
        } else {
          this.mainMenu.render(ctx);
        }
        this.saveSlotPanel.render(ctx);
        break;
    }
  }

  /**
   * Render the gameplay scene.
   * @param {CanvasRenderingContext2D} ctx
   */
  _renderGame(ctx) {
    const tileMap = this.levelManager.tileMap;
    if (!tileMap || !this.player) return;

    const camX = this.camera.finalX;
    const camY = this.camera.finalY;

    // Clear
    this.renderer.clear();

    // Parallax background
    this.renderer.drawParallax(camX, camY, tileMap.pixelWidth);

    // Tilemap
    tileMap.render(ctx, camX, camY, this._frameCount);

    // Traps
    for (const trap of this.traps) {
      trap.render(ctx, camX, camY);
    }

    // Collectibles
    for (const shard of this.shards) {
      shard.render(ctx, camX, camY);
    }
    for (const ls of this.lifeShards) {
      ls.render(ctx, camX, camY);
    }
    for (const hp of this.healthPacks) {
      hp.render(ctx, camX, camY);
    }

    // Enemies
    for (const enemy of this.enemies) {
      enemy.render(ctx, camX, camY);
    }

    // Boss HP bar (top-center of screen)
    for (const enemy of this.enemies) {
      if (enemy.displayName && enemy.active && enemy.state !== 'DEAD' && !enemy._isCorpse) {
        const phase = typeof enemy.phase === 'number' ? enemy.phase : 0;
        const maxPhase = enemy._maxPhase || 0;
        SpriteRenderer.drawBossHPBar(ctx, enemy.displayName, enemy.health, enemy.maxHealth, this._frameCount, phase, maxPhase);
        break;
      }
    }

    // Projectiles
    for (const proj of this.projectiles) {
      proj.render(ctx, camX, camY);
    }

    // Ghost (rendered BEFORE player so player draws on top)
    if (this._speedrunMode && this._ghostEnabled && this.replayManager.hasGhost()) {
      const ghostPos = this.replayManager.getGhostPosition();
      if (ghostPos) {
        SpriteRenderer.drawGhost(
          ctx,
          ghostPos.x, ghostPos.y,
          ghostPos.facingRight,
          ghostPos.state,
          this._frameCount,
          camX, camY
        );
      }
    }

    // Player
    this.player.render(ctx, camX, camY);

    // Particles
    this.particles.render(ctx, camX, camY);

    // Tutorial prompts
    this.tutorial.render(ctx, camX, camY, this.player.x, this.player.y);

    // Post-process effects
    this.effects.render(ctx);

    // HUD (drawn in screen space, no camera offset)
    this.hud.render(ctx, this.player);

    // Replay feedback message
    if (this.replayManager.feedbackMessage && this.replayManager.feedbackTimer > 0) {
      const alpha = Math.min(1, this.replayManager.feedbackTimer / 30);
      ctx.save();
      ctx.globalAlpha = alpha;
      BitmapFont.drawCentered(ctx, this.replayManager.feedbackMessage, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 40, {
        color: this.replayManager.feedbackColor, size: 16, glow: true, glowBlur: 8,
      });
      ctx.restore();
    }

    // HP upgrade notification
    if (this._hpUpgradeTimer > 0) {
      this._hpUpgradeTimer--;
      const alpha = Math.min(1, this._hpUpgradeTimer / 30);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '20px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 16;
      ctx.shadowColor = CONFIG.COLORS.MAGENTA;
      ctx.fillStyle = CONFIG.COLORS.MAGENTA;
      ctx.fillText('MAX HP INCREASED!', CONFIG.WIDTH / 2, 100);
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Achievement notifications (above HUD)
    this.achievementManager.renderNotifications(ctx);
  }
}
