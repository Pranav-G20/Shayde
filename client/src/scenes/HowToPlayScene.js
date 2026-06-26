import Phaser from 'phaser';

export default class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super('HowToPlayScene');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    this.add.rectangle(0, 0, width, height, 0x0a0a0f).setOrigin(0, 0);

    // Title
    this.add.text(width / 2, 80, 'HOW TO PLAY', {
      fontFamily: 'Creepster, Arial',
      fontSize: '56px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 6,
      letterSpacing: 4
    }).setOrigin(0.5);

    // Instructions Text
    const instructions = `
OBJECTIVES:
1. Find Fuel Cells scattered around the facility.
2. Power all 6 Generators to unlock the Exit Gate.
3. Escape before the facility is completely locked down.

SURVIVAL:
- Gas constantly drains your HEALTH. Find Medkits to heal.
- Darkness drains your SANITY. Stay in the light or use your flashlight.
- Your flashlight uses BATTERY. Find Batteries to recharge.
- If a teammate goes down, you have 60 seconds to revive them.

CONTROLS:
W, A, S, D - Move
F - Toggle Flashlight
E - Interact / Revive
    `;

    this.add.text(width / 2, height / 2 + 10, instructions, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '18px',
      color: '#eaeaea',
      align: 'center',
      lineSpacing: 12
    }).setOrigin(0.5);

    // Back Button
    const backBtn = this.add.text(width / 2, height - 70, 'BACK TO MENU', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      backgroundColor: '#1a1a24',
      padding: { x: 24, y: 12 }
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => backBtn.setStyle({ color: '#aad4ff', backgroundColor: '#2a2a38' }))
      .on('pointerout', () => backBtn.setStyle({ color: '#ffffff', backgroundColor: '#1a1a24' }))
      .on('pointerdown', () => this.scene.start('MainMenuScene'));
  }
}
