/**
 * @fileoverview Keyboard input handler for NEONRIFT
 * Tracks keydown/keyup states, provides isKeyDown and isKeyPressed (single-frame)
 */

export class Input {
  constructor() {
    /** @type {Set<string>} Currently held keys */
    this._held = new Set();
    /** @type {Set<string>} Keys pressed this frame (single-frame) */
    this._pressed = new Set();
    /** @type {Set<string>} Keys released this frame */
    this._released = new Set();
    /** @type {Set<string>} Buffer for presses between updates */
    this._pressBuffer = new Set();
    /** @type {Set<string>} Buffer for releases between updates */
    this._releaseBuffer = new Set();

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  /**
   * Game-relevant key codes that should have default behavior prevented.
   * @type {Set<string>}
   */
  static _GAME_KEYS = new Set([
    'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
    ' ', 'w', 'a', 's', 'd', 'z', 'x', 'c',
    'enter', 'escape'
  ]);

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (Input._GAME_KEYS.has(key)) {
      e.preventDefault();
    }
    if (!this._held.has(key)) {
      this._pressBuffer.add(key);
    }
    this._held.add(key);
  }

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyUp(e) {
    const key = e.key.toLowerCase();
    if (Input._GAME_KEYS.has(key)) {
      e.preventDefault();
    }
    this._held.delete(key);
    this._releaseBuffer.add(key);
  }

  /**
   * Call at the start of each frame to update pressed/released sets.
   */
  update() {
    this._pressed.clear();
    this._released.clear();
    for (const key of this._pressBuffer) {
      this._pressed.add(key);
    }
    for (const key of this._releaseBuffer) {
      this._released.add(key);
    }
    this._pressBuffer.clear();
    this._releaseBuffer.clear();
  }

  /**
   * Check if a key is currently held down.
   * @param {string} key
   * @returns {boolean}
   */
  isKeyDown(key) {
    return this._held.has(key.toLowerCase());
  }

  /**
   * Check if a key was just pressed this frame (single-frame).
   * @param {string} key
   * @returns {boolean}
   */
  isKeyPressed(key) {
    return this._pressed.has(key.toLowerCase());
  }

  /**
   * Check if a key was just released this frame.
   * @param {string} key
   * @returns {boolean}
   */
  isKeyReleased(key) {
    return this._released.has(key.toLowerCase());
  }

  /**
   * Check if any movement left key is held.
   * @returns {boolean}
   */
  get left() {
    return this.isKeyDown('arrowleft') || this.isKeyDown('a');
  }

  /**
   * Check if any movement right key is held.
   * @returns {boolean}
   */
  get right() {
    return this.isKeyDown('arrowright') || this.isKeyDown('d');
  }

  /**
   * Check if any movement up key is held.
   * @returns {boolean}
   */
  get up() {
    return this.isKeyDown('arrowup') || this.isKeyDown('w');
  }

  /**
   * Check if any movement down key is held.
   * @returns {boolean}
   */
  get down() {
    return this.isKeyDown('arrowdown') || this.isKeyDown('s');
  }

  /**
   * Check if jump was pressed this frame.
   * @returns {boolean}
   */
  get jumpPressed() {
    return this.isKeyPressed(' ');
  }

  /**
   * Check if jump is held.
   * @returns {boolean}
   */
  get jumpHeld() {
    return this.isKeyDown(' ');
  }

  /**
   * Check if light attack pressed.
   * @returns {boolean}
   */
  get attackLight() {
    return this.isKeyPressed('z');
  }

  /**
   * Check if heavy attack pressed.
   * @returns {boolean}
   */
  get attackHeavy() {
    return this.isKeyPressed('x');
  }

  /**
   * Check if dodge pressed.
   * @returns {boolean}
   */
  get dodge() {
    return this.isKeyPressed('c');
  }

  /**
   * Check if escape pressed.
   * @returns {boolean}
   */
  get escape() {
    return this.isKeyPressed('escape');
  }

  /**
   * Check if enter pressed.
   * @returns {boolean}
   */
  get enter() {
    return this.isKeyPressed('enter');
  }

  /**
   * Check if ghost toggle key (G) was pressed this frame.
   * @returns {boolean}
   */
  get ghostToggle() {
    return this.isKeyPressed('g');
  }

  /**
   * Convert current input state to an 8-bit bitmask for replay recording.
   * Bit layout: 0=left, 1=right, 2=up, 3=down, 4=jump, 5=attackLight, 6=attackHeavy, 7=dodge
   * @returns {number} 0–255
   */
  toBitmask() {
    let mask = 0;
    if (this.left) mask |= 1;
    if (this.right) mask |= 2;
    if (this.up) mask |= 4;
    if (this.down) mask |= 8;
    if (this.jumpHeld) mask |= 16;
    if (this.attackLight) mask |= 32;
    if (this.attackHeavy) mask |= 64;
    if (this.dodge) mask |= 128;
    return mask;
  }

  /**
   * Destroy and remove event listeners.
   */
  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
