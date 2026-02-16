/**
 * @fileoverview Procedural sprite rendering using canvas primitives
 */

import { CONFIG } from '../data/config.js';

export class SpriteRenderer {
  /**
   * Draw the player character procedurally.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state Player state
   * @param {number} frame Animation frame counter
   * @param {boolean} invincible Flashing state
   */
  static drawPlayer(ctx, x, y, facing, state, frame, invincible) {
    if (invincible && Math.floor(frame / 3) % 2 === 0) return;

    const w = CONFIG.PLAYER.WIDTH;
    const h = CONFIG.PLAYER.HEIGHT;

    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(facing, 1);
    ctx.translate(-w / 2, 0);

    // Body (dark outfit)
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(6, 12, 20, 28);

    // Head
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(8, 0, 16, 14);

    // Visor/eye (magenta)
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(18, 4, 6, 4);

    // Visor glow
    ctx.fillStyle = 'rgba(255,45,123,0.3)';
    ctx.fillRect(16, 2, 10, 8);

    // Cyan accent lines on arms
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.fillRect(4, 16, 2, 12);   // left arm accent
    ctx.fillRect(26, 16, 2, 12);  // right arm accent

    // Legs
    ctx.fillStyle = '#1a1a2e';
    const legOffset = (state === 'RUN') ? Math.sin(frame * 0.4) * 4 : 0;
    ctx.fillRect(8, 40, 6, 8 + legOffset);
    ctx.fillRect(18, 40, 6, 8 - legOffset);

    // Leg cyan accents
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.fillRect(8, 44, 2, 2);
    ctx.fillRect(22, 44, 2, 2);

    // Katana on back (amber)
    if (state !== 'ATTACK_LIGHT' && state !== 'ATTACK_HEAVY') {
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(2, 4, 2, 32);
      // Handle
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(2, 28, 2, 8);
    }

    // Attack slash visual
    if (state === 'ATTACK_LIGHT' || state === 'ATTACK_HEAVY') {
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      const slashLen = state === 'ATTACK_HEAVY' ? 40 : 28;
      ctx.fillRect(24, 8, slashLen, 2);
      ctx.fillRect(24 + slashLen - 4, 4, 4, 10);

      // Slash effect
      ctx.fillStyle = 'rgba(255,170,0,0.3)';
      ctx.fillRect(24, 4, slashLen, 10);
    }

    // Block stance
    if (state === 'BLOCK') {
      ctx.fillStyle = CONFIG.COLORS.AMBER;
      ctx.fillRect(24, 8, 4, 24);
    }

    // Dodge visual — afterimage
    if (state === 'DODGE') {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = CONFIG.COLORS.CYAN;
      ctx.fillRect(6, 0, 20, 48);
      ctx.globalAlpha = 1;
    }

    // Breathing animation for IDLE
    if (state === 'IDLE') {
      const breathe = Math.sin(frame * 0.08) * 1.0;
      ctx.fillStyle = 'rgba(0,240,255,0.15)';
      ctx.fillRect(10, 16 + breathe, 12, 4);
    }

    ctx.restore();
  }

  /**
   * Draw sentinel drone enemy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state Enemy state
   * @param {number} frame Animation frame counter
   * @param {boolean} hurt Flash when hurt
   */
  static drawSentinelDrone(ctx, x, y, facing, state, frame, hurt) {
    const w = 28;
    const h = 40;

    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + w / 2, y);
    ctx.scale(facing, 1);
    ctx.translate(-w / 2, 0);

    // Body (dark red)
    ctx.fillStyle = '#2e1a1a';
    ctx.fillRect(4, 8, 20, 24);

    // Head
    ctx.fillStyle = '#2e1a1a';
    ctx.fillRect(6, 0, 16, 10);

    // Visor (red glow)
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(16, 2, 6, 4);

    // Glow
    ctx.fillStyle = 'rgba(255,51,51,0.3)';
    ctx.fillRect(14, 0, 10, 8);

    // Red accents
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(2, 12, 2, 10);
    ctx.fillRect(24, 12, 2, 10);

    // Legs
    ctx.fillStyle = '#2e1a1a';
    const legOff = state === 'CHASE' ? Math.sin(frame * 0.5) * 4 : 0;
    ctx.fillRect(6, 32, 6, 8 + legOff);
    ctx.fillRect(16, 32, 6, 8 - legOff);

    // Attack weapon
    if (state === 'ATTACK') {
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(22, 12, 16, 2);
      ctx.fillStyle = 'rgba(255,51,51,0.3)';
      ctx.fillRect(22, 8, 16, 10);
    }

    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw data shard collectible.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} frame
   */
  static drawDataShard(ctx, x, y, frame) {
    const bob = Math.sin(frame * 0.08) * 4;
    const cy = y + bob;

    // Glow
    ctx.fillStyle = 'rgba(0,240,255,0.15)';
    ctx.fillRect(x - 4, cy - 4, 24, 24);

    // Diamond shape
    ctx.fillStyle = CONFIG.COLORS.CYAN;
    ctx.beginPath();
    ctx.moveTo(x + 8, cy);
    ctx.lineTo(x + 16, cy + 8);
    ctx.lineTo(x + 8, cy + 16);
    ctx.lineTo(x, cy + 8);
    ctx.closePath();
    ctx.fill();

    // Center highlight
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 6, cy + 6, 4, 4);
  }

  /**
   * Draw health pack.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} frame
   */
  static drawHealthPack(ctx, x, y, frame) {
    const pulse = Math.sin(frame * 0.1) * 0.15 + 0.85;

    // Glow
    ctx.fillStyle = `rgba(51,255,102,${0.15 * pulse})`;
    ctx.fillRect(x - 2, y - 2, 20, 20);

    // Box
    ctx.fillStyle = '#1a2e1a';
    ctx.fillRect(x, y, 16, 16);

    // Cross
    ctx.fillStyle = CONFIG.COLORS.GREEN;
    ctx.fillRect(x + 6, y + 2, 4, 12);
    ctx.fillRect(x + 2, y + 6, 12, 4);
  }

  /**
   * Draw laser beam.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x1 Start X
   * @param {number} y1 Start Y
   * @param {number} x2 End X
   * @param {number} y2 End Y
   * @param {boolean} active Whether laser is on
   * @param {number} frame
   */
  static drawLaser(ctx, x1, y1, x2, y2, active, frame) {
    if (!active) {
      // Inactive — dim indicator
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = CONFIG.COLORS.RED;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      return;
    }

    // Glow
    ctx.save();
    ctx.shadowBlur = 16;
    ctx.shadowColor = CONFIG.COLORS.MAGENTA;
    ctx.strokeStyle = CONFIG.COLORS.MAGENTA;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();

    // Core beam
    ctx.strokeStyle = CONFIG.COLORS.RED;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  /**
   * Draw spikes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {boolean} extended Whether spikes are up
   * @param {number} frame
   */
  static drawSpikes(ctx, x, y, extended, frame) {
    const ts = CONFIG.TILE_SIZE;

    // Base
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(x, y + ts - 8, ts, 8);

    if (extended) {
      // Spikes
      for (let i = 0; i < 4; i++) {
        const sx = x + 2 + i * 8;
        ctx.fillStyle = '#666688';
        ctx.beginPath();
        ctx.moveTo(sx, y + ts - 8);
        ctx.lineTo(sx + 4, y + 4);
        ctx.lineTo(sx + 8, y + ts - 8);
        ctx.closePath();
        ctx.fill();

        // Red tips
        ctx.fillStyle = CONFIG.COLORS.RED;
        ctx.fillRect(sx + 2, y + 4, 4, 4);
      }
    }
  }

  /**
   * Draw hover drone — small flying drone.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing 1=right, -1=left
   * @param {string} state
   * @param {number} frame
   * @param {boolean} hurt
   */
  static drawHoverDrone(ctx, x, y, facing, state, frame, hurt) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 12, y);
    ctx.scale(facing, 1);
    ctx.translate(-12, 0);

    // Body (magenta)
    ctx.fillStyle = '#8b1a4a';
    ctx.fillRect(2, 4, 20, 10);

    // Canopy
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(6, 0, 12, 6);

    // Eye/sensor
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 6, 4, 4);

    // Wings
    ctx.fillStyle = '#5a1a3a';
    ctx.fillRect(0, 6, 4, 2);
    ctx.fillRect(20, 6, 4, 2);

    // Cyan propulsion glow underneath
    const propPulse = Math.sin(frame * 0.3) * 0.2 + 0.8;
    ctx.fillStyle = `rgba(0,240,255,${0.6 * propPulse})`;
    ctx.fillRect(4, 14, 6, 4);
    ctx.fillRect(14, 14, 6, 4);

    // Propulsion trail
    ctx.fillStyle = `rgba(0,240,255,${0.3 * propPulse})`;
    ctx.fillRect(6, 18, 2, 2);
    ctx.fillRect(16, 18, 2, 2);

    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw projectile — energy bolt with trail.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} vx Velocity X (for trail direction)
   * @param {number} frame
   */
  static drawProjectile(ctx, x, y, vx, frame) {
    // Glow
    ctx.fillStyle = 'rgba(255,45,123,0.3)';
    ctx.fillRect(x - 4, y - 4, 20, 16);

    // Core
    ctx.fillStyle = CONFIG.COLORS.MAGENTA;
    ctx.fillRect(x, y, 12, 8);

    // Bright center
    ctx.fillStyle = '#ffaacc';
    ctx.fillRect(x + 2, y + 2, 8, 4);

    // Trail
    const trailDir = vx > 0 ? -1 : 1;
    ctx.fillStyle = 'rgba(255,45,123,0.4)';
    ctx.fillRect(x + (trailDir > 0 ? 12 : -6), y + 2, 6, 4);
    ctx.fillStyle = 'rgba(255,45,123,0.2)';
    ctx.fillRect(x + (trailDir > 0 ? 18 : -10), y + 2, 4, 4);
  }

  /**
   * Draw enforcer mech — large armored enemy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {boolean} hurt
   * @param {boolean} armorBroken
   * @param {number} windupTimer
   */
  static drawEnforcerMech(ctx, x, y, facing, state, frame, hurt, armorBroken, windupTimer) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 20, y);
    ctx.scale(facing, 1);
    ctx.translate(-20, 0);

    // Body (dark gray/brown, armored)
    ctx.fillStyle = armorBroken ? '#2a2020' : '#3a3030';
    ctx.fillRect(4, 12, 32, 32);

    // Head
    ctx.fillStyle = '#3a3030';
    ctx.fillRect(8, 0, 24, 16);

    // Visor (red)
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(24, 4, 8, 6);

    // Red glow
    ctx.fillStyle = 'rgba(255,51,51,0.4)';
    ctx.fillRect(22, 2, 12, 10);

    // Shoulder armor
    ctx.fillStyle = armorBroken ? '#1a1515' : '#4a3a3a';
    ctx.fillRect(0, 8, 8, 16);
    ctx.fillRect(32, 8, 8, 16);

    // Armor plates (if not broken)
    if (!armorBroken) {
      ctx.fillStyle = '#555544';
      ctx.fillRect(8, 16, 24, 4);
      ctx.fillRect(8, 28, 24, 4);
    }

    // Red accent lines
    ctx.fillStyle = CONFIG.COLORS.RED;
    ctx.fillRect(4, 36, 2, 8);
    ctx.fillRect(34, 36, 2, 8);

    // Legs
    ctx.fillStyle = '#2a2020';
    const legOff = state === 'CHASE' ? Math.sin(frame * 0.3) * 4 : 0;
    ctx.fillRect(6, 44, 10, 12 + legOff);
    ctx.fillRect(24, 44, 10, 12 - legOff);

    // Windup flash
    if (state === 'WINDUP' && windupTimer > 0) {
      const flash = Math.sin(windupTimer * 0.3) * 0.3 + 0.3;
      ctx.fillStyle = `rgba(255,51,51,${flash})`;
      ctx.fillRect(0, 0, 40, 56);
    }

    // Attack slam visual
    if (state === 'ATTACK') {
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(32, 16, 24, 6);
      ctx.fillStyle = 'rgba(255,51,51,0.3)';
      ctx.fillRect(32, 10, 24, 18);
    }

    if (state === 'DEAD') {
      ctx.globalAlpha = 0.5;
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Draw Warden Frame — Act 1 boss.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {number} phase 1-3
   * @param {string} action Current action
   * @param {number} actionTimer
   * @param {boolean} laserActive
   * @param {number} laserScreenY Laser Y in screen coords
   * @param {boolean} hurt
   */
  static drawWardanFrame(ctx, x, y, facing, state, frame, phase, action, actionTimer, laserActive, laserScreenY, hurt) {
    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.translate(x + 32, y);
    ctx.scale(facing, 1);
    ctx.translate(-32, 0);

    // Core color based on phase
    const coreColor = phase === 1 ? CONFIG.COLORS.CYAN
      : phase === 2 ? CONFIG.COLORS.MAGENTA
        : CONFIG.COLORS.RED;

    // Main body frame (dark metal)
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(8, 16, 48, 52);

    // Head / cockpit
    ctx.fillStyle = '#222238';
    ctx.fillRect(16, 0, 32, 20);

    // Visor
    ctx.fillStyle = coreColor;
    ctx.fillRect(36, 4, 12, 8);

    // Visor glow
    ctx.fillStyle = coreColor.replace(')', ',0.3)').replace('rgb', 'rgba');
    ctx.fillRect(32, 0, 20, 16);

    // Shoulder plates
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(0, 12, 12, 24);
    ctx.fillRect(52, 12, 12, 24);

    // Chest core (pulsing)
    const corePulse = Math.sin(frame * 0.1) * 0.2 + 0.8;
    ctx.fillStyle = coreColor;
    ctx.globalAlpha = corePulse;
    ctx.fillRect(24, 28, 16, 12);
    ctx.globalAlpha = 1;

    // Red accents
    ctx.fillStyle = '#660020';
    ctx.fillRect(8, 40, 48, 4);
    ctx.fillRect(8, 56, 48, 4);

    // Arms
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 32, 10, 28);
    ctx.fillRect(54, 32, 10, 28);

    // Legs
    ctx.fillStyle = '#161630';
    const legOff = action === 'CHARGE' ? Math.sin(frame * 0.4) * 6 : 0;
    ctx.fillRect(12, 68, 16, 12 + legOff);
    ctx.fillRect(36, 68, 16, 12 - legOff);

    // Phase-specific visuals
    if (phase >= 2) {
      // Energy lines on arms
      ctx.fillStyle = coreColor;
      ctx.fillRect(2, 36, 2, 16);
      ctx.fillRect(60, 36, 2, 16);
    }
    if (phase >= 3) {
      // Damage cracks
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(20, 20, 2, 12);
      ctx.fillRect(44, 24, 2, 16);
    }

    // Attack visuals
    if (action === 'MELEE' && actionTimer > 15 && actionTimer < 25) {
      ctx.fillStyle = coreColor;
      ctx.fillRect(56, 24, 32, 4);
      ctx.fillStyle = `rgba(255,45,123,0.3)`;
      ctx.fillRect(56, 16, 32, 20);
    }

    // Slam windup
    if (action === 'SLAM') {
      const slamFlash = Math.sin(frame * 0.5) * 0.3 + 0.3;
      ctx.fillStyle = `rgba(255,51,51,${slamFlash})`;
      ctx.fillRect(8, 16, 48, 52);
    }

    if (state === 'DEAD') {
      ctx.globalAlpha = 0.4;
    }

    ctx.restore();

    // Laser beam (drawn in world space, not entity-relative)
    if (laserActive) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = CONFIG.COLORS.RED;
      ctx.fillRect(0, laserScreenY - 6, CONFIG.WIDTH, 12);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = CONFIG.COLORS.MAGENTA;
      ctx.fillRect(0, laserScreenY - 2, CONFIG.WIDTH, 4);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  /**
   * Draw AXIOM Core — final boss.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Screen X
   * @param {number} y Screen Y
   * @param {number} facing
   * @param {string} state
   * @param {number} frame
   * @param {number} phase 1-4
   * @param {string} action
   * @param {number} actionTimer
   * @param {boolean} shieldActive
   * @param {boolean} teleporting
   * @param {boolean} hurt
   */
  static drawAxiomCore(ctx, x, y, facing, state, frame, phase, action, actionTimer, shieldActive, teleporting, hurt) {
    if (teleporting) {
      // Teleport shimmer
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = CONFIG.COLORS.CYAN;
      ctx.fillRect(x + 16, y + 16, 48, 64);
      ctx.globalAlpha = 1;
      return;
    }

    ctx.save();

    if (hurt && Math.floor(frame / 2) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Outer shell — geometric, breaks across phases
    const shellColor = phase <= 2 ? '#2a2a4e' : '#3a2020';

    // Energy field glow
    const fieldPulse = Math.sin(frame * 0.06) * 0.15 + 0.25;
    const fieldColor = phase <= 1 ? CONFIG.COLORS.CYAN
      : phase === 2 ? CONFIG.COLORS.MAGENTA
        : phase === 3 ? CONFIG.COLORS.RED
          : '#ff6600';

    ctx.fillStyle = fieldColor.replace(')', `,${fieldPulse})`).replace('rgb', 'rgba').replace('#', '');
    // Convert hex to rgba for glow
    ctx.fillStyle = `rgba(${phase <= 1 ? '0,240,255' : phase === 2 ? '255,45,123' : phase === 3 ? '255,51,51' : '255,102,0'},${fieldPulse})`;
    ctx.fillRect(x - 4, y - 4, 88, 104);

    // Outer shell plates
    ctx.fillStyle = shellColor;
    if (phase <= 2) {
      // Full shell
      ctx.fillRect(x, y, 80, 96);
    } else if (phase === 3) {
      // Partially broken shell
      ctx.fillRect(x, y, 80, 40);
      ctx.fillRect(x, y + 56, 80, 40);
      ctx.fillRect(x, y + 40, 20, 16);
      ctx.fillRect(x + 60, y + 40, 20, 16);
    } else {
      // Mostly broken, core exposed
      ctx.fillRect(x, y, 30, 30);
      ctx.fillRect(x + 50, y, 30, 30);
      ctx.fillRect(x, y + 66, 30, 30);
      ctx.fillRect(x + 50, y + 66, 30, 30);
    }

    // Inner core
    const corePulse = Math.sin(frame * 0.08) * 0.3 + 0.7;
    ctx.fillStyle = fieldColor;
    ctx.globalAlpha = corePulse;
    ctx.fillRect(x + 24, y + 32, 32, 32);
    ctx.globalAlpha = 1;

    // Core bright center
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 32, y + 40, 16, 16);

    // Eye / sensor
    ctx.fillStyle = fieldColor;
    ctx.fillRect(x + 28, y + 12, 24, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 32, y + 14, 16, 4);

    // Geometric accent lines
    ctx.fillStyle = fieldColor;
    ctx.fillRect(x + 4, y + 24, 4, 48);
    ctx.fillRect(x + 72, y + 24, 4, 48);

    // Shield effect
    if (shieldActive) {
      const shieldPulse = Math.sin(frame * 0.15) * 0.2 + 0.4;
      ctx.strokeStyle = `rgba(68,136,255,${shieldPulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 8, y - 8, 96, 112);
      ctx.fillStyle = `rgba(68,136,255,${shieldPulse * 0.3})`;
      ctx.fillRect(x - 8, y - 8, 96, 112);
    }

    // Laser grid visual
    if (action === 'LASER_GRID' && actionTimer > 0) {
      const lAlpha = 0.4 + Math.sin(frame * 0.2) * 0.2;
      ctx.globalAlpha = lAlpha;
      ctx.fillStyle = fieldColor;
      // Horizontal beam
      ctx.fillRect(0, y + 48 - 4, CONFIG.WIDTH, 8);
      // Vertical beam
      ctx.fillRect(x + 36, 0, 8, CONFIG.HEIGHT);
      ctx.globalAlpha = 1;
    }

    if (state === 'DEAD') {
      ctx.globalAlpha = 0.4;
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
