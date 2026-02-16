/**
 * @fileoverview Player character — full state machine, physics, combat
 */

import { CONFIG } from '../data/config.js';
import { Physics } from '../core/Physics.js';
import { Collision } from '../core/Collision.js';
import { SpriteRenderer } from '../rendering/SpriteRenderer.js';

/** Player states */
const S = {
  IDLE: 'IDLE',
  RUN: 'RUN',
  JUMP: 'JUMP',
  FALL: 'FALL',
  WALL_SLIDE: 'WALL_SLIDE',
  LEDGE_GRAB: 'LEDGE_GRAB',
  CLIMB: 'CLIMB',
  HURT: 'HURT',
  DEAD: 'DEAD',
  ATTACK_LIGHT: 'ATTACK_LIGHT',
  ATTACK_HEAVY: 'ATTACK_HEAVY',
  BLOCK: 'BLOCK',
  DODGE: 'DODGE',
};

export class Player {
  /**
   * @param {number} x Spawn X
   * @param {number} y Spawn Y
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.vx = 0;
    this.vy = 0;

    /** @type {string} Current state */
    this.state = S.IDLE;
    /** @type {number} 1=right, -1=left */
    this.facing = 1;
    /** @type {number} Frame counter for animation */
    this.frame = 0;

    // Health & stamina
    this.health = CONFIG.PLAYER.MAX_HEALTH;
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.stamina = CONFIG.PLAYER.MAX_STAMINA;
    this.maxStamina = CONFIG.PLAYER.MAX_STAMINA;

    // Jump mechanics
    this._coyoteTimer = 0;
    this._jumpBufferTimer = 0;
    this._onGround = false;
    this._wasOnGround = false;
    this._jumpHeld = false;
    this._jumpReleased = false;
    this._variableJumpTimer = 0;

    // Invincibility
    this._invincible = false;
    this._invincibleTimer = 0;

    // Attack
    this._attackTimer = 0;
    this._attackHitbox = null;

    // Dodge
    this._dodgeTimer = 0;
    this._dodgeDir = 0;

    // Wall slide
    this._wallDir = 0;

    // Ledge grab
    this._ledgeGrabbed = false;

    // Checkpoint position
    this.checkpointX = x;
    this.checkpointY = y;

    // Score
    this.score = 0;
    this.shardsCollected = 0;

    // Life shard tracking
    /** @type {number} Total life shards collected (persistent across deaths) */
    this.lifeShardsCollected = 0;
    /** @type {number} Original max health before life shard upgrades */
    this._maxHealthBase = CONFIG.PLAYER.MAX_HEALTH;

    // Death state
    this._deathTimer = 0;

    // Collision result
    this._collision = { top: false, bottom: false, left: false, right: false };

    // Hurt timer for knockback
    this._hurtTimer = 0;

    // Fall damage tracking
    this._prevVy = 0;

    /** @type {Object|null} Reference to Game instance (set by Game.js) for difficulty queries */
    this._game = null;
  }

  /**
   * Set checkpoint position.
   * @param {number} x
   * @param {number} y
   */
  setCheckpoint(x, y) {
    this.checkpointX = x;
    this.checkpointY = y;
  }

  /**
   * Respawn at last checkpoint.
   */
  respawn() {
    this.x = this.checkpointX;
    this.y = this.checkpointY;
    this.vx = 0;
    this.vy = 0;
    this.health = this.maxHealth;
    this.stamina = this.maxStamina;
    this.state = S.IDLE;
    this._invincible = false;
    this._invincibleTimer = 0;
    this._deathTimer = 0;
    this._attackTimer = 0;
    this._dodgeTimer = 0;
    this._hurtTimer = 0;
  }

  /**
   * Take damage.
   * @param {number} amount
   * @param {number} knockbackX Direction of knockback
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {boolean} true if player died
   */
  takeDamage(amount, knockbackX, audio, particles) {
    if (this._invincible || this.state === S.DEAD || this.state === S.DODGE) return false;
    if (this.state === S.BLOCK) {
      amount = Math.max(0, amount - 1);
      if (amount === 0) return false;
    }

    this.health -= amount;
    this._invincible = true;
    this._invincibleTimer = CONFIG.PLAYER.INVINCIBILITY_FRAMES;
    this.state = S.HURT;
    this._hurtTimer = 15;
    this.vx = knockbackX > 0 ? 6 : -6;
    this.vy = -6;

    audio.playHurt();
    particles.neonSparks(this.x + this.width / 2, this.y + this.height / 2, CONFIG.COLORS.MAGENTA);

    if (this.health <= 0) {
      this.health = 0;
      this.state = S.DEAD;
      this._deathTimer = 60;
      audio.playDeath();
      particles.deathParticles(this.x + this.width / 2, this.y + this.height / 2);
      return true;
    }
    return false;
  }

  /**
   * Heal player.
   * @param {number} amount
   */
  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  /**
   * Collect a life shard. If threshold reached, increase max HP.
   * @returns {boolean} true if max HP was increased
   */
  collectLifeShard() {
    this.lifeShardsCollected++;
    if (this.lifeShardsCollected % CONFIG.LIFE_SHARD.REQUIRED_FOR_UPGRADE === 0) {
      this.maxHealth++;
      this.health = this.maxHealth; // Heal to full on upgrade
      return true;
    }
    return false;
  }

  /**
   * Update player.
   * @param {import('../core/Input.js').Input} input
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {import('../core/AudioManager.js').AudioManager} audio
   * @param {import('../rendering/ParticleSystem.js').ParticleSystem} particles
   * @returns {{attackHitbox: {x:number,y:number,w:number,h:number,damage:number}|null, died: boolean}}
   */
  update(input, tileMap, audio, particles) {
    this.frame++;
    let attackHitbox = null;

    // Handle invincibility timer
    if (this._invincible) {
      this._invincibleTimer--;
      if (this._invincibleTimer <= 0) {
        this._invincible = false;
      }
    }

    // Dead state
    if (this.state === S.DEAD) {
      this._deathTimer--;
      return { attackHitbox: null, died: this._deathTimer <= 0, wallJumped: false, dodged: false };
    }

    // Hurt state
    if (this.state === S.HURT) {
      this._hurtTimer--;
      this.vy = Physics.applyGravity(this.vy);
      this._collision = Collision.resolveWithTilemap(this, tileMap);
      if (this._hurtTimer <= 0) {
        this.state = this._collision.bottom ? S.IDLE : S.FALL;
      }
      return { attackHitbox: null, died: false, wallJumped: false, dodged: false };
    }

    // Stamina regen
    if (this.state !== S.ATTACK_LIGHT && this.state !== S.ATTACK_HEAVY && this.state !== S.DODGE) {
      this.stamina = Math.min(this.maxStamina, this.stamina + CONFIG.PLAYER.STAMINA_REGEN);
    }

    // Attack states
    if (this.state === S.ATTACK_LIGHT || this.state === S.ATTACK_HEAVY) {
      this._attackTimer--;
      this.vx *= 0.7;
      this.vy = Physics.applyGravity(this.vy);
      this._collision = Collision.resolveWithTilemap(this, tileMap);

      if (this._attackTimer > 0) {
        const range = this.state === S.ATTACK_LIGHT
          ? CONFIG.PLAYER.ATTACK_LIGHT_RANGE
          : CONFIG.PLAYER.ATTACK_HEAVY_RANGE;
        const damage = this.state === S.ATTACK_LIGHT
          ? CONFIG.PLAYER.ATTACK_LIGHT_DAMAGE
          : CONFIG.PLAYER.ATTACK_HEAVY_DAMAGE;
        attackHitbox = {
          x: this.facing > 0 ? this.x + this.width : this.x - range,
          y: this.y + 2,
          w: range,
          h: this.height - 4,
          damage,
        };
      }

      if (this._attackTimer <= 0) {
        this.state = this._collision.bottom ? S.IDLE : S.FALL;
      }
      return { attackHitbox, died: false, wallJumped: false, dodged: false };
    }

    // Dodge state
    if (this.state === S.DODGE) {
      this._dodgeTimer--;
      this.vx = this._dodgeDir * CONFIG.PLAYER.DODGE_SPEED;
      this.vy = 0;
      this._collision = Collision.resolveWithTilemap(this, tileMap);
      particles.dashTrail(this.x + this.width / 2, this.y, this._dodgeDir);

      if (this._dodgeTimer <= 0) {
        this.state = this._collision.bottom ? S.IDLE : S.FALL;
        this._invincible = false;
      }
      return { attackHitbox: null, died: false, wallJumped: false, dodged: false };
    }

    // Ledge grab
    if (this.state === S.LEDGE_GRAB) {
      this.vx = 0;
      this.vy = 0;
      if (input.up || input.jumpPressed) {
        // Climb up
        this.y -= this.height * 0.6;
        this.x += this.facing * 8;
        this.state = S.IDLE;
        audio.playJump();
      } else if (input.down) {
        this.state = S.FALL;
      }
      return { attackHitbox: null, died: false, wallJumped: false, dodged: false };
    }

    // Climbing
    if (this.state === S.CLIMB) {
      this.vx = 0;
      this.vy = 0;
      if (input.up) this.vy = -3;
      else if (input.down) this.vy = 3;
      if (input.left) { this.vx = -2; this.facing = -1; }
      if (input.right) { this.vx = 2; this.facing = 1; }
      if (input.jumpPressed) {
        this.state = S.JUMP;
        this.vy = CONFIG.PLAYER.JUMP_FORCE;
        audio.playJump();
      }

      this.x += this.vx;
      this.y += this.vy;

      // Check if still on ladder
      if (!Collision.overlapsTileType(this, tileMap, CONFIG.TILES.LADDER)) {
        this.state = S.FALL;
      }
      return { attackHitbox: null, died: false, wallJumped: false, dodged: false };
    }

    // Block state
    if (this.state === S.BLOCK) {
      this.vx = Physics.applyFriction(this.vx);
      this.vy = Physics.applyGravity(this.vy);
      this._collision = Collision.resolveWithTilemap(this, tileMap);
      if (!input.isKeyDown('c')) {
        this.state = this._collision.bottom ? S.IDLE : S.FALL;
      }
      return { attackHitbox: null, died: false, wallJumped: false, dodged: false };
    }

    // === Normal movement states ===

    // Store previous on-ground state
    this._wasOnGround = this._onGround;

    // Horizontal movement
    let moveX = 0;
    if (input.left) { moveX = -1; this.facing = -1; }
    if (input.right) { moveX = 1; this.facing = 1; }

    // Acceleration & deceleration
    if (moveX !== 0) {
      this.vx += moveX * 0.8;
      if (Math.abs(this.vx) > CONFIG.PLAYER.SPEED) {
        this.vx = Math.sign(this.vx) * CONFIG.PLAYER.SPEED;
      }
    } else {
      this.vx = Physics.applyFriction(this.vx);
    }

    // Apply gravity
    if (this.state !== S.WALL_SLIDE) {
      this.vy = Physics.applyGravity(this.vy);
    }

    // Wall slide
    if (this.state === S.WALL_SLIDE) {
      this.vy = Math.min(this.vy + CONFIG.GRAVITY * 0.3, CONFIG.PLAYER.WALL_SLIDE_SPEED);
    }

    // Jump buffer
    if (input.jumpPressed) {
      this._jumpBufferTimer = CONFIG.PLAYER.JUMP_BUFFER;
    }
    if (this._jumpBufferTimer > 0) this._jumpBufferTimer--;

    // Coyote time
    if (this._onGround) {
      this._coyoteTimer = CONFIG.PLAYER.COYOTE_TIME;
    }
    if (this._coyoteTimer > 0) this._coyoteTimer--;

    // Jump
    if (this._jumpBufferTimer > 0 && this._coyoteTimer > 0) {
      this.vy = CONFIG.PLAYER.JUMP_FORCE;
      this._jumpBufferTimer = 0;
      this._coyoteTimer = 0;
      this.state = S.JUMP;
      this._variableJumpTimer = 15;
      audio.playJump();
    }

    // Wall jump
    let wallJumped = false;
    if (this.state === S.WALL_SLIDE && input.jumpPressed) {
      this.vx = -this._wallDir * 6;
      this.vy = CONFIG.PLAYER.JUMP_FORCE * 0.9;
      this.facing = -this._wallDir;
      this.state = S.JUMP;
      this._variableJumpTimer = 10;
      audio.playJump();
      wallJumped = true;
    }

    // Variable jump height
    if (this._variableJumpTimer > 0) {
      this._variableJumpTimer--;
      if (!input.jumpHeld) {
        this.vy *= 0.5;
        this._variableJumpTimer = 0;
      }
    }

    // Resolve collisions
    this._prevVy = this.vy; // Track velocity before collision for fall damage
    this._collision = Collision.resolveWithTilemap(this, tileMap);
    this._onGround = this._collision.bottom;

    // Landing
    if (this._onGround && !this._wasOnGround && this.vy === 0) {
      particles.landingDust(this.x + this.width / 2, this.y + this.height);
      audio.playLand();

      // Fall damage check (difficulty-gated)
      if (this._game) {
        const diffPreset = this._game.getDifficultyPreset();
        if (diffPreset.fallDamageEnabled && this._prevVy > CONFIG.FALL_DAMAGE.VELOCITY_THRESHOLD) {
          const dmgMult = this._game.getDifficultyMultiplier('playerDamageMult');
          const fallDmg = Math.max(1, Math.round(CONFIG.FALL_DAMAGE.DAMAGE * dmgMult));
          this.takeDamage(fallDmg, 0, audio, particles);
        }
      }
    }

    // Wall slide detection
    if (!this._onGround && (this._collision.left || this._collision.right)) {
      if ((this._collision.left && input.left) || (this._collision.right && input.right)) {
        if (this.vy > 0) {
          this.state = S.WALL_SLIDE;
          this._wallDir = this._collision.right ? 1 : -1;
        }
      }
    }

    // Ledge grab check
    if (!this._onGround && this.vy > 0) {
      const ledge = Collision.checkLedge(this, tileMap, this.facing);
      if (ledge) {
        this.state = S.LEDGE_GRAB;
        this._ledgeGrabbed = true;
        this.vy = 0;
        this.vx = 0;
      }
    }

    // Ladder check
    if (Collision.overlapsTileType(this, tileMap, CONFIG.TILES.LADDER)) {
      if (input.up || input.down) {
        this.state = S.CLIMB;
        this.vx = 0;
        this.vy = 0;
      }
    }

    // Update state machine
    if (this.state !== S.WALL_SLIDE && this.state !== S.LEDGE_GRAB && this.state !== S.CLIMB) {
      if (this._onGround) {
        if (Math.abs(this.vx) > 0.2) {
          this.state = S.RUN;
        } else {
          this.state = S.IDLE;
        }
      } else {
        if (this.vy < 0) {
          this.state = S.JUMP;
        } else {
          if (this.state !== S.WALL_SLIDE) {
            this.state = S.FALL;
          }
        }
      }
    }

    // Attack inputs
    if (input.attackLight && this.stamina >= CONFIG.PLAYER.LIGHT_ATTACK_COST) {
      this.state = S.ATTACK_LIGHT;
      this._attackTimer = CONFIG.PLAYER.ATTACK_LIGHT_DURATION;
      const staminaMult = this._game ? this._game.getDifficultyMultiplier('staminaDrainMult') : 1.0;
      this.stamina -= Math.round(CONFIG.PLAYER.LIGHT_ATTACK_COST * staminaMult);
      audio.playAttack();
    }
    if (input.attackHeavy && this.stamina >= CONFIG.PLAYER.HEAVY_ATTACK_COST) {
      this.state = S.ATTACK_HEAVY;
      this._attackTimer = CONFIG.PLAYER.ATTACK_HEAVY_DURATION;
      const staminaMult = this._game ? this._game.getDifficultyMultiplier('staminaDrainMult') : 1.0;
      this.stamina -= Math.round(CONFIG.PLAYER.HEAVY_ATTACK_COST * staminaMult);
      audio.playAttack();
    }

    // Dodge / Block input (C key)
    // Moving + C = Dodge, Still + C = Block (FIX #2)
    let dodged = false;
    if (input.dodge && this._onGround) {
      const isMoving = Math.abs(this.vx) > 0.2 || input.left || input.right;
      if (isMoving && this.stamina >= CONFIG.PLAYER.DODGE_COST) {
        this.state = S.DODGE;
        this._dodgeTimer = CONFIG.PLAYER.DODGE_DURATION;
        this._dodgeDir = this.facing;
        const staminaMult = this._game ? this._game.getDifficultyMultiplier('staminaDrainMult') : 1.0;
        this.stamina -= Math.round(CONFIG.PLAYER.DODGE_COST * staminaMult);
        this._invincible = true;
        dodged = true;
      } else if (!isMoving) {
        this.state = S.BLOCK;
      }
    }

    // Hazard check
    if (Collision.overlapsTileType(this, tileMap, CONFIG.TILES.HAZARD)) {
      this.takeDamage(1, -this.facing, audio, particles);
    }

    // Exit check (handled by Game.js)
    // Checkpoint check (handled by Game.js)

    return { attackHitbox, died: false, wallJumped, dodged };
  }

  /**
   * Check if player overlaps a tile type.
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {number} tileType
   * @returns {boolean}
   */
  overlapsTile(tileMap, tileType) {
    return Collision.overlapsTileType(this, tileMap, tileType);
  }

  /**
   * Render player.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    if (this.state === S.DEAD && this._deathTimer <= 0) return;
    SpriteRenderer.drawPlayer(
      ctx,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.facing,
      this.state,
      this.frame,
      this._invincible
    );
  }
}
