/**
 * Shayde — Boot Scene
 *
 * The very first scene. Runs before anything else to:
 *   1. Set the background color
 *   2. Create a minimal "logo" graphic in code (no external assets needed)
 *   3. Immediately transition to PreloadScene
 */

import Phaser from 'phaser';
import { COLOR_BACKGROUND } from 'shayde-shared';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Nothing to load from disk — we generate everything in code
  }

  create() {
    // Set the dark background color
    this.cameras.main.setBackgroundColor(COLOR_BACKGROUND);

    // Hide the HTML loading screen after a short splash delay
    const htmlLoader = document.getElementById('loading-screen');
    if (htmlLoader) {
      setTimeout(() => {
        htmlLoader.classList.add('hidden');
        // Remove from DOM after fade
        setTimeout(() => htmlLoader.remove(), 600);
      }, 2500);
    }

    // Transition immediately to the preload scene
    this.scene.start('PreloadScene');
  }
}
