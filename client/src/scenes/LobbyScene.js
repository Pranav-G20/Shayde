/**
 * Shayde — Lobby Scene
 *
 * Placeholder lobby for Phase 1. Shows:
 *   - "LOBBY — Coming in Phase 2" text
 *   - START GAME button → GameScene
 *   - BACK button → MainMenuScene
 *
 * In Phase 2 this will have room codes, player lists, ready states, etc.
 */

import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BACKGROUND,
} from 'shayde-shared';

export default class LobbyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LobbyScene' });
  }

  create(data) {
    this.cameras.main.setBackgroundColor(COLOR_BACKGROUND);
    this.cameras.main.fadeIn(400, 10, 10, 15);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const mode = data?.mode || 'create';

    // ─── Title ──────────────────────────────────────────
    this.add.text(cx, 140, 'LOBBY', {
      fontFamily: 'Creepster, cursive',
      fontSize: '52px',
      color: '#eaeaea',
      letterSpacing: 8,
    }).setOrigin(0.5);

    // ─── Coming soon notice ─────────────────────────────
    this.add.text(cx, 210, 'Multiplayer lobby coming in Phase 2', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#555',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // ─── Room info placeholder ──────────────────────────
    const roomPanel = this.add.graphics();
    roomPanel.fillStyle(0x111119, 0.8);
    roomPanel.fillRoundedRect(cx - 200, 260, 400, 200, 8);
    roomPanel.lineStyle(1, 0x222233, 0.5);
    roomPanel.strokeRoundedRect(cx - 200, 260, 400, 200, 8);

    this.add.text(cx, 290, `Mode: ${mode === 'create' ? 'Create Room' : 'Join Room'}`, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      color: '#888',
    }).setOrigin(0.5);

    this.add.text(cx, 325, 'Room Code: ------', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '18px',
      color: '#aad4ff',
      letterSpacing: 4,
    }).setOrigin(0.5);

    this.add.text(cx, 365, 'Players: 1 / 4', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#666',
    }).setOrigin(0.5);

    // Player slot
    this.add.text(cx, 410, '▸ You (Host)', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#aad4ff',
    }).setOrigin(0.5);

    // ─── Buttons ────────────────────────────────────────
    this._createButton(cx, 530, 'START GAME', () => {
      this.cameras.main.fadeOut(400, 10, 10, 15);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    this._createButton(cx, 590, 'BACK', () => {
      this.cameras.main.fadeOut(300, 10, 10, 15);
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
      fontSize: '18px',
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
