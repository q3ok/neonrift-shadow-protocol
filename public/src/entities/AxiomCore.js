/**
 * @fileoverview AxiomCore — Final Boss, hovering AI core
 * Boss of Level 12: PROTOCOL ZERO
 * 4 Phases based on HP thresholds
 */

import { Enemy } from './Enemy.js';
import { CONFIG } from '../data/config.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

export class AxiomCore extends Enemy {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    super(x, y, 80, 96, 30);
    this.damage = 2;
    this.scoreValue = 5000;
    this._phase = 1;
    this._action = 'IDLE';
    this._actionTimer = 0;
    this._cooldownTimer = 90;
    this._hoverY = y;
    this._targetX = x;
    this._targetY = y;
    this._barrageCount = 0;
    this._shieldActive = false;
    this._shieldCooldown = 0;
    /** @type {Array<{x:number,y:number,vx:number,vy:number}>} */
    this.pendingProjectiles = [];
    /** @type {Array<Object>} */
    this.pendingEnemies = [];
    this._spawnedPhase2 = false;
    this._deathSequenceMax = 120;
    this._teleporting = false;
    this._teleportTimer = 0;
    this._arenaWidth = 40 * CONFIG.TILE_SIZE;
    this._arenaHeight = 25 * CONFIG.TILE_SIZE;
    this.trapImmune = true;
    this.displayName = 'AXIOM CORE';
    this._maxPhase = 4;
    /** @type {number} Telegraph wind-up before major attacks */
    this._telegraphTimer = 0;
    this._telegraphMax = 25;
  }

  /** Current phase based on HP */
  get phase() {
    if (this.health > 22) return 1;
    if (this.health > 14) return 2;
    if (this.health > 6) return 3;
    return 4;
  }

  /**
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  update(tileMap, player) {
    this.frame++;
    this.pendingProjectiles = [];
    this.pendingEnemies = [];

    if (this.state === 'HURT') {
      this._hurtTimer--;
      if (this._hurtTimer <= 0) {
        this.state = 'PATROL';
        this._cooldownTimer = 20;
      }
      return;
    }

    if (this.state === 'DEAD') {
      this._deathTimer--;
      if (this._deathTimer <= 0) {
        this.active = false;
      }
      return;
    }

    // Teleport animation
    if (this._teleporting) {
      this._teleportTimer--;
      if (this._teleportTimer <= 0) {
        this._teleporting = false;
        this.x = this._targetX;
        this.y = this._targetY;
        this._hoverY = this._targetY;
      }
      return;
    }

    // Phase transition
    const currentPhase = this.phase;
    if (currentPhase !== this._phase) {
      this._phase = currentPhase;
      this._action = 'IDLE';
      this._cooldownTimer = 90;
      if (currentPhase === 2 && !this._spawnedPhase2) {
        this._spawnedPhase2 = true;
          this.pendingEnemies.push(
          { type: 'hover', x: this.x - 160, y: this.y - 40, patrolLeft: this.x - 240, patrolRight: this.x - 80 },
          { type: 'hover', x: this.x + this.width + 80, y: this.y - 40, patrolLeft: this.x + this.width, patrolRight: this.x + this.width + 160 }
        );
      }
      if (currentPhase === 4) {
        this._shieldActive = true;
        this._shieldCooldown = 120;
      }
    }

    // Shield mechanic in phase 4
    if (this._shieldActive && this._shieldCooldown > 0) {
      this._shieldCooldown--;
      if (this._shieldCooldown <= 0) {
        this._shieldActive = false;
      }
    }

    // Hover movement
    const hoverOffset = Math.sin(this.frame * 0.03) * 8;
    this.y = this._hoverY + hoverOffset;

    // Cooldown
    if (this._cooldownTimer > 0) {
      this._cooldownTimer--;
      return;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    this.facing = dx > 0 ? 1 : -1;

    switch (this._action) {
      case 'IDLE':
        this._chooseAction(currentPhase, player);
        break;

      case 'BARRAGE':
        // Telegraph before barrage starts firing
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          break;
        }
        this._actionTimer--;
        if (this._actionTimer % 20 === 0 && this._barrageCount > 0) {
          this._barrageCount--;
          const cx = this.x + this.width / 2;
          const cy = this.y + this.height / 2;
          const angle = Math.atan2(dy, dx);
          const spread = currentPhase >= 3 ? 0.3 : 0.25;
          this.pendingProjectiles.push(
            { x: cx, y: cy, vx: Math.cos(angle) * 5.0, vy: Math.sin(angle) * 5.0 },
            { x: cx, y: cy, vx: Math.cos(angle - spread) * 5.0, vy: Math.sin(angle - spread) * 5.0 },
            { x: cx, y: cy, vx: Math.cos(angle + spread) * 5.0, vy: Math.sin(angle + spread) * 5.0 }
          );
        }
        if (this._actionTimer <= 0) {
          this._action = 'IDLE';
          this._cooldownTimer = currentPhase >= 3 ? 30 : 50;
        }
        break;

      case 'LASER_GRID':
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          break;
        }
        this._actionTimer--;
        if (this._actionTimer <= 0) {
          this._action = 'IDLE';
          this._cooldownTimer = 40;
        }
        break;

      case 'TELEPORT':
        this._teleporting = true;
        this._teleportTimer = 20;
        this._targetX = 128 + Math.random() * (this._arenaWidth - 256 - this.width);
        this._targetY = 96 + Math.random() * (this._arenaHeight * 0.4);
        this._action = 'IDLE';
        this._cooldownTimer = 30;
        break;

      case 'GROUND_SPIKES':
        if (this._telegraphTimer > 0) {
          this._telegraphTimer--;
          break;
        }
        this._actionTimer--;
        if (this._actionTimer % 15 === 0) {
          this.pendingProjectiles.push(
            { x: player.x - 16, y: player.y + player.height - 8, vx: 0, vy: -6 }
          );
        }
        if (this._actionTimer <= 0) {
          this._action = 'IDLE';
          this._cooldownTimer = 40;
        }
        break;
    }
  }

  /**
   * Choose next action based on phase.
   * @param {number} phase
   * @param {{x:number,y:number,width:number,height:number}} player
   */
  _chooseAction(phase, player) {
    const roll = Math.random();
    if (phase === 1) {
      this._action = 'BARRAGE';
      this._barrageCount = 3;
      this._actionTimer = 60;
      this._telegraphTimer = this._telegraphMax;
    } else if (phase === 2) {
      if (roll < 0.5) {
        this._action = 'BARRAGE';
        this._barrageCount = 3;
        this._actionTimer = 60;
        this._telegraphTimer = this._telegraphMax;
      } else {
        this._action = 'LASER_GRID';
        this._actionTimer = 90;
        this._telegraphTimer = this._telegraphMax;
      }
    } else if (phase === 3) {
      if (roll < 0.3) {
        this._action = 'TELEPORT';
      } else if (roll < 0.6) {
        this._action = 'GROUND_SPIKES';
        this._actionTimer = 60;
        this._telegraphTimer = this._telegraphMax;
      } else {
        this._action = 'BARRAGE';
        this._barrageCount = 4;
        this._actionTimer = 80;
        this._telegraphTimer = this._telegraphMax;
      }
    } else {
      if (roll < 0.2) {
        this._action = 'TELEPORT';
      } else if (roll < 0.4) {
        this._action = 'GROUND_SPIKES';
        this._actionTimer = 75;
        this._telegraphTimer = this._telegraphMax;
      } else if (roll < 0.7) {
        this._action = 'BARRAGE';
        this._barrageCount = 5;
        this._actionTimer = 100;
        this._telegraphTimer = this._telegraphMax;
      } else {
        this._action = 'LASER_GRID';
        this._actionTimer = 60;
        this._telegraphTimer = this._telegraphMax;
      }
    }
  }

  /**
   * Check if boss attacks hit player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  isAttacking(player) {
    // Laser grid beams
    if (this._action === 'LASER_GRID' && this._actionTimer > 0) {
      const beamWidth = 8;
      const cx = this.x + this.width / 2;
      if (Collision.aabb(
        0, this.y + this.height / 2 - beamWidth / 2, this._arenaWidth, beamWidth,
        player.x, player.y, player.width, player.height
      )) return true;
      if (Collision.aabb(
        cx - beamWidth / 2, 0, beamWidth, this._arenaHeight,
        player.x, player.y, player.width, player.height
      )) return true;
    }
    // Contact damage
    if (this.state !== 'DEAD' && this.state !== 'HURT') {
      if (this.overlaps(player)) return true;
    }
    return false;
  }

  /**
   * Override takeDamage for boss with shield mechanic.
   * @param {number} amount
   * @param {number} knockbackDir
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {boolean}
   */
  takeDamage(amount, knockbackDir, audio, particles) {
    if (this.state === 'DEAD' || this.state === 'HURT') return false;
    if (this._shieldActive) {
      audio.playHitEnemy();
      particles.neonSparks(this.x + this.width / 2, this.y, '#4488ff');
      return false;
    }
    if (this._teleporting) return false;

    this.health -= amount;
    this.state = 'HURT';
    this._hurtTimer = 12;

    audio.playHitEnemy();
    particles.neonSparks(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.CYAN);

    if (this.health <= 0) {
      this.health = 0;
      this.state = 'DEAD';
      this._deathTimer = this._deathSequenceMax;
      particles.burst(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.CYAN, 25, 5, 50, 3, 0.03);
      particles.burst(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.MAGENTA, 20, 4, 45, 2, 0.03);
      particles.burst(this.x + this.width / 2, this.y + this.height / 2, '#ffffff', 15, 3, 40, 2, 0.02);
      return true;
    }
    return false;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (!this.active) return;
    const screenX = Math.round(this.x - camX);
    const screenY = Math.round(this.y - camY);
    if (this._isCorpse) {
      ctx.globalAlpha = this._deathAlpha;
    }
    SpriteRenderer.drawAxiomCore(
      ctx, screenX, screenY,
      this.facing, this.state, this.frame,
      this.phase, this._action, this._actionTimer,
      this._shieldActive, this._teleporting,
      this.state === 'HURT', this._telegraphTimer
    );
    if (this._isCorpse) {
      ctx.globalAlpha = 1;
    }
  }
}
