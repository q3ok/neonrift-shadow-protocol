/**
 * @fileoverview Entry point for NEONRIFT: SHADOW PROTOCOL
 */

import { Game } from './core/Game.js';

// Wait for DOM ready
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Canvas element #gameCanvas not found');
    return;
  }

  const game = new Game(canvas);
  game.start();

  // Expose for debugging
  window.__neonrift = game;
});
