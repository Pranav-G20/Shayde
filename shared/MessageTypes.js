/**
 * Shayde — Socket.io Message Types
 * 
 * Every network message in the game is defined here.
 * Both client and server import from this file to stay in sync.
 */

// ─── Connection & Lobby ──────────────────────────────────────
export const MSG = {
  // Client → Server
  CREATE_ROOM: 'room:create',
  JOIN_ROOM: 'room:join',
  LEAVE_ROOM: 'room:leave',
  PLAYER_READY: 'room:ready',
  START_GAME: 'room:start',

  // Server → Client (Lobby)
  ROOM_CREATED: 'room:created',
  ROOM_JOINED: 'room:joined',
  ROOM_LEFT: 'room:left',
  ROOM_PLAYERS_UPDATE: 'room:players',
  ROOM_ERROR: 'room:error',
  GAME_STARTING: 'game:starting',

  // ─── Player Input (Client → Server) ─────────────────────
  PLAYER_INPUT: 'player:input',
  PLAYER_INTERACT: 'player:interact',
  PLAYER_TOGGLE_FLASHLIGHT: 'player:flashlight',
  PLAYER_START_REVIVE: 'player:revive_start',
  PLAYER_STOP_REVIVE: 'player:revive_stop',

  // ─── Game State (Server → Client) ───────────────────────
  GAME_STATE: 'game:state',              // Full state snapshot
  GAME_STATE_DELTA: 'game:delta',        // Incremental update
  PLAYER_JOINED_GAME: 'game:player_join',
  PLAYER_LEFT_GAME: 'game:player_leave',

  // ─── Entities (Server → Client) ─────────────────────────
  ENTITY_POSITIONS: 'entity:positions',   // All entity positions (20 ticks/sec)
  MONSTER_POSITION: 'entity:monster',     // Shayde position + state
  ITEM_SPAWNED: 'entity:item_spawn',
  ITEM_COLLECTED: 'entity:item_collect',

  // ─── Objectives (Server → Client) ───────────────────────
  GENERATOR_ACTIVATED: 'obj:gen_active',
  GENERATOR_PROGRESS: 'obj:gen_progress',
  EXIT_UNLOCKED: 'obj:exit_unlock',
  PLAYER_ESCAPED: 'obj:player_escape',

  // ─── Health & Status (Server → Client) ──────────────────
  HEALTH_UPDATE: 'status:health',
  SANITY_UPDATE: 'status:sanity',
  BATTERY_UPDATE: 'status:battery',
  PLAYER_DOWNED: 'status:downed',
  PLAYER_REVIVED: 'status:revived',
  PLAYER_ELIMINATED: 'status:eliminated',
  REVIVE_PROGRESS: 'status:revive_progress',

  // ─── Modifiers (Server → Client) ────────────────────────
  MODIFIER_ACTIVATED: 'mod:activate',
  MODIFIER_DEACTIVATED: 'mod:deactivate',

  // ─── Match (Server → Client) ────────────────────────────
  MATCH_TIMER: 'match:timer',
  MATCH_ENRAGE: 'match:enrage',
  MATCH_VICTORY: 'match:victory',
  MATCH_DEFEAT: 'match:defeat',

  // ─── System ─────────────────────────────────────────────
  PING: 'sys:ping',
  PONG: 'sys:pong',
  ERROR: 'sys:error',
  DISCONNECT: 'disconnect',
};
