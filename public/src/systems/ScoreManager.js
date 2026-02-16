/**
 * @fileoverview Score tracking and management
 */

export class ScoreManager {
  constructor() {
    this.score = 0;
    this.highScore = 0;
    this._loadHighScore();
  }

  _loadHighScore() {
    try {
      const hs = localStorage.getItem('neonrift_highscore');
      if (hs) this.highScore = parseInt(hs, 10);
    } catch (e) { /* ignore */ }
  }

  /**
   * Add points to score.
   * @param {number} points
   */
  add(points) {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try {
        localStorage.setItem('neonrift_highscore', this.highScore.toString());
      } catch (e) { /* ignore */ }
    }
  }

  /**
   * Reset score (new game).
   */
  reset() {
    this.score = 0;
  }
}
