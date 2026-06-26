/**
 * Shayde — Game Room
 * 
 * Manages the state of a single active game session.
 * Handles player states, objective tracking, and broadcasts game state.
 * 
 * All game logic runs server-side to prevent cheating.
 */

import { MSG, BALANCE, PLAYER_SPEED } from 'shayde-shared';

// Spawn positions for up to 4 players (in tile coordinates)
const SPAWN_POSITIONS = [
  { tileX: 3, tileY: 3 },
  { tileX: 4, tileY: 3 },
  { tileX: 3, tileY: 4 },
  { tileX: 4, tileY: 4 },
];

export class GameRoom {
  /**
   * @param {string} roomCode 
   * @param {string[]} playerIds - Socket IDs of all players
   * @param {import('socket.io').Server} io - Socket.io server instance
   */
  constructor(roomCode, playerIds, io) {
    this.roomCode = roomCode;
    this.io = io;
    this.isRunning = false;
    this.isSolo = playerIds.length === 1;
    this.gameLoop = null;

    // ─── Player States ─────────────────────────────────
    this.players = new Map();
    playerIds.forEach((id, index) => {
      const spawn = SPAWN_POSITIONS[index] || SPAWN_POSITIONS[0];
      this.players.set(id, {
        id,
        x: spawn.tileX * 128,  // Convert tile to world position (approximate)
        y: spawn.tileY * 64,
        velocityX: 0,
        velocityY: 0,
        health: BALANCE.MAX_HEALTH,
        sanity: BALANCE.MAX_SANITY,
        battery: BALANCE.MAX_BATTERY,
        flashlightOn: true,
        hasFuelCell: false,
        status: 'alive', // 'alive' | 'downed' | 'eliminated' | 'escaped'
        downedAt: null,
        autoRevivesUsed: 0,
      });
    });

    // ─── Game State ────────────────────────────────────
    this.state = {
      matchTime: 0,           // Seconds elapsed
      isEnraged: false,
      generatorsActive: 0,
      generatorsRequired: this.isSolo ? BALANCE.GENERATORS_SOLO : BALANCE.GENERATORS_MULTI,
      exitUnlocked: false,
      activeModifiers: [],
    };

    // ─── Pending Inputs ────────────────────────────────
    this.pendingInputs = new Map();
  }

  /**
   * Initialize and start the game session.
   */
  start() {
    this.isRunning = true;
    console.log(`[GameRoom] Game started in room ${this.roomCode} (${this.players.size} players, solo: ${this.isSolo})`);

    // Send initial game state to all players
    this.broadcastState();
  }

  /**
   * Process one server tick.
   * Called by GameLoop at 20 ticks/sec.
   * @param {number} delta - Time since last tick in ms
   * @param {number} tickCount - Current tick number
   */
  tick(delta, tickCount) {
    if (!this.isRunning) return;

    const deltaSec = delta / 1000;

    // 1. Process player inputs
    this.processInputs(deltaSec);

    // 2. Update match timer
    this.state.matchTime += deltaSec;

    // 3. Apply gas damage to alive players
    // (Will be expanded in Phase 3)

    // 4. Broadcast entity positions every tick
    if (tickCount % 1 === 0) {  // Every tick (20/sec)
      this.broadcastPositions();
    }

    // 5. Broadcast full state less frequently
    if (tickCount % 20 === 0) {  // Once per second
      this.broadcastState();
    }
  }

  /**
   * Handle player input from the network.
   * @param {string} playerId 
   * @param {object} inputData - { up, down, left, right }
   */
  handleInput(playerId, inputData) {
    this.pendingInputs.set(playerId, inputData);
  }

  /**
   * Process all pending player inputs and apply movement.
   * @param {number} deltaSec 
   */
  processInputs(deltaSec) {
    for (const [playerId, input] of this.pendingInputs) {
      const player = this.players.get(playerId);
      if (!player || player.status !== 'alive') continue;

      // Calculate velocity from input
      let vx = 0;
      let vy = 0;

      if (input.left) vx -= 1;
      if (input.right) vx += 1;
      if (input.up) vy -= 1;
      if (input.down) vy += 1;

      // Normalize diagonal movement
      if (vx !== 0 && vy !== 0) {
        const len = Math.sqrt(vx * vx + vy * vy);
        vx /= len;
        vy /= len;
      }

      // Apply speed
      player.velocityX = vx * PLAYER_SPEED;
      player.velocityY = vy * PLAYER_SPEED;

      // Update position
      player.x += player.velocityX * deltaSec;
      player.y += player.velocityY * deltaSec;

      // TODO: Collision detection with walls (Phase 3)
    }

    this.pendingInputs.clear();
  }

  /**
   * Handle a player interacting with an object.
   * @param {string} playerId 
   * @param {object} data 
   */
  handleInteract(playerId, data) {
    // Placeholder — will be implemented in Phase 3
    console.log(`[GameRoom] Player ${playerId} interact:`, data);
  }

  /**
   * Handle flashlight toggle.
   * @param {string} playerId 
   */
  handleFlashlightToggle(playerId) {
    const player = this.players.get(playerId);
    if (!player || player.status !== 'alive') return;

    player.flashlightOn = !player.flashlightOn;
    console.log(`[GameRoom] Player ${playerId} flashlight: ${player.flashlightOn}`);
  }

  /**
   * Handle a player disconnecting mid-game.
   * @param {string} playerId 
   */
  handlePlayerDisconnect(playerId) {
    const player = this.players.get(playerId);
    if (player) {
      player.status = 'eliminated';
      console.log(`[GameRoom] Player ${playerId} disconnected from game`);
    }

    // Check if all players are eliminated/disconnected
    const alivePlayers = Array.from(this.players.values()).filter(
      p => p.status === 'alive' || p.status === 'downed'
    );

    if (alivePlayers.length === 0) {
      this.endGame('defeat');
    }
  }

  /**
   * Broadcast all entity positions to players.
   */
  broadcastPositions() {
    const positions = {};
    for (const [id, player] of this.players) {
      positions[id] = {
        x: Math.round(player.x),
        y: Math.round(player.y),
        vx: Math.round(player.velocityX),
        vy: Math.round(player.velocityY),
        flashlightOn: player.flashlightOn,
        status: player.status,
      };
    }

    this.io.to(this.roomCode).emit(MSG.ENTITY_POSITIONS, { players: positions });
  }

  /**
   * Broadcast full game state (less frequent).
   */
  broadcastState() {
    const playerStates = {};
    for (const [id, player] of this.players) {
      playerStates[id] = {
        health: Math.round(player.health),
        sanity: Math.round(player.sanity),
        battery: Math.round(player.battery),
        status: player.status,
        hasFuelCell: player.hasFuelCell,
      };
    }

    this.io.to(this.roomCode).emit(MSG.GAME_STATE, {
      matchTime: Math.round(this.state.matchTime),
      players: playerStates,
      generatorsActive: this.state.generatorsActive,
      generatorsRequired: this.state.generatorsRequired,
      exitUnlocked: this.state.exitUnlocked,
      isEnraged: this.state.isEnraged,
      activeModifiers: this.state.activeModifiers,
    });
  }

  /**
   * End the game.
   * @param {'victory'|'defeat'} result 
   */
  endGame(result) {
    this.isRunning = false;

    const eventType = result === 'victory' ? MSG.MATCH_VICTORY : MSG.MATCH_DEFEAT;
    
    this.io.to(this.roomCode).emit(eventType, {
      result,
      matchTime: Math.round(this.state.matchTime),
      generatorsActive: this.state.generatorsActive,
    });

    console.log(`[GameRoom] Game ended in room ${this.roomCode}: ${result}`);
  }

  /**
   * Stop the game room and clean up.
   */
  stop() {
    this.isRunning = false;
    if (this.gameLoop) {
      this.gameLoop.stop();
    }
    console.log(`[GameRoom] Room ${this.roomCode} stopped`);
  }
}
