/**
 * @fileoverview Entity factory — creates entity instances from level data type strings
 */

import { SentinelDrone } from './SentinelDrone.js';
import { HoverDrone } from './HoverDrone.js';
import { EnforcerMech } from './EnforcerMech.js';
import { WardanFrame } from './WardanFrame.js';
import { AxiomCore } from './AxiomCore.js';
import { LaserTrap } from './LaserTrap.js';
import { SpikeTrap } from './SpikeTrap.js';
import { DataShard } from './DataShard.js';
import { HealthPack } from './HealthPack.js';
import { LifeShard } from './LifeShard.js';

export class EntityFactory {
  /**
   * Create an enemy from level data.
   * @param {Object} data Enemy data from level definition
   * @returns {import('./Enemy.js').Enemy|null}
   */
  static createEnemy(data) {
    switch (data.type) {
      case 'sentinel':
        return new SentinelDrone(data.x, data.y, data.patrolLeft, data.patrolRight);
      case 'hover':
        return new HoverDrone(data.x, data.y, data.patrolLeft, data.patrolRight);
      case 'enforcer':
        return new EnforcerMech(data.x, data.y, data.patrolLeft, data.patrolRight);
      case 'wardan':
        return new WardanFrame(data.x, data.y);
      case 'axiom':
        return new AxiomCore(data.x, data.y);
      default:
        console.warn(`Unknown enemy type: ${data.type}`);
        return null;
    }
  }

  /**
   * Create a trap from level data.
   * @param {Object} data Trap data from level definition
   * @returns {import('./Trap.js').Trap|null}
   */
  static createTrap(data) {
    switch (data.type) {
      case 'laser':
        return new LaserTrap(data.x1, data.y1, data.x2, data.y2, data.onTime, data.offTime);
      case 'spike':
        return new SpikeTrap(data.x, data.y, data.onTime, data.offTime);
      default:
        console.warn(`Unknown trap type: ${data.type}`);
        return null;
    }
  }

  /**
   * Create a data shard from level data.
   * @param {Object} data Shard data
   * @returns {DataShard}
   */
  static createShard(data) {
    return new DataShard(data.x, data.y, data.id);
  }

  /**
   * Create a health pack from level data.
   * @param {Object} data Health pack data
   * @returns {HealthPack}
   */
  static createHealthPack(data) {
    return new HealthPack(data.x, data.y);
  }

  /**
   * Create a life shard from level data.
   * @param {Object} data Life shard data with {x, y, id}
   * @returns {LifeShard}
   */
  static createLifeShard(data) {
    return new LifeShard(data.x, data.y, data.id);
  }
}
