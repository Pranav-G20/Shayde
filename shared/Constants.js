/**
 * Shayde — Shared Constants
 * 
 * Immutable values used by both client and server.
 * These define the fundamental parameters of the game world.
 */

// ─── Tile & Map ──────────────────────────────────────────────
export const TILE_WIDTH = 128;
export const TILE_HEIGHT = 64;
export const TILE_HALF_WIDTH = TILE_WIDTH / 2;
export const TILE_HALF_HEIGHT = TILE_HEIGHT / 2;

export const MAP_WIDTH_TILES = 20;   // Start with 20×20 test map, expand to 50×40 later
export const MAP_HEIGHT_TILES = 20;

// ─── Networking ──────────────────────────────────────────────
export const SERVER_TICK_RATE = 20;              // Server updates per second
export const SERVER_TICK_MS = 1000 / SERVER_TICK_RATE;  // 50ms per tick
export const CLIENT_INTERPOLATION_DELAY = 100;   // ms of interpolation buffer

// ─── Player ──────────────────────────────────────────────────
export const PLAYER_SPEED = 150;                 // pixels per second
export const PLAYER_SPRITE_WIDTH = 64;
export const PLAYER_SPRITE_HEIGHT = 96;
export const MAX_PLAYERS_PER_ROOM = 4;
export const MIN_PLAYERS_PER_ROOM = 1;           // Solo mode supported

// ─── Room ────────────────────────────────────────────────────
export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No ambiguous chars (0/O, 1/I)

// ─── Rendering ───────────────────────────────────────────────
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const CAMERA_ZOOM = 1;
export const CAMERA_LERP = 0.1;                  // Camera follow smoothness

// ─── Layers (depth ordering) ─────────────────────────────────
export const DEPTH_FLOOR = 0;
export const DEPTH_FLOOR_DECOR = 1;
export const DEPTH_ENTITIES = 100;               // Base depth for dynamic entities (actual = y-sorted)
export const DEPTH_WALLS = 1000;
export const DEPTH_CEILING = 2000;
export const DEPTH_LIGHTING = 3000;
export const DEPTH_UI = 5000;

// ─── Colors ──────────────────────────────────────────────────
export const COLOR_BACKGROUND = 0x0a0a0f;
export const COLOR_GAS_TINT = 0x2d4a2d;
export const COLOR_FLASHLIGHT = 0xfff5e0;
export const COLOR_SHAYDE_EYES = 0xaad4ff;
export const COLOR_HEALTH_BAR = 0xe74c3c;
export const COLOR_SANITY_BAR = 0x9b59b6;
export const COLOR_BATTERY_BAR = 0xf39c12;
export const COLOR_GENERATOR_ACTIVE = 0x2ecc71;
export const COLOR_GENERATOR_INACTIVE = 0x7f8c8d;
export const COLOR_UI_TEXT = 0xeaeaea;
export const COLOR_UI_DANGER = 0xff4444;
