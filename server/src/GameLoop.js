/**
 * Shayde — Fixed Timestep Game Loop
 * 
 * Runs the server game simulation at a fixed rate (20 ticks/sec).
 * Uses setInterval for simplicity — sufficient for a cooperative game.
 */

import { SERVER_TICK_MS } from 'shayde-shared';

export class GameLoop {
  /**
   * @param {(delta: number, tickCount: number) => void} tickCallback 
   *   Called every tick with delta time (ms) and total tick count.
   */
  constructor(tickCallback) {
    this.tickCallback = tickCallback;
    this.intervalId = null;
    this.tickCount = 0;
    this.lastTickTime = 0;
    this.isRunning = false;
  }

  /**
   * Start the game loop.
   */
  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.tickCount = 0;
    this.lastTickTime = Date.now();

    this.intervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - this.lastTickTime;
      this.lastTickTime = now;
      this.tickCount++;

      try {
        this.tickCallback(delta, this.tickCount);
      } catch (err) {
        console.error(`[GameLoop] Error in tick ${this.tickCount}:`, err);
      }
    }, SERVER_TICK_MS);

    console.log(`[GameLoop] Started at ${SERVER_TICK_MS}ms interval (${1000 / SERVER_TICK_MS} ticks/sec)`);
  }

  /**
   * Stop the game loop.
   */
  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    console.log(`[GameLoop] Stopped after ${this.tickCount} ticks`);
  }

  /**
   * Get elapsed time in seconds.
   * @returns {number}
   */
  getElapsedSeconds() {
    return (this.tickCount * SERVER_TICK_MS) / 1000;
  }
}
