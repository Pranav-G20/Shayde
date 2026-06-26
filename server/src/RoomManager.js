/**
 * Shayde — Room Manager
 * 
 * Manages game room lifecycle: creation, joining, leaving, and cleanup.
 * Rooms are identified by a 6-character code (e.g., "A3K7PQ").
 */

import { ROOM_CODE_LENGTH, ROOM_CODE_CHARS, MAX_PLAYERS_PER_ROOM } from 'shayde-shared';

export class RoomManager {
  constructor() {
    /** @type {Map<string, RoomData>} */
    this.rooms = new Map();

    /** @type {Map<string, string>} socketId → roomCode */
    this.socketToRoom = new Map();
  }

  /**
   * Create a new room with the given socket as host.
   * @param {string} hostSocketId 
   * @returns {string} The room code
   */
  createRoom(hostSocketId) {
    // Don't allow a player to be in multiple rooms
    if (this.socketToRoom.has(hostSocketId)) {
      throw new Error('Already in a room. Leave current room first.');
    }

    const code = this.generateRoomCode();

    const room = {
      code,
      hostId: hostSocketId,
      players: new Set([hostSocketId]),
      state: 'lobby', // 'lobby' | 'playing' | 'ended'
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(hostSocketId, code);

    return code;
  }

  /**
   * Add a player to an existing room.
   * @param {string} roomCode 
   * @param {string} socketId 
   */
  joinRoom(roomCode, socketId) {
    const room = this.rooms.get(roomCode);
    if (!room) {
      throw new Error(`Room ${roomCode} not found`);
    }
    if (room.state !== 'lobby') {
      throw new Error('Game is already in progress');
    }
    if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
      throw new Error('Room is full');
    }
    if (this.socketToRoom.has(socketId)) {
      throw new Error('Already in a room');
    }

    room.players.add(socketId);
    this.socketToRoom.set(socketId, roomCode);
  }

  /**
   * Remove a player from their room.
   * If the room becomes empty, it's deleted.
   * @param {string} roomCode 
   * @param {string} socketId 
   */
  leaveRoom(roomCode, socketId) {
    const room = this.rooms.get(roomCode);
    if (!room) return;

    room.players.delete(socketId);
    this.socketToRoom.delete(socketId);

    // Clean up empty rooms
    if (room.players.size === 0) {
      this.rooms.delete(roomCode);
      console.log(`[RoomManager] Room ${roomCode} deleted (empty)`);
      return;
    }

    // If the host left, assign a new host
    if (socketId === room.hostId) {
      room.hostId = Array.from(room.players)[0];
      console.log(`[RoomManager] New host for ${roomCode}: ${room.hostId}`);
    }
  }

  /**
   * Get a room by its code.
   * @param {string} roomCode 
   * @returns {RoomData|undefined}
   */
  getRoom(roomCode) {
    return this.rooms.get(roomCode);
  }

  /**
   * Find the room a socket is currently in.
   * @param {string} socketId 
   * @returns {RoomData|undefined}
   */
  getRoomForSocket(socketId) {
    const code = this.socketToRoom.get(socketId);
    if (!code) return undefined;
    return this.rooms.get(code);
  }

  /**
   * Get total number of active rooms.
   * @returns {number}
   */
  getRoomCount() {
    return this.rooms.size;
  }

  /**
   * Generate a unique room code.
   * Uses non-ambiguous characters (no 0/O, 1/I).
   * @returns {string}
   */
  generateRoomCode() {
    let code;
    let attempts = 0;

    do {
      code = '';
      for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
        code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
      }
      attempts++;

      // Safety valve — shouldn't happen with 6-char codes
      if (attempts > 100) {
        throw new Error('Failed to generate unique room code');
      }
    } while (this.rooms.has(code));

    return code;
  }
}
