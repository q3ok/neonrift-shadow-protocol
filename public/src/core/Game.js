/**
 * @fileoverview Main Game class — game loop, state management, orchestration
 */

import { CONFIG } from '../data/config.js';
import { Input } from './Input.js';
import { Camera } from './Camera.js';
import { AudioManager } from './AudioManager.js';
import { Renderer } from '../rendering/Renderer.js';
import { ParticleSystem } from '../rendering/ParticleSystem.js';
import { Effects } from '../rendering/Effects.js';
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
import { Collision } from './Collision.js';
import { CutsceneManager } from '../story/CutsceneManager.js';
import { PRE_LEVEL_CUTSCENES, POST_LEVEL_CUTSCENES } from '../story/cutscenes.js';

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

    // Game state
    this.state = CONFIG.STATES.MENU;
    this._prevState = null; // for settings return

    /** @type {Player|null} */
    this.player = null;
    /** @type {import('../entities/Enemy.js').Enemy[]} */
    this.enemies = [];
    /** @type {(import('../entities/LaserTrap.js').LaserTrap|import('../entities/SpikeTrap.js').SpikeTrap)[]} */
    this.traps = [];
    /** @type {import('../entities/DataShard.js').DataShard[]} */
    this.shards = [];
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
    /** @type {boolean} Player took damage this level */
    this._tookDamage = false;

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
    }
  }

  // ─── STATE UPDATES ───────────────────────────────

  _updateMenu() {
    // Update CONTINUE availability
    this.mainMenu.setHasSave(this.saveManager.hasSave());

    const action = this.mainMenu.update(this.input, this.audio);
    if (action === 'NEW GAME') {
      this._initAudio();
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this.scoreManager.reset();
      this._collectedShardIds.clear();
      this._totalKills = 0;
      this._totalShardsCollected = 0;
      this._totalDodges = 0;
      this._totalPlayTime = 0;
      this._startLevel(0);
    } else if (action === 'CONTINUE') {
      this._initAudio();
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this._loadGame();
    } else if (action === 'SPEEDRUN') {
      this._initAudio();
      this._speedrunMode = true;
      this.hud.speedrunMode = true;
      this.scoreManager.reset();
      this._collectedShardIds.clear();
      this._totalKills = 0;
      this._totalShardsCollected = 0;
      this._totalDodges = 0;
      this._totalPlayTime = 0;
      this._speedrunStartTime = performance.now();
      this._speedrunElapsed = 0;
      this._speedrunSplits = {};
      this._startLevel(0);
    } else if (action === 'ACHIEVEMENTS') {
      this._initAudio();
      this.achievementsPanel.open(this.achievementManager);
      this.state = CONFIG.STATES.ACHIEVEMENTS;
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
        return;
      }
      // In speedrun mode, Escape quits to menu
      this.audio.stopBGM();
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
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
    }

    // Update achievement manager (notification timers)
    this.achievementManager.update();

    // Update player
    const result = this.player.update(this.input, this.levelManager.tileMap, this.audio, this.particles);

    // Track wall jumps and dodges for achievements (FIX #6a, #6b)
    if (result.wallJumped) {
      this.achievementManager.unlock('wall_jump');
    }
    if (result.dodged) {
      this._totalDodges++;
      this.achievementManager.addProgress('dodge_master');
    }

    // Player death
    if (result.died) {
      this._tookDamage = true;
      if (this._speedrunMode) {
        // Speedrun: auto-restart current level, timer continues
        this._doStartLevel(this.levelManager.currentLevelIndex);
        return;
      }
      this._playTime += (performance.now() - this._levelStartTime) / 1000;
      this.gameOverScreen.setStats(
        this.player.score + this.scoreManager.score,
        this.player.shardsCollected,
        this._playTime
      );
      this.state = CONFIG.STATES.GAME_OVER;
      this.audio.stopBGM();
      return;
    }

    // Player attack vs enemies
    if (result.attackHitbox) {
      for (const enemy of this.enemies) {
        if (!enemy.active || enemy.state === 'DEAD') continue;
        if (enemy.overlapsHitbox(result.attackHitbox)) {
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
            // Track kills for achievements
            this._totalKills++;
            this._levelKillCount++;
            this.achievementManager.unlock('first_kill');
            this.achievementManager.addProgress('ten_kills');
            this.achievementManager.addProgress('fifty_kills');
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
    }

    // Update enemies
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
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
        const died = this.player.takeDamage(enemy.damage, enemy.facing, this.audio, this.particles);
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
          const died = this.player.takeDamage(1, kbDir, this.audio, this.particles);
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
        const died = this.player.takeDamage(proj.damage, kbDir, this.audio, this.particles);
        if (died || this.player.state === 'HURT') {
          this._tookDamage = true;
        }
        this.particles.neonSparks(proj.x, proj.y, CONFIG.COLORS.MAGENTA);
        proj.active = false;
        this.projectiles.splice(i, 1);
      }
    }

    // Clean up dead enemies
    this.enemies = this.enemies.filter(e => e.active);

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

    // Checkpoint detection (no saves in speedrun)
    if (!this._speedrunMode && this.player.overlapsTile(this.levelManager.tileMap, CONFIG.TILES.CHECKPOINT)) {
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

    // Exit detection (boss levels require boss defeat first)
    if (this.player.overlapsTile(this.levelManager.tileMap, CONFIG.TILES.EXIT)) {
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
    this.tutorial.update(this.input);
  }

  _updatePaused() {
    const action = this.pauseMenu.update(this.input, this.audio);
    if (action === 'RESUME') {
      this.state = CONFIG.STATES.PLAYING;
    } else if (action === 'SETTINGS') {
      this._prevState = CONFIG.STATES.PAUSED;
      this.state = CONFIG.STATES.SETTINGS;
      if (this.settingsMenu) this.settingsMenu.reset();
    } else if (action === 'RESTART') {
      this._startLevel(this.levelManager.currentLevelIndex);
    } else if (action === 'QUIT TO MENU') {
      this.audio.stopBGM();
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  _updateGameOver() {
    const action = this.gameOverScreen.update(this.input, this.audio);
    if (action === 'RETRY') {
      this._startLevel(this.levelManager.currentLevelIndex);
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
        if (postCutscene && !this._speedrunMode) {
          this._playCutscene(postCutscene, () => this._startLevel(next));
        } else {
          this._startLevel(next);
        }
      } else {
        // Game complete!
        this._onGameComplete(postCutscene);
      }
    } else if (action === 'REPLAY') {
      this._startLevel(this.levelManager.currentLevelIndex);
    } else if (action === 'QUIT TO MENU') {
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  _updateSettings() {
    if (!this.settingsMenu) return;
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
      this.leaderboardPanel.addEntry(initials, score, time);
      this.leaderboardPanel.open(score);
      this.state = CONFIG.STATES.LEADERBOARD;
    }
  }

  // ─── CUTSCENE HELPERS ────────────────────────────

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
      this._speedrunMode = false;
      this.hud.speedrunMode = false;
    }

    // Check leaderboard qualification
    const finalScore = this.scoreManager.score;
    const totalTime = this._totalPlayTime;

    if (postCutscene && !wasSpeedrun) {
      this._playCutscene(postCutscene, () => {
        this._checkLeaderboardEntry(finalScore, totalTime);
      });
    } else {
      this._checkLeaderboardEntry(finalScore, totalTime);
    }
  }

  /**
   * After game ends, check if player qualifies for leaderboard.
   * @param {number} score
   * @param {number} time
   */
  _checkLeaderboardEntry(score, time) {
    if (this.leaderboardPanel.qualifies(score)) {
      this.initialsInput.open(score, time);
      this.state = CONFIG.STATES.INITIALS_INPUT;
    } else {
      this.state = CONFIG.STATES.MENU;
      this.mainMenu.selected = 0;
    }
  }

  // ─── LEVEL MANAGEMENT ────────────────────────────

  /**
   * Start a level (with cutscene check).
   * @param {number} index Level index
   */
  _startLevel(index) {
    // Check for pre-level cutscene (skip in speedrun)
    const preCutscene = PRE_LEVEL_CUTSCENES[index];
    if (preCutscene && !this._speedrunMode) {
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

    // Create enemies via EntityFactory
    this.enemies = [];
    for (const e of data.enemies) {
      const enemy = EntityFactory.createEnemy(e);
      if (enemy) this.enemies.push(enemy);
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

    // Reset timers
    this._levelStartTime = performance.now();
    this._playTime = 0;
    this._tookDamage = false;
    this._levelKillCount = 0;

    // Speedrun split timing
    if (this._speedrunMode) {
      this._speedrunLevelStart = performance.now();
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

    this.state = CONFIG.STATES.LEVEL_COMPLETE;
  }

  /**
   * Save game at checkpoint.
   */
  _saveGame() {
    this.saveManager.save({
      level: this.levelManager.currentLevelIndex,
      score: this.scoreManager.score,
      health: this.player.health,
      shardsCollected: this.player.shardsCollected,
      collectedShardIds: [...this._collectedShardIds],
      checkpointX: this.player.checkpointX,
      checkpointY: this.player.checkpointY,
    });
  }

  /**
   * Load game from save.
   */
  _loadGame() {
    const data = this.saveManager.load();
    if (!data) {
      // No save — start new game
      this.scoreManager.reset();
      this._startLevel(0);
      return;
    }

    this.scoreManager.score = data.score || 0;
    this._collectedShardIds = new Set(data.collectedShardIds || []);
    this._startLevel(data.level || 0);

    // Restore state
    if (this.player) {
      this.player.health = data.health || CONFIG.PLAYER.MAX_HEALTH;
      this.player.shardsCollected = data.shardsCollected || 0;
      this.player.score = this.scoreManager.score;
      if (data.checkpointX != null) {
        this.player.x = data.checkpointX;
        this.player.y = data.checkpointY;
        this.player.setCheckpoint(data.checkpointX, data.checkpointY);
      }
    }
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
    for (const hp of this.healthPacks) {
      hp.render(ctx, camX, camY);
    }

    // Enemies
    for (const enemy of this.enemies) {
      enemy.render(ctx, camX, camY);
    }

    // Projectiles
    for (const proj of this.projectiles) {
      proj.render(ctx, camX, camY);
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

    // Achievement notifications (above HUD)
    this.achievementManager.renderNotifications(ctx);
  }
}
