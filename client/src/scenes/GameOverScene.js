/**
 * Shayde — Game Over Scene
 *
 * Displayed when the player dies or the match ends.
 * Shows outcome text and navigation buttons.
 */

import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BACKGROUND,
} from 'shayde-shared';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(data) {
    this.cameras.main.setBackgroundColor(COLOR_BACKGROUND);
    this.cameras.main.fadeIn(600, 10, 10, 15);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const outcome = data?.outcome || 'defeat'; // 'victory' or 'defeat'

    // ─── Background atmosphere ──────────────────────────
    // Red-tinted vignette for defeat, green for victory
    const vignetteColor = outcome === 'victory' ? 0x0a2e0a : 0x2e0a0a;
    const vignette = this.add.graphics();
    vignette.fillStyle(vignetteColor, 0.3);
    vignette.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // ─── Title ──────────────────────────────────────────
    const titleText = outcome === 'victory' ? 'YOU ESCAPED' : 'GAME OVER';
    const titleColor = outcome === 'victory' ? '#2ecc71' : '#e74c3c';

    const title = this.add.text(cx, cy - 100, titleText, {
      fontFamily: 'Creepster, cursive',
      fontSize: '72px',
      color: titleColor,
      letterSpacing: 8,
    }).setOrigin(0.5);

    // Pulse animation
    this.tweens.add({
      targets: title,
      alpha: { from: 0.7, to: 1 },
      scaleX: { from: 0.98, to: 1.02 },
      scaleY: { from: 0.98, to: 1.02 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // ─── Subtitle ───────────────────────────────────────
    const subText = outcome === 'victory'
      ? 'You made it out alive... this time.'
      : 'The Shayde claimed another victim.';

    this.add.text(cx, cy - 20, subText, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      color: '#666',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    // ─── Stats placeholder ──────────────────────────────
    const stats = [
      `Survival Time: ${data?.survivalTime || '??:??'}`,
      `Generators Powered: ${data?.generators || 0}`,
      `Items Collected: ${data?.items || 0}`,
    ].join('\n');

    this.add.text(cx, cy + 50, stats, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#555',
      lineSpacing: 8,
      align: 'center',
    }).setOrigin(0.5);

    // ─── Buttons ────────────────────────────────────────
    this._createButton(cx, cy + 140, 'PLAY AGAIN', () => {
      this.cameras.main.fadeOut(400, 10, 10, 15);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    this._createButton(cx, cy + 195, 'MAIN MENU', () => {
      this.cameras.main.fadeOut(400, 10, 10, 15);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MainMenuScene');
      });
    });
  }

  /**
   * Create a hover-effect text button.
   */
  _createButton(x, y, label, callback) {
    const btn = this.add.text(x, y, label, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '20px',
      color: '#777',
      letterSpacing: 4,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => {
      btn.setStyle({ color: '#eaeaea' });
      this.tweens.add({ targets: btn, scaleX: 1.06, scaleY: 1.06, duration: 120, ease: 'Back.easeOut' });
    });
    btn.on('pointerout', () => {
      btn.setStyle({ color: '#777' });
      this.tweens.add({ targets: btn, scaleX: 1, scaleY: 1, duration: 120, ease: 'Back.easeOut' });
    });
    btn.on('pointerdown', callback);

    return btn;
  }
}
