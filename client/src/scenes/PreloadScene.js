/**
 * Shayde — Preload Scene
 */

import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BACKGROUND,
  TILE_WIDTH,
  TILE_HEIGHT,
  TILE_HALF_WIDTH,
  TILE_HALF_HEIGHT
} from 'shayde-shared';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload() {
    this.cameras.main.setBackgroundColor(COLOR_BACKGROUND);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const loadingText = this.add.text(cx, cy - 50, 'LOADING...', {
      fontFamily: 'Creepster, cursive',
      fontSize: '28px',
      color: '#eaeaea',
      letterSpacing: 4,
    }).setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0x1a1a24, 1);
    barBg.fillRoundedRect(cx - 200, cy - 8, 400, 16, 4);

    const barFill = this.add.graphics();

    const percentText = this.add.text(cx, cy + 30, '0%', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#555',
    }).setOrigin(0.5);

    this.load.on('progress', (value) => {
      barFill.clear();
      barFill.fillStyle(0xaad4ff, 1);
      barFill.fillRoundedRect(cx - 198, cy - 6, 396 * value, 12, 3);
      percentText.setText(`${Math.round(value * 100)}%`);
    });

    this.load.on('complete', () => {
      loadingText.setText('READY');
      percentText.destroy();
    });

    // Load the Vampire Lair Spritesheets
    // TidyTiles: 512x768, 4 cols x 6 rows = 24 frames. These are FLAT diamond floor tiles.
    //   Row 0 (frames 0-3): Dark/black   Row 1 (frames 4-7): Gray
    //   Row 2 (frames 8-11): Dark red     Row 3 (frames 12-15): Rose
    //   Row 4 (frames 16-19): Navy        Row 5 (frames 20-23): Purple
    this.load.spritesheet('tidy_tiles', 'assets/sprites/TidyTiles.png', { frameWidth: 128, frameHeight: 128 });

    // StoneWalls: 512x768, 4 cols x 3 rows = 12 frames.
    //   Each row is a color: 0=dark, 1=red, 2=blue
    //   Each column is an orientation: 0=left-face, 1=right-face, 2=archway, 3=pillar
    this.load.spritesheet('stone_walls', 'assets/sprites/StoneWalls.png', { frameWidth: 128, frameHeight: 256 });

    // Props
    this.load.spritesheet('candles', 'assets/sprites/Candles.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('coffins', 'assets/sprites/Coffins.png', { frameWidth: 128, frameHeight: 256 });

    // Load tilemap JSON (may not exist yet, that's OK)
    this.load.json('facility_test', 'assets/tilemaps/facility_test.json');

    this.load.on('loaderror', (file) => {
      console.warn(`[Preload] Optional asset not found: ${file.key} — will use fallback`);
    });
  }

  create() {
    // Generate high fidelity procedural assets
    this._generateProceduralAssets();

    this.time.delayedCall(400, () => {
      this.scene.start('MainMenuScene');
    });
  }

  _generateProceduralAssets() {
    // ─── High Fidelity Player Character (32x48) ─────────────
    // Tweaked to look like a red gothic cultist/survivor instead of a sci-fi space drone
    this._generateTexture('player_base', 32, 48, (gfx) => {
      // Shadow (drawn at base)
      gfx.fillStyle(0x000000, 0.7);
      gfx.fillEllipse(16, 44, 18, 8);
      
      // Main Body (Dark Red Robes)
      gfx.fillStyle(0x5a1818, 1);
      gfx.fillRoundedRect(6, 12, 20, 32, 6);
      
      // Shoulders/Hood
      gfx.fillStyle(0x3a0f0f, 1);
      gfx.fillRoundedRect(4, 10, 24, 16, 8);

      // Face/Mask (Dark void)
      gfx.fillStyle(0x0a0a0a, 1);
      gfx.fillCircle(16, 12, 6);
      
      // Glowing Eyes
      gfx.fillStyle(0xff4444, 1);
      gfx.fillCircle(14, 12, 1.5);
      gfx.fillCircle(18, 12, 1.5);
    });
  }

  _generateTexture(key, width, height, drawFn) {
    if (this.textures.exists(key)) return;
    const gfx = this.add.graphics();
    drawFn(gfx);
    gfx.generateTexture(key, width, height);
    gfx.destroy();
  }
}
