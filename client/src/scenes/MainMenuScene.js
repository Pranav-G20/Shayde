/**
 * Shayde — Main Menu Scene
 *
 * Dark, atmospheric main menu with:
 *   - Title 'SHAYDE' in horror font
 *   - Subtitle
 *   - Interactive text buttons with hover effects
 *   - Animated particle dust / fog in the background
 */

import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BACKGROUND,
} from 'shayde-shared';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor(COLOR_BACKGROUND);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // ─── Atmospheric background particles (dust/fog) ────
    this._createAtmosphere();

    // ─── Subtle gradient overlay at top and bottom ──────
    const gradientTop = this.add.graphics();
    gradientTop.fillGradientStyle(0x0a0a0f, 0x0a0a0f, 0x0a0a0f, 0x0a0a0f, 1, 1, 0, 0);
    gradientTop.fillRect(0, 0, GAME_WIDTH, 120);
    gradientTop.setDepth(1);

    const gradientBot = this.add.graphics();
    gradientBot.fillGradientStyle(0x0a0a0f, 0x0a0a0f, 0x0a0a0f, 0x0a0a0f, 0, 0, 1, 1);
    gradientBot.fillRect(0, GAME_HEIGHT - 120, GAME_WIDTH, 120);
    gradientBot.setDepth(1);

    // ─── Title ──────────────────────────────────────────
    const title = this.add.text(cx, 180, 'SHAYDE', {
      fontFamily: 'Creepster, cursive',
      fontSize: '96px',
      color: '#eaeaea',
    }).setOrigin(0.5).setDepth(10);

    // Title glow pulse
    this.tweens.add({
      targets: title,
      alpha: { from: 0.75, to: 1 },
      duration: 2500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // ─── Subtitle ───────────────────────────────────────
    this.add.text(cx, 270, 'A Multiplayer Horror Experience', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      color: '#555555',
    }).setOrigin(0.5).setDepth(10);

    // ─── Menu separator line ────────────────────────────
    const sep = this.add.graphics().setDepth(10);
    sep.lineStyle(1, 0x333344, 0.5);
    sep.lineBetween(cx - 120, 320, cx + 120, 320);

    // ─── Menu buttons ───────────────────────────────────
    const buttonStartY = 370;
    const buttonSpacing = 55;

    this._createMenuButton(cx, buttonStartY, 'CREATE GAME', () => {
      this.scene.start('LobbyScene', { mode: 'create' });
    });

    this._createMenuButton(cx, buttonStartY + buttonSpacing, 'JOIN GAME', () => {
      this.scene.start('LobbyScene', { mode: 'join' });
    });

    this._createMenuButton(cx, buttonStartY + buttonSpacing * 2, 'HOW TO PLAY', () => {
      this.scene.start('HowToPlayScene');
    });

    // ─── Version text ───────────────────────────────────
    this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'v0.1.0 — Phase 1', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '11px',
      color: '#333',
    }).setOrigin(1, 1).setDepth(10);

    // ─── Fade in ────────────────────────────────────────
    this.cameras.main.fadeIn(800, 10, 10, 15);
  }

  /**
   * Create an interactive text button with hover and click effects.
   * @param {number} x - Center X
   * @param {number} y - Center Y
   * @param {string} label - Button text
   * @param {function} callback - Click handler
   */
  _createMenuButton(x, y, label, callback) {
    const btn = this.add.text(x, y, label, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '20px',
      color: '#888888',
    }).setOrigin(0.5).setDepth(10);

    btn.setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => {
      btn.setStyle({ color: '#eaeaea' });
      this.tweens.add({
        targets: btn,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 150,
        ease: 'Back.easeOut',
      });
    });

    btn.on('pointerout', () => {
      btn.setStyle({ color: '#888888' });
      this.tweens.add({
        targets: btn,
        scaleX: 1,
        scaleY: 1,
        duration: 150,
        ease: 'Back.easeOut',
      });
    });

    btn.on('pointerdown', () => {
      btn.setStyle({ color: '#aad4ff' });
      this.cameras.main.fadeOut(400, 10, 10, 15);
      this.cameras.main.once('camerafadeoutcomplete', callback);
    });

    return btn;
  }

  /**
   * Create floating dust/fog particles for atmosphere.
   */
  _createAtmosphere() {
    // Create a small dust particle texture
    if (!this.textures.exists('dust_particle')) {
      const gfx = this.add.graphics();
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(4, 4, 4);
      gfx.generateTexture('dust_particle', 8, 8);
      gfx.destroy();
    }

    // Spawn floating dust motes
    this.dustParticles = [];
    for (let i = 0; i < 40; i++) {
      const dust = this.add.image(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        'dust_particle'
      );
      dust.setAlpha(Phaser.Math.FloatBetween(0.02, 0.08));
      dust.setScale(Phaser.Math.FloatBetween(0.2, 0.8));
      dust.setDepth(0);
      dust.setBlendMode(Phaser.BlendModes.ADD);

      // Slow float animation
      const duration = Phaser.Math.Between(6000, 15000);
      this.tweens.add({
        targets: dust,
        x: dust.x + Phaser.Math.Between(-80, 80),
        y: dust.y + Phaser.Math.Between(-60, 60),
        alpha: Phaser.Math.FloatBetween(0.01, 0.06),
        duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.dustParticles.push(dust);
    }
  }

  /**
   * Show a temporary "How to Play" overlay.
   */
  _showHowToPlay() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Backdrop
    const backdrop = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85)
      .setDepth(100)
      .setInteractive();

    // Content
    const howToText = this.add.text(cx, cy - 100, 'HOW TO PLAY', {
      fontFamily: 'Creepster, cursive',
      fontSize: '42px',
      color: '#eaeaea',
    }).setOrigin(0.5).setDepth(101);

    const instructions = [
      'WASD / Arrow Keys — Move your character',
      'F — Toggle flashlight',
      'E — Interact with objects',
      'SPACE — Pick up items',
      '',
      'Find fuel cells and power the generators.',
      'Avoid the Shayde at all costs.',
      'Escape through the exit gate to survive.',
    ].join('\n');

    const instText = this.add.text(cx, cy + 20, instructions, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '15px',
      color: '#999',
      lineSpacing: 8,
      align: 'center',
    }).setOrigin(0.5).setDepth(101);

    const closeBtn = this.add.text(cx, cy + 180, '[ CLOSE ]', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      color: '#888',
      letterSpacing: 4,
    }).setOrigin(0.5).setDepth(101).setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => closeBtn.setStyle({ color: '#eaeaea' }));
    closeBtn.on('pointerout', () => closeBtn.setStyle({ color: '#888' }));
    closeBtn.on('pointerdown', () => {
      backdrop.destroy();
      howToText.destroy();
      instText.destroy();
      closeBtn.destroy();
    });
  }
}
