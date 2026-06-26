/**
 * Shayde — Isometric Utility Functions
 *
 * Handles all coordinate conversions between:
 *   - Cartesian (flat grid) coordinates
 *   - Isometric screen (diamond projection) coordinates
 *   - Tile grid positions (integer tile indices)
 *   - World pixel positions (where sprites actually render)
 *
 * Isometric diamond projection:
 *   isoX = (cartX - cartY) * TILE_HALF_WIDTH
 *   isoY = (cartX + cartY) * TILE_HALF_HEIGHT
 */

import {
  TILE_WIDTH,
  TILE_HEIGHT,
  TILE_HALF_WIDTH,
  TILE_HALF_HEIGHT,
  MAP_WIDTH_TILES,
  MAP_HEIGHT_TILES,
} from 'shayde-shared';

/**
 * Convert cartesian coordinates to isometric screen coordinates.
 * @param {number} cartX - Cartesian X (can be fractional)
 * @param {number} cartY - Cartesian Y (can be fractional)
 * @returns {{ x: number, y: number }} Isometric screen position
 */
export function cartToIso(cartX, cartY) {
  return {
    x: (cartX - cartY) * TILE_HALF_WIDTH,
    y: (cartX + cartY) * TILE_HALF_HEIGHT,
  };
}

/**
 * Convert isometric screen coordinates back to cartesian.
 * @param {number} isoX - Isometric screen X
 * @param {number} isoY - Isometric screen Y
 * @returns {{ x: number, y: number }} Cartesian position
 */
export function isoToCart(isoX, isoY) {
  return {
    x: (isoX / TILE_HALF_WIDTH + isoY / TILE_HALF_HEIGHT) / 2,
    y: (isoY / TILE_HALF_HEIGHT - isoX / TILE_HALF_WIDTH) / 2,
  };
}

/**
 * Convert tile grid indices to world pixel position (center of tile).
 * @param {number} tileX - Tile column index (0-based)
 * @param {number} tileY - Tile row index (0-based)
 * @returns {{ x: number, y: number }} World pixel position
 */
export function tileToWorld(tileX, tileY) {
  return cartToIso(tileX, tileY);
}

/**
 * Convert world pixel position to the nearest tile grid indices.
 * @param {number} worldX - World pixel X
 * @param {number} worldY - World pixel Y
 * @returns {{ x: number, y: number }} Tile column and row (floored to integers)
 */
export function worldToTile(worldX, worldY) {
  const cart = isoToCart(worldX, worldY);
  return {
    x: Math.floor(cart.x),
    y: Math.floor(cart.y),
  };
}

/**
 * Get render depth for a tile at the given position.
 * Tiles further down + right should render on top (painter's algorithm).
 * @param {number} tileX - Tile column index
 * @param {number} tileY - Tile row index
 * @returns {number} Depth value for Phaser's depth sorting
 */
export function getTileDepth(tileX, tileY) {
  return (tileX + tileY) * 10;
}

/**
 * Get the depth for an entity at a world position (for y-sorting among entities).
 * @param {number} worldX - World pixel X
 * @param {number} worldY - World pixel Y
 * @returns {number} Depth value
 */
export function getEntityDepth(worldX, worldY) {
  const tile = isoToCart(worldX, worldY);
  return (tile.x + tile.y) * 10 + 5; // +5 so entities render slightly above their tile
}

/**
 * Calculate the center of the entire isometric map in screen pixels.
 * Useful for camera centering.
 * @returns {{ x: number, y: number }}
 */
export function getMapCenter() {
  return tileToWorld(MAP_WIDTH_TILES / 2, MAP_HEIGHT_TILES / 2);
}

/**
 * Calculate the bounding box of the entire isometric map in screen pixels.
 * The diamond map has 4 corner tiles.
 * @returns {{ minX: number, minY: number, maxX: number, maxY: number, width: number, height: number }}
 */
export function getMapBounds() {
  const topCorner = tileToWorld(0, 0);
  const rightCorner = tileToWorld(MAP_WIDTH_TILES, 0);
  const bottomCorner = tileToWorld(MAP_WIDTH_TILES, MAP_HEIGHT_TILES);
  const leftCorner = tileToWorld(0, MAP_HEIGHT_TILES);

  const minX = leftCorner.x - TILE_HALF_WIDTH;
  const maxX = rightCorner.x + TILE_HALF_WIDTH;
  const minY = topCorner.y - TILE_HALF_HEIGHT;
  const maxY = bottomCorner.y + TILE_HALF_HEIGHT;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Convert isometric movement input (WASD) to cartesian velocity.
 * In isometric view, "up" visually goes diagonally up-right on the cart grid.
 *  W (up on screen)    → cart (-1, -1)  → move top-left in world
 *  S (down on screen)  → cart (+1, +1)  → move bottom-right in world
 *  A (left on screen)  → cart (-1, +1)  → move bottom-left in world
 *  D (right on screen) → cart (+1, -1)  → move top-right in world
 *
 * @param {number} inputX - Horizontal input (-1 = left, +1 = right)
 * @param {number} inputY - Vertical input (-1 = up, +1 = down)
 * @param {number} speed - Movement speed in pixels/sec
 * @returns {{ vx: number, vy: number }} Velocity in isometric screen space
 */
export function inputToIsoVelocity(inputX, inputY, speed) {
  // Normalize diagonal movement so speed is consistent
  const len = Math.sqrt(inputX * inputX + inputY * inputY);
  if (len === 0) return { vx: 0, vy: 0 };

  const nx = inputX / len;
  const ny = inputY / len;

  // Apply isometric rotation: screen movement already looks correct
  // since we move the player in screen-space and the camera follows.
  return {
    vx: nx * speed,
    vy: ny * speed,
  };
}
