import Phaser from 'phaser';
import Player from '../entities/Player.js';
import { cartToIso, getTileDepth } from '../utils/IsoUtils.js';
import { MAP_WIDTH_TILES, MAP_HEIGHT_TILES, TILE_WIDTH, TILE_HEIGHT } from '../utils/Constants.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    // 1. Build the map
    this.mapTiles = [];
    this.wallTiles = [];
    this.propSprites = [];
    
    // Create the dungeon layout
    const layout = this.generateTestLayout(MAP_WIDTH_TILES, MAP_HEIGHT_TILES);
    this.layout = layout;
    
    // ─── RENDER FLOOR TILES FIRST (always below everything) ───
    for (let y = 0; y < MAP_HEIGHT_TILES; y++) {
      for (let x = 0; x < MAP_WIDTH_TILES; x++) {
        const isoPos = cartToIso(x, y);
        
        if (layout[y][x] === 0) { // Floor
          // TidyTiles: row 4 (navy) = frames 16-19
          // frame 16 = solid, 17 = glossy, 18 = patterned, 19 = brick
          // Alternate between solid and brick for visual variety
          const floorVariant = ((x + y) % 3 === 0) ? 19 : 16;
          const tile = this.add.sprite(isoPos.x, isoPos.y, 'tidy_tiles', floorVariant);
          
          // TidyTiles are 128x128. The isometric diamond sits in the center.
          // Origin at center works correctly with cartToIso positioning.
          tile.setOrigin(0.5, 0.5);
          tile.setDepth(0);
          this.mapTiles.push(tile);
        }
      }
    }
    
    // ─── RENDER WALLS (with correct orientation) ───
    for (let y = 0; y < MAP_HEIGHT_TILES; y++) {
      for (let x = 0; x < MAP_WIDTH_TILES; x++) {
        if (layout[y][x] !== 1) continue; // Skip non-walls
        
        const isoPos = cartToIso(x, y);
        const wallFrame = this._getWallFrame(layout, x, y);
        
        const tile = this.add.sprite(isoPos.x, isoPos.y, 'stone_walls', wallFrame);
        
        // StoneWalls are 128x256. The isometric base diamond is at the bottom of the image.
        // We anchor at bottom-center so the base aligns with the tile position.
        // The wall extends upward from there (the extra 192px is the tall wall face).
        tile.setOrigin(0.5, 1.0);
        // Shift down by TILE_HEIGHT/2 because cartToIso gives the CENTER of the diamond,
        // but origin 1.0 places the bottom of the 256px image there
        tile.y += TILE_HEIGHT / 2;
        
        tile.setDepth(getTileDepth(x, y));
        this.wallTiles.push({ x, y, sprite: tile });
      }
    }
    
    // ─── PLACE PROPS in rooms ───
    this._placeProps(layout);

    // 2. Create local player at spawn (3, 3)
    const spawnCartX = 3;
    const spawnCartY = 3;
    const spawnIso = cartToIso(spawnCartX, spawnCartY);
    
    this.player = new Player(this, spawnIso.x, spawnIso.y, layout);

    // 3. Camera setup
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.0);

    // 4. Input setup
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    // Flashlight Toggle
    const fKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    fKey.on('down', () => {
      this.player.isFlashlightOn = !this.player.isFlashlightOn;
    });

    // Debug Mode Toggle
    this.isDebugMode = false;
    const pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    pKey.on('down', () => {
      this.isDebugMode = !this.isDebugMode;
      this.debugGraphics.clear();
    });

    this.debugGraphics = this.add.graphics();
    this.debugGraphics.setDepth(99999);

    // 5. Darkness overlay / Flashlight mask
    this.darknessRT = this.add.renderTexture(0, 0, this.scale.width, this.scale.height);
    this.darknessRT.setOrigin(0, 0);
    this.darknessRT.setDepth(9999);
    this.darknessRT.setScrollFactor(0);
    
    this.eraser = this.make.graphics();
  }

  /**
   * Determine the correct wall frame based on neighboring tiles.
   * StoneWalls spritesheet layout (per row of 4):
   *   Col 0: Left-facing wall (bricks visible on left iso face)
   *   Col 1: Right-facing wall (bricks visible on right iso face)
   *   Col 2: Front-facing archway (both faces visible)
   *   Col 3: Thin pillar/column
   * Row 0 = dark gray (frames 0-3), Row 1 = red (frames 4-7), Row 2 = blue (frames 8-11)
   */
  _getWallFrame(layout, x, y) {
    const h = layout.length;
    const w = layout[0].length;
    
    // Check which adjacent tiles are floor (walkable)
    const floorSouth = (y + 1 < h) && layout[y + 1][x] === 0;
    const floorNorth = (y - 1 >= 0) && layout[y - 1][x] === 0;
    const floorEast  = (x + 1 < w) && layout[y][x + 1] === 0;
    const floorWest  = (x - 1 >= 0) && layout[y][x - 1] === 0;
    
    // In isometric view (camera from top-left):
    // - Floor to SOUTH (y+1): player sees the LEFT face of this wall → frame 0
    // - Floor to EAST  (x+1): player sees the RIGHT face of this wall → frame 1
    // - Both south and east: corner piece, both faces visible → frame 2 (archway)
    // - Neither (surrounded by walls): thin pillar → frame 3
    
    const colorRow = 0; // Use dark gray row (frames 0-3). Change to 4 for red, 8 for blue.
    
    if (floorSouth && floorEast) {
      return colorRow + 2; // Archway/corner — both faces visible
    } else if (floorSouth || floorWest) {
      return colorRow + 0; // Left-facing wall
    } else if (floorEast || floorNorth) {
      return colorRow + 1; // Right-facing wall
    } else {
      return colorRow + 3; // Pillar — surrounded by walls
    }
  }

  /**
   * Place decorative props (candles, coffins) in rooms to make them feel alive.
   */
  _placeProps(layout) {
    const h = layout.length;
    const w = layout[0].length;
    
    // Simple seeded pseudo-random to keep props consistent
    const seed = 42;
    let rng = seed;
    const rand = () => { rng = (rng * 16807 + 0) % 2147483647; return rng / 2147483647; };
    
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (layout[y][x] !== 0) continue; // Only place on floor tiles
        
        // Check if this floor tile is next to a wall (good spot for candles)
        const nextToWallSouth = (y + 1 < h) && layout[y + 1][x] === 1;
        const nextToWallEast  = (x + 1 < w) && layout[y][x + 1] === 1;
        
        const r = rand();
        
        // Place candles near walls (10% chance)
        if ((nextToWallSouth || nextToWallEast) && r < 0.10) {
          const isoPos = cartToIso(x, y);
          // Candles: 128x128, 12 cols x 6 rows = 72 frames
          // Frame 0 = candelabra (dark), Frame 6 = candelabra (light variant)
          const candleFrame = rand() < 0.5 ? 0 : 6;
          const candle = this.add.sprite(isoPos.x, isoPos.y, 'candles', candleFrame);
          candle.setOrigin(0.5, 0.75);
          candle.setDepth(getTileDepth(x, y) + 1);
          this.propSprites.push(candle);
        }
        // Place coffins in open areas (3% chance, not near walls)
        else if (!nextToWallSouth && !nextToWallEast && r > 0.95) {
          const isoPos = cartToIso(x, y);
          // Coffins: 128x256, 3 cols x 6 rows = 18 frames
          // Frame 0 = dark coffin facing one way, Frame 1 = side view, Frame 2 = other way
          const coffinFrame = Math.floor(rand() * 3);
          const coffin = this.add.sprite(isoPos.x, isoPos.y, 'coffins', coffinFrame);
          coffin.setOrigin(0.5, 0.85);
          coffin.setDepth(getTileDepth(x, y) + 1);
          this.propSprites.push(coffin);
        }
      }
    }
  }

  update(time, delta) {
    // 1. Update Player (pass input)
    this.player.update(this.cursors, this.wasd, delta);

    // 2. Update Depth Sorting
    const playerTileX = Math.floor((this.player.sprite.x / (TILE_WIDTH / 2) + this.player.sprite.y / (TILE_HEIGHT / 2)) / 2);
    const playerTileY = Math.floor((this.player.sprite.y / (TILE_HEIGHT / 2) - this.player.sprite.x / (TILE_WIDTH / 2)) / 2);
    this.player.sprite.setDepth(getTileDepth(playerTileX, playerTileY));

    // 3. Update Flashlight/Darkness overlay
    this.updateFlashlight();

    // 4. Update Debug Graphics
    this.updateDebugGraphics();
  }

  updateDebugGraphics() {
    this.debugGraphics.clear();
    if (!this.isDebugMode) return;

    const hw = TILE_WIDTH / 2;
    const hh = TILE_HEIGHT / 2;

    // Draw wall bounding diamonds (green)
    this.debugGraphics.lineStyle(2, 0x00ff00, 0.8);
    for (let wall of this.wallTiles) {
      const isoPos = cartToIso(wall.x, wall.y);
      this.debugGraphics.strokePoints([
        { x: isoPos.x, y: isoPos.y - hh },
        { x: isoPos.x + hw, y: isoPos.y },
        { x: isoPos.x, y: isoPos.y + hh },
        { x: isoPos.x - hw, y: isoPos.y }
      ], true);
    }

    // Draw player collision ellipse (red)
    this.debugGraphics.lineStyle(2, 0xff0000, 1.0);
    const isoPx = this.player.sprite.x;
    const isoPy = this.player.sprite.y;
    this.debugGraphics.strokeEllipse(isoPx, isoPy, hw, hh);
  }

  updateFlashlight() {
    if (this.isDebugMode) {
      this.darknessRT.clear();
      return;
    }

    this.darknessRT.clear();
    
    const alpha = this.player.isFlashlightOn ? 0.92 : 1.0;
    this.darknessRT.fill(0x08080c, alpha);
    
    if (this.player.isFlashlightOn) {
      const cam = this.cameras.main;
      const screenX = this.player.sprite.x - cam.worldView.x;
      const screenY = this.player.sprite.y - cam.worldView.y - 30;
      
      this.eraser.clear();
      
      // Draw a gradient of circles for a softer edge
      const steps = 8;
      const maxRadius = 200;
      for (let i = 0; i < steps; i++) {
        const radius = maxRadius * (1 - i / steps);
        const circleAlpha = 0.15 + (0.85 * (i / steps));
        this.eraser.fillStyle(0xffffff, circleAlpha);
        this.eraser.fillCircle(screenX, screenY, radius);
      }
      
      this.darknessRT.erase(this.eraser);
    }
  }

  generateTestLayout(width, height) {
    const layout = [];
    for (let y = 0; y < height; y++) {
      const row = [];
      for (let x = 0; x < width; x++) {
        // Outer walls
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
          row.push(1);
        }
        // Inner walls (rooms) with wider doorways
        else if ((x === 6 || x === 14) && y > 2 && y < 17 && y !== 9 && y !== 10) {
          row.push(1);
        }
        else if ((y === 6 || y === 14) && x > 2 && x < 17 && x !== 9 && x !== 10) {
          row.push(1);
        }
        else {
          row.push(0); // Floor
        }
      }
      layout.push(row);
    }
    return layout;
  }
}
