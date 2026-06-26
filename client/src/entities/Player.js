/**
 * Shayde — Player Entity
 *
 * The local player's avatar. Handles:
 *   - Sprite rendering with the placeholder 'player' texture
 *   - WASD / arrow-key movement at PLAYER_SPEED
 *   - Isometric-aware velocity conversion
 *   - Flashlight representation (a bright circle around the player)
 *   - Player stats: health, sanity, battery, hasFuelCell, isDowned
 */

import {
  PLAYER_SPEED,
  DEPTH_ENTITIES,
  BALANCE,
} from 'shayde-shared';
import { getEntityDepth, isoToCart } from '../utils/IsoUtils.js';

export default class Player {
  /**
   * @param {Phaser.Scene} scene - The scene this player belongs to
   * @param {number} x - Initial world X
   * @param {number} y - Initial world Y
   */
  constructor(scene, x, y, layout) {
    this.scene = scene;
    this.layout = layout;

    // ─── Stats ─────────────────────────────────────────────
    this.health = BALANCE.MAX_HEALTH;
    this.sanity = BALANCE.MAX_SANITY;
    this.battery = BALANCE.MAX_BATTERY;
    this.hasFuelCell = false;
    this.isDowned = false;
    this.isFlashlightOn = true;
    this.speed = PLAYER_SPEED;

    // ─── Visuals ───────────────────────────────────────────
    this.sprite = scene.add.image(x, y, 'player_base');
    this.sprite.setOrigin(0.5, 0.85); // Anchor at feet for depth sorting
    this.sprite.setDepth(DEPTH_ENTITIES);

    // ─── Flashlight glow (simple circle graphic) ──────────
    this.flashlightGfx = scene.add.graphics();
    this.flashlightGfx.setDepth(DEPTH_ENTITIES - 1);
    this._drawFlashlight();

    // ─── Shadow under player ──────────────────────────────
    this.shadow = scene.add.ellipse(x, y + 4, 40, 16, 0x000000, 0.35);
    this.shadow.setDepth(DEPTH_ENTITIES - 2);

    // ─── Position tracking ────────────────────────────────
    this._worldX = x;
    this._worldY = y;
  }

  /** World X coordinate */
  get x() { return this._worldX; }
  set x(val) { this._worldX = val; }

  /** World Y coordinate */
  get y() { return this._worldY; }
  set y(val) { this._worldY = val; }

  /**
   * Draw the flashlight glow circle around the player.
   * @private
   */
  _drawFlashlight() {
    this.flashlightGfx.clear();
    if (!this.isFlashlightOn) return;

    const radius = BALANCE.FLASHLIGHT_RADIUS;
    // Soft radial gradient approximation using concentric circles
    const steps = 12;
    for (let i = steps; i >= 0; i--) {
      const r = radius * (i / steps);
      const alpha = 0.04 * (1 - i / steps);
      this.flashlightGfx.fillStyle(0xfff5e0, alpha);
      this.flashlightGfx.fillCircle(0, 0, r);
    }
  }

  /**
   * Toggle the flashlight on/off.
   */
  toggleFlashlight() {
    this.isFlashlightOn = !this.isFlashlightOn;
    this._drawFlashlight();
  }

  /**
   * Update player position based on input.
   *
   * @param {object} cursors - Object with up, down, left, right keys
   * @param {object} wasd - Object with W, A, S, D keys
   * @param {number} delta - Frame delta in ms
   */
  update(cursors, wasd, delta) {
    if (this.isDowned) return;

    const dt = delta / 1000; // Convert ms to seconds

    // ─── Read input ──────────────────────────────────────
    let inputX = 0;
    let inputY = 0;

    if (cursors.left.isDown || wasd.left.isDown) inputX -= 1;
    if (cursors.right.isDown || wasd.right.isDown) inputX += 1;
    if (cursors.up.isDown || wasd.up.isDown) inputY -= 1;
    if (cursors.down.isDown || wasd.down.isDown) inputY += 1;

    // ─── Normalize diagonal movement ─────────────────────
    const len = Math.sqrt(inputX * inputX + inputY * inputY);
    if (len > 0) {
      const nx = inputX / len;
      const ny = inputY / len;

      const newWorldX = this._worldX + nx * this.speed * dt;
      const newWorldY = this._worldY + ny * this.speed * dt;
      
      // Collision check with sliding
      if (this.canMoveTo(newWorldX, newWorldY)) {
        this._worldX = newWorldX;
        this._worldY = newWorldY;
      } else {
        // Try sliding along X or Y
        if (this.canMoveTo(newWorldX, this._worldY)) {
          this._worldX = newWorldX;
        } else if (this.canMoveTo(this._worldX, newWorldY)) {
          this._worldY = newWorldY;
        }
      }
    }

    // ─── Update sprite and flashlight positions ──────────
    this.sprite.setPosition(this._worldX, this._worldY);
    this.flashlightGfx.setPosition(this._worldX, this._worldY);
    this.shadow.setPosition(this._worldX, this._worldY + 4);

    // ─── Depth sort based on isometric position ──────────
    const depth = getEntityDepth(this._worldX, this._worldY);
    this.sprite.setDepth(DEPTH_ENTITIES + depth);
    this.flashlightGfx.setDepth(DEPTH_ENTITIES + depth - 1);
    this.shadow.setDepth(DEPTH_ENTITIES + depth - 2);

    // ─── Battery drain ───────────────────────────────────
    if (this.isFlashlightOn && this.battery > 0) {
      this.battery -= BALANCE.BATTERY_DRAIN_RATE * dt;
      if (this.battery <= 0) {
        this.battery = 0;
        this.isFlashlightOn = false;
        this._drawFlashlight();
      }
    }
  }

  /**
   * Check if a position is valid (not a wall, not out of bounds)
   */
  canMoveTo(worldX, worldY) {
    if (!this.layout) return true;
    
    // Check in cartesian space so the collision is a perfect grid circle,
    // solving the issue of getting stuck in 1-tile door gaps.
    const cart = isoToCart(worldX, worldY);
    const cartRadius = 0.25; // 1/4 of a tile radius
    
    const points = [
      { x: cart.x, y: cart.y },
      { x: cart.x - cartRadius, y: cart.y },
      { x: cart.x + cartRadius, y: cart.y },
      { x: cart.x, y: cart.y - cartRadius },
      { x: cart.x, y: cart.y + cartRadius }
    ];
    
    for (let p of points) {
      const tileX = Math.floor(p.x);
      const tileY = Math.floor(p.y);
      
      if (tileY < 0 || tileY >= this.layout.length) return false;
      if (tileX < 0 || tileX >= this.layout[0].length) return false;
      if (this.layout[tileY][tileX] === 1) return false;
    }
    return true;
  }

  /**
   * Take damage.
   * @param {number} amount - Damage amount
   */
  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    if (this.health <= 0) {
      this.isDowned = true;
    }
  }

  /**
   * Heal the player.
   * @param {number} amount - Heal amount
   */
  heal(amount) {
    this.health = Math.min(BALANCE.MAX_HEALTH, this.health + amount);
  }

  /**
   * Restore sanity.
   * @param {number} amount - Sanity to restore
   */
  restoreSanity(amount) {
    this.sanity = Math.min(BALANCE.MAX_SANITY, this.sanity + amount);
  }

  /**
   * Restore battery.
   * @param {number} amount - Battery percentage to restore
   */
  restoreBattery(amount) {
    this.battery = Math.min(BALANCE.MAX_BATTERY, this.battery + amount);
    if (this.battery > 0 && !this.isFlashlightOn) {
      this.isFlashlightOn = true;
      this._drawFlashlight();
    }
  }

  /**
   * Destroy this player and all its game objects.
   */
  destroy() {
    this.sprite.destroy();
    this.flashlightGfx.destroy();
    this.shadow.destroy();
  }
}
