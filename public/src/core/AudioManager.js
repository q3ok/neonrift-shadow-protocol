/**
 * @fileoverview Web Audio API procedural sound generation — no external audio files
 */

export class AudioManager {
  constructor() {
    /** @type {AudioContext|null} */
    this.ctx = null;
    /** @type {GainNode|null} */
    this.masterGain = null;
    /** @type {number} Volume 0-1 */
    this.volume = 0.3;
    /** @type {boolean} */
    this.muted = false;
    /** @type {OscillatorNode|null} */
    this._bgmOsc = null;
    /** @type {GainNode|null} */
    this._bgmGain = null;
    this._initialized = false;
  }

  /**
   * Initialize audio context (call after user interaction).
   */
  init() {
    if (this._initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
      this._initialized = true;
    } catch (e) {
      console.warn('Web Audio not available:', e);
    }
  }

  /**
   * Set master volume.
   * @param {number} v 0-1
   */
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
  }

  /**
   * Toggle mute.
   */
  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
  }

  /**
   * Play a simple tone.
   * @param {number} freq Frequency in Hz
   * @param {number} duration Duration in seconds
   * @param {string} type Oscillator type
   * @param {number} [vol=0.3] Volume
   */
  _playTone(freq, duration, type = 'square', vol = 0.3) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }

  /**
   * Play a frequency sweep.
   * @param {number} startFreq
   * @param {number} endFreq
   * @param {number} duration
   * @param {string} type
   * @param {number} vol
   */
  _playSweep(startFreq, endFreq, duration, type = 'square', vol = 0.2) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }

  /** Play jump sound — short rising tone */
  playJump() {
    this._playSweep(200, 600, 0.15, 'square', 0.15);
  }

  /** Play landing sound — low thud */
  playLand() {
    this._playTone(80, 0.1, 'sine', 0.2);
  }

  /** Play attack swoosh */
  playAttack() {
    this._playSweep(400, 100, 0.12, 'sawtooth', 0.15);
  }

  /** Play enemy hit impact */
  playHitEnemy() {
    this._playTone(150, 0.15, 'square', 0.25);
    this._playTone(100, 0.1, 'sine', 0.2);
  }

  /** Play player hurt */
  playHurt() {
    this._playSweep(300, 80, 0.2, 'sawtooth', 0.25);
  }

  /** Play shard collect — sparkle chime */
  playCollect() {
    this._playTone(800, 0.08, 'square', 0.1);
    setTimeout(() => this._playTone(1200, 0.1, 'square', 0.1), 60);
    setTimeout(() => this._playTone(1600, 0.15, 'square', 0.1), 120);
  }

  /** Play menu select click */
  playMenuSelect() {
    this._playTone(600, 0.05, 'square', 0.15);
  }

  /** Play menu move */
  playMenuMove() {
    this._playTone(400, 0.03, 'square', 0.1);
  }

  /** Play checkpoint reached */
  playCheckpoint() {
    this._playTone(523, 0.15, 'sine', 0.2);
    setTimeout(() => this._playTone(659, 0.15, 'sine', 0.2), 150);
    setTimeout(() => this._playTone(784, 0.2, 'sine', 0.2), 300);
  }

  /** Play death sound */
  playDeath() {
    this._playSweep(400, 50, 0.5, 'sawtooth', 0.3);
  }

  /** Play level complete */
  playLevelComplete() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => {
      setTimeout(() => this._playTone(n, 0.2, 'square', 0.15), i * 150);
    });
  }

  /**
   * Start ambient background music drone.
   */
  startBGM() {
    if (!this.ctx || !this.masterGain || this._bgmOsc) return;
    this._bgmGain = this.ctx.createGain();
    this._bgmGain.gain.value = 0.04;
    this._bgmGain.connect(this.masterGain);

    // Base drone
    this._bgmOsc = this.ctx.createOscillator();
    this._bgmOsc.type = 'sine';
    this._bgmOsc.frequency.value = 55;
    this._bgmOsc.connect(this._bgmGain);
    this._bgmOsc.start();

    // Second harmonic
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.5;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.02;
    osc2.connect(g2);
    g2.connect(this.masterGain);
    osc2.start();
    this._bgmOsc2 = osc2;
    this._bgmGain2 = g2;
  }

  /**
   * Stop background music.
   */
  stopBGM() {
    try {
      if (this._bgmOsc) { this._bgmOsc.stop(); this._bgmOsc = null; }
      if (this._bgmOsc2) { this._bgmOsc2.stop(); this._bgmOsc2 = null; }
    } catch (e) { /* already stopped */ }
  }
}
