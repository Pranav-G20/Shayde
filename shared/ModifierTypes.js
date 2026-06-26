/**
 * Shayde — Modifier Type Definitions
 * 
 * All dynamic modifiers that escalate match tension over time.
 * Grouped into tiers that activate progressively.
 */

export const MODIFIER_TIER = {
  EARLY: 1,     // 2:00 – 4:00
  MID: 2,       // 4:00 – 7:00
  LATE: 3,      // 7:00 – 10:00
  ENDGAME: 4,   // 10:00+ (mostly during enrage)
};

export const MODIFIERS = {
  LIGHTS_FLICKER: {
    id: 'lights_flicker',
    name: 'Lights Flickering',
    description: 'Room lights flicker randomly',
    tier: MODIFIER_TIER.EARLY,
    icon: '💡',
    duration: null,  // Permanent once activated
  },
  FLASHLIGHT_DRAIN_FAST: {
    id: 'flashlight_drain_fast',
    name: 'Flashlights Draining',
    description: 'Flashlight batteries drain twice as fast',
    tier: MODIFIER_TIER.EARLY,
    icon: '🔋',
    duration: null,
  },
  SHAYDE_FASTER: {
    id: 'shayde_faster',
    name: 'Shayde Accelerating',
    description: 'Shayde moves faster',
    tier: MODIFIER_TIER.MID,
    icon: '👻',
    duration: null,
  },
  FOOTPRINTS: {
    id: 'footprints',
    name: 'Leaving Footprints',
    description: 'Players leave visible footprints that Shayde can follow',
    tier: MODIFIER_TIER.MID,
    icon: '👣',
    duration: null,
  },
  ROOM_BLACKOUTS: {
    id: 'room_blackouts',
    name: 'Room Blackouts',
    description: 'Random rooms go completely dark',
    tier: MODIFIER_TIER.MID,
    icon: '🌑',
    duration: null,
  },
  DOORS_LOCK: {
    id: 'doors_lock',
    name: 'Doors Locking',
    description: 'Doors randomly lock and unlock',
    tier: MODIFIER_TIER.LATE,
    icon: '🔒',
    duration: null,
  },
  MINIMAP_DISABLED: {
    id: 'minimap_disabled',
    name: 'Minimap Offline',
    description: 'The minimap is disabled',
    tier: MODIFIER_TIER.LATE,
    icon: '🗺️',
    duration: null,
  },
  FAKE_MARKERS: {
    id: 'fake_markers',
    name: 'False Signals',
    description: 'Fake objective markers appear on the minimap',
    tier: MODIFIER_TIER.LATE,
    icon: '❓',
    duration: null,
  },
  GENERATOR_SHIFT: {
    id: 'generator_shift',
    name: 'Signals Scrambled',
    description: 'Generator markers shift on the map display',
    tier: MODIFIER_TIER.ENDGAME,
    icon: '📡',
    duration: null,
  },
  EXIT_CHANGES: {
    id: 'exit_changes',
    name: 'Exit Relocated',
    description: 'The exit gate has moved to a new location',
    tier: MODIFIER_TIER.ENDGAME,
    icon: '🚪',
    duration: null,
  },
  FAKE_GENERATORS: {
    id: 'fake_generators',
    name: 'Decoy Generators',
    description: 'Fake generators have appeared',
    tier: MODIFIER_TIER.ENDGAME,
    icon: '⚡',
    duration: null,
  },
};

// Modifier activation windows (in seconds from match start)
export const MODIFIER_SCHEDULE = {
  [MODIFIER_TIER.EARLY]: { min: 120, max: 240 },     // 2:00 – 4:00
  [MODIFIER_TIER.MID]: { min: 240, max: 420 },        // 4:00 – 7:00
  [MODIFIER_TIER.LATE]: { min: 420, max: 540 },       // 7:00 – 9:00
  [MODIFIER_TIER.ENDGAME]: { min: 480, max: 600 },    // 8:00 – 10:00
};
