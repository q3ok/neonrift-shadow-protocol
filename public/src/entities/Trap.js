/**
 * @fileoverview Base trap class
 */

export class Trap {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {number} damage
   */
  constructor(x, y, width, height, damage = 1) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.damage = damage;
    this.active = true;
    this.frame = 0;
  }

  /**
   * AABB overlap check helper.
   * @param {{x:number,y:number,width:number,height:number}} rect
   * @returns {boolean}
   */
  _overlapsRect(rect) {
    return (
      this.x < rect.x + rect.width &&
      this.x + this.width > rect.x &&
      this.y < rect.y + rect.height &&
      this.y + this.height > rect.y
    );
  }

  /**
   * Check if trap damages the player.
   * @param {{x:number,y:number,width:number,height:number}} player
   * @returns {boolean}
   */
  damagesPlayer(player) {
    return false; // Override in subclass
  }

  /**
   * Check if trap damages an entity (enemy).
   * @param {{x:number,y:number,width:number,height:number}} entity
   * @returns {boolean}
   */
  damagesEntity(entity) {
    return false; // Override in subclass
  }

  /**
   * Update trap state.
   */
  update() {
    this.frame++;
  }

  /**
   * Render trap.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} camX
   * @param {number} camY
   */
  render(ctx, camX, camY) {
    // Override in subclass
  }
}
