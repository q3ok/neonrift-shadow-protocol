/**
 * @fileoverview Collision detection — AABB, tile-based collision, pushback resolution
 */

import { CONFIG } from '../data/config.js';

/**
 * @typedef {Object} CollisionResult
 * @property {boolean} top
 * @property {boolean} bottom
 * @property {boolean} left
 * @property {boolean} right
 */

export class Collision {
  /**
   * AABB overlap check between two rectangles.
   * @param {number} ax
   * @param {number} ay
   * @param {number} aw
   * @param {number} ah
   * @param {number} bx
   * @param {number} by
   * @param {number} bw
   * @param {number} bh
   * @returns {boolean}
   */
  static aabb(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  /**
   * Resolve entity movement against tilemap.
   * Moves in X then Y separately, resolving collisions.
   * @param {{x:number, y:number, width:number, height:number, vx:number, vy:number}} entity
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @returns {CollisionResult}
   */
  static resolveWithTilemap(entity, tileMap) {
    const result = { top: false, bottom: false, left: false, right: false };
    const ts = CONFIG.TILE_SIZE;

    // Move X
    entity.x += entity.vx;
    const xTiles = Collision._getOverlappingTiles(entity, tileMap);
    for (const t of xTiles) {
      if (Collision._isSolid(t.type)) {
        if (entity.vx > 0) {
          entity.x = t.col * ts - entity.width;
          result.right = true;
        } else if (entity.vx < 0) {
          entity.x = (t.col + 1) * ts;
          result.left = true;
        }
        entity.vx = 0;
      }
    }

    // Move Y
    entity.y += entity.vy;
    const yTiles = Collision._getOverlappingTiles(entity, tileMap);
    for (const t of yTiles) {
      const isPlatform = t.type === CONFIG.TILES.PLATFORM;
      if (Collision._isSolid(t.type) || isPlatform) {
        if (isPlatform) {
          // One-way platform: only collide if moving down and feet were above platform
          const entityBottom = entity.y + entity.height;
          const tileTop = t.row * ts;
          if (entity.vy > 0 && entityBottom - entity.vy <= tileTop + 2) {
            entity.y = tileTop - entity.height;
            entity.vy = 0;
            result.bottom = true;
          }
        } else {
          if (entity.vy > 0) {
            entity.y = t.row * ts - entity.height;
            result.bottom = true;
          } else if (entity.vy < 0) {
            entity.y = (t.row + 1) * ts;
            result.top = true;
          }
          entity.vy = 0;
        }
      }
    }

    return result;
  }

  /**
   * Check if entity overlaps a specific tile type in the tilemap.
   * @param {{x:number, y:number, width:number, height:number}} entity
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {number} tileType
   * @returns {boolean}
   */
  static overlapsTileType(entity, tileMap, tileType) {
    const ts = CONFIG.TILE_SIZE;
    const left = Math.floor(entity.x / ts);
    const right = Math.floor((entity.x + entity.width - 1) / ts);
    const top = Math.floor(entity.y / ts);
    const bottom = Math.floor((entity.y + entity.height - 1) / ts);

    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        if (tileMap.getTile(col, row) === tileType) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Check adjacent tiles for ledge grab.
   * @param {{x:number, y:number, width:number, height:number}} entity
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @param {number} facing 1 = right, -1 = left
   * @returns {{col:number, row:number}|null}
   */
  static checkLedge(entity, tileMap, facing) {
    const ts = CONFIG.TILE_SIZE;
    const checkCol = facing > 0
      ? Math.floor((entity.x + entity.width + 2) / ts)
      : Math.floor((entity.x - 2) / ts);
    const headRow = Math.floor(entity.y / ts);
    const bodyRow = Math.floor((entity.y + entity.height * 0.5) / ts);

    // Check: wall/solid next to body, but empty or ledge at head level
    const bodyTile = tileMap.getTile(checkCol, bodyRow);
    const headTile = tileMap.getTile(checkCol, headRow);

    if (
      (bodyTile === CONFIG.TILES.WALL || bodyTile === CONFIG.TILES.GROUND || bodyTile === CONFIG.TILES.LEDGE) &&
      (headTile === CONFIG.TILES.EMPTY || headTile === CONFIG.TILES.LEDGE)
    ) {
      return { col: checkCol, row: bodyRow };
    }
    return null;
  }

  /**
   * Get tiles overlapping with entity AABB.
   * @param {{x:number, y:number, width:number, height:number}} entity
   * @param {import('../level/TileMap.js').TileMap} tileMap
   * @returns {Array<{col:number,row:number,type:number}>}
   */
  static _getOverlappingTiles(entity, tileMap) {
    const ts = CONFIG.TILE_SIZE;
    const results = [];
    const left = Math.floor(entity.x / ts);
    const right = Math.floor((entity.x + entity.width - 1) / ts);
    const top = Math.floor(entity.y / ts);
    const bottom = Math.floor((entity.y + entity.height - 1) / ts);

    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const type = tileMap.getTile(col, row);
        if (type !== CONFIG.TILES.EMPTY && type !== CONFIG.TILES.DECORATION) {
          results.push({ col, row, type });
        }
      }
    }
    return results;
  }

  /**
   * Check if a tile type is solid (blocks movement).
   * @param {number} type
   * @returns {boolean}
   */
  static _isSolid(type) {
    return type === CONFIG.TILES.GROUND || type === CONFIG.TILES.WALL;
  }
}
