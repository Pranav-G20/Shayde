/**
 * Shayde Game Server
 * 
 * Authoritative multiplayer server using Socket.io.
 * Handles room management, game state, and all gameplay logic.
 */

import { createServer } from 'http';
import { Server } from 'socket.io';
import { MSG, ROOM_CODE_CHARS, ROOM_CODE_LENGTH, MAX_PLAYERS_PER_ROOM } from 'shayde-shared';
import { RoomManager } from './RoomManager.js';
import { GameRoom } from './GameRoom.js';
import { GameLoop } from './GameLoop.js';

const PORT = process.env.PORT || 3001;

// ─── Create HTTP + Socket.io server ──────────────────────────
const httpServer = createServer((req, res) => {
  // Simple health check endpoint
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      rooms: roomManager.getRoomCount(),
      uptime: process.uptime()
    }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST'],
  },
  pingInterval: 10000,
  pingTimeout: 5000,
});

// ─── Room Manager ────────────────────────────────────────────
const roomManager = new RoomManager();

// Track active game rooms (roomCode → GameRoom instance)
const activeGames = new Map();

// ─── Connection Handler ──────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[Connect] Player connected: ${socket.id}`);

  // ─── Create Room ───────────────────────────────────────
  socket.on(MSG.CREATE_ROOM, (data, callback) => {
    try {
      const roomCode = roomManager.createRoom(socket.id);
      socket.join(roomCode);
      
      console.log(`[Room] Created room ${roomCode} by ${socket.id}`);
      
      const response = { 
        roomCode, 
        players: [{ id: socket.id, isHost: true, ready: false }] 
      };
      
      if (typeof callback === 'function') {
        callback({ success: true, ...response });
      }
      socket.emit(MSG.ROOM_CREATED, response);
    } catch (err) {
      console.error(`[Room] Create error:`, err.message);
      socket.emit(MSG.ROOM_ERROR, { message: err.message });
    }
  });

  // ─── Join Room ─────────────────────────────────────────
  socket.on(MSG.JOIN_ROOM, ({ roomCode }, callback) => {
    try {
      if (!roomCode) {
        throw new Error('Room code is required');
      }

      const code = roomCode.toUpperCase().trim();
      const room = roomManager.getRoom(code);

      if (!room) {
        throw new Error('Room not found');
      }
      if (room.state !== 'lobby') {
        throw new Error('Game already in progress');
      }
      if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
        throw new Error('Room is full');
      }

      roomManager.joinRoom(code, socket.id);
      socket.join(code);

      console.log(`[Room] Player ${socket.id} joined room ${code}`);

      // Build player list for broadcast
      const players = Array.from(room.players).map(pid => ({
        id: pid,
        isHost: pid === room.hostId,
        ready: false,
      }));

      const response = { roomCode: code, players };
      
      if (typeof callback === 'function') {
        callback({ success: true, ...response });
      }

      // Notify everyone in the room
      io.to(code).emit(MSG.ROOM_PLAYERS_UPDATE, { players });
      socket.emit(MSG.ROOM_JOINED, response);
    } catch (err) {
      console.error(`[Room] Join error:`, err.message);
      const errorResponse = { success: false, message: err.message };
      if (typeof callback === 'function') {
        callback(errorResponse);
      }
      socket.emit(MSG.ROOM_ERROR, errorResponse);
    }
  });

  // ─── Leave Room ────────────────────────────────────────
  socket.on(MSG.LEAVE_ROOM, () => {
    handlePlayerLeave(socket);
  });

  // ─── Player Ready ──────────────────────────────────────
  socket.on(MSG.PLAYER_READY, ({ ready }) => {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;

    // Track ready state (simple approach — store on socket data)
    socket.data.ready = ready;

    console.log(`[Room] Player ${socket.id} ready: ${ready}`);

    // Broadcast updated player list
    const players = Array.from(room.players).map(pid => ({
      id: pid,
      isHost: pid === room.hostId,
      ready: io.sockets.sockets.get(pid)?.data?.ready || false,
    }));

    io.to(room.code).emit(MSG.ROOM_PLAYERS_UPDATE, { players });
  });

  // ─── Start Game ────────────────────────────────────────
  socket.on(MSG.START_GAME, () => {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;

    // Only the host can start the game
    if (socket.id !== room.hostId) {
      socket.emit(MSG.ROOM_ERROR, { message: 'Only the host can start the game' });
      return;
    }

    // At least 1 player required (solo mode supported)
    if (room.players.size < 1) {
      socket.emit(MSG.ROOM_ERROR, { message: 'Need at least 1 player' });
      return;
    }

    console.log(`[Game] Starting game in room ${room.code} with ${room.players.size} players`);

    room.state = 'playing';

    // Create the game room instance
    const gameRoom = new GameRoom(room.code, Array.from(room.players), io);
    activeGames.set(room.code, gameRoom);

    // Create and start the game loop
    const gameLoop = new GameLoop((delta, tickCount) => {
      gameRoom.tick(delta, tickCount);
    });

    gameRoom.gameLoop = gameLoop;

    // Notify all players
    io.to(room.code).emit(MSG.GAME_STARTING, {
      players: Array.from(room.players),
      playerCount: room.players.size,
      isSolo: room.players.size === 1,
    });

    // Start the game after a brief delay (let clients transition scenes)
    setTimeout(() => {
      gameRoom.start();
      gameLoop.start();
      console.log(`[Game] Game loop started for room ${room.code}`);
    }, 2000);
  });

  // ─── Player Input ──────────────────────────────────────
  socket.on(MSG.PLAYER_INPUT, (inputData) => {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;

    const gameRoom = activeGames.get(room.code);
    if (!gameRoom) return;

    gameRoom.handleInput(socket.id, inputData);
  });

  // ─── Player Interact ──────────────────────────────────
  socket.on(MSG.PLAYER_INTERACT, (data) => {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;

    const gameRoom = activeGames.get(room.code);
    if (!gameRoom) return;

    gameRoom.handleInteract(socket.id, data);
  });

  // ─── Flashlight Toggle ─────────────────────────────────
  socket.on(MSG.PLAYER_TOGGLE_FLASHLIGHT, () => {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;

    const gameRoom = activeGames.get(room.code);
    if (!gameRoom) return;

    gameRoom.handleFlashlightToggle(socket.id);
  });

  // ─── Ping/Pong ─────────────────────────────────────────
  socket.on(MSG.PING, () => {
    socket.emit(MSG.PONG, { timestamp: Date.now() });
  });

  // ─── Disconnect ────────────────────────────────────────
  socket.on('disconnect', (reason) => {
    console.log(`[Disconnect] Player ${socket.id} disconnected: ${reason}`);
    handlePlayerLeave(socket);
  });
});

// ─── Helper: Handle player leaving ───────────────────────────
function handlePlayerLeave(socket) {
  const room = roomManager.getRoomForSocket(socket.id);
  if (!room) return;

  const wasHost = socket.id === room.hostId;
  roomManager.leaveRoom(room.code, socket.id);
  socket.leave(room.code);

  console.log(`[Room] Player ${socket.id} left room ${room.code}`);

  // If room is now empty, clean up any active game
  if (room.players.size === 0) {
    const gameRoom = activeGames.get(room.code);
    if (gameRoom) {
      gameRoom.stop();
      if (gameRoom.gameLoop) gameRoom.gameLoop.stop();
      activeGames.delete(room.code);
      console.log(`[Game] Cleaned up empty game room ${room.code}`);
    }
    return;
  }

  // Host migration: assign new host if host left
  if (wasHost && room.players.size > 0) {
    const newHostId = Array.from(room.players)[0];
    room.hostId = newHostId;
    console.log(`[Room] Host migrated to ${newHostId} in room ${room.code}`);
  }

  // Notify remaining players
  const players = Array.from(room.players).map(pid => ({
    id: pid,
    isHost: pid === room.hostId,
    ready: io.sockets.sockets.get(pid)?.data?.ready || false,
  }));

  io.to(room.code).emit(MSG.ROOM_PLAYERS_UPDATE, { players });

  // If game is in progress, notify the game room
  const gameRoom = activeGames.get(room.code);
  if (gameRoom) {
    gameRoom.handlePlayerDisconnect(socket.id);
  }
}

// ─── Start Server ────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`\n  ╔════════════════════════════════════════╗`);
  console.log(`  ║     SHAYDE Game Server                 ║`);
  console.log(`  ║     Port: ${PORT}                          ║`);
  console.log(`  ║     Status: Running ✓                  ║`);
  console.log(`  ╚════════════════════════════════════════╝\n`);
});
