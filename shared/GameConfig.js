/**
 * Shayde — Game Balance Configuration
 * 
 * Every tunable gameplay value lives here.
 * Server uses these directly. Client receives them at game start.
 * Change values here to balance the game — no hunting through code.
 */

export const BALANCE = {
  // ─── Health ──────────────────────────────────────────────
  MAX_HEALTH: 100,
  GAS_DRAIN_RATE: 2,                    // HP/sec in poisonous gas
  GAS_DRAIN_RATE_SOLO: 1.4,            // HP/sec (70% of normal)
  MEDKIT_HEAL: 40,                      // % HP restored per medkit
  REVIVE_HEALTH: 40,                    // % HP on revive
  REVIVE_HEALTH_SOLO_AUTO: 25,          // % HP on solo auto-revive

  // ─── Sanity ──────────────────────────────────────────────
  MAX_SANITY: 100,
  SANITY_DRAIN_DARKNESS: 3,             // %/sec in complete darkness
  SANITY_DRAIN_SHAYDE_NEAR: 5,          // %/sec when Shayde is nearby (unseen)
  SANITY_DRAIN_SHAYDE_SEEN: 8,          // %/sec when Shayde is visible
  SANITY_DRAIN_ISOLATION: 1,            // %/sec when no teammates nearby
  SANITY_DRAIN_WITNESS_DOWN: 15,        // instant % when teammate downed
  SANITY_REGEN_TEAMMATES: 1,            // %/sec when near teammates
  SANITY_TABLET_RESTORE: 35,            // % restored per tablet
  SANITY_TEAMMATE_RANGE: 200,           // pixels — range for "near" check

  // Sanity effect thresholds
  SANITY_THRESHOLD_MILD: 75,            // Subtle film grain
  SANITY_THRESHOLD_MODERATE: 50,        // Shadow figures, whispers
  SANITY_THRESHOLD_SEVERE: 25,          // Heavy distortion, hallucinations
  SANITY_THRESHOLD_CRITICAL: 10,        // Extreme effects

  // ─── Flashlight / Battery ────────────────────────────────
  MAX_BATTERY: 100,
  BATTERY_DRAIN_RATE: 1.5,             // %/sec while flashlight ON
  BATTERY_DRAIN_FAST: 3.0,             // %/sec with modifier active
  BATTERY_PICKUP_RESTORE: 50,          // % restored per battery pickup
  FLASHLIGHT_RADIUS: 200,              // pixels — light radius
  FLASHLIGHT_CONE_ANGLE: 45,           // degrees — cone width
  FLASHLIGHT_DIM_THRESHOLD: 25,        // % battery — starts dimming
  FLASHLIGHT_FLICKER_THRESHOLD: 10,    // % battery — starts flickering

  // ─── Match Timer ─────────────────────────────────────────
  MATCH_DURATION: 600,                  // seconds (10 minutes)
  MATCH_DURATION_SOLO: 720,            // seconds (12 minutes)
  ENRAGE_TIME: 480,                    // seconds (8 min mark) — Shayde enrages
  COUNTDOWN_WARNING: 120,              // seconds remaining — show warning

  // ─── Downed / Revival ────────────────────────────────────
  DOWNED_BLEEDOUT: 60,                 // seconds before elimination
  REVIVE_DURATION: 5,                  // seconds (hold to revive)
  REVIVE_RANGE: 2,                     // tiles — max distance to start revive
  SOLO_AUTO_REVIVE_DELAY: 10,          // seconds — solo auto-revive time
  SOLO_MAX_AUTO_REVIVES: 1,            // only 1 auto-revive in solo

  // ─── Shayde (Normal) ────────────────────────────────────
  SHAYDE_PATROL_SPEED: 60,             // px/sec
  SHAYDE_CHASE_SPEED: 120,             // px/sec
  SHAYDE_DETECTION_RADIUS: 200,        // pixels
  SHAYDE_LOS_RANGE: 300,               // pixels — line of sight
  SHAYDE_SEARCH_DURATION: 15,          // seconds
  SHAYDE_PATROL_PAUSE: 2,              // seconds at each waypoint
  SHAYDE_CATCH_RANGE: 40,              // pixels — downed on contact
  SHAYDE_SPAWN_GRACE: 10,              // seconds — ignores players after match start

  // ─── Shayde (Solo) ──────────────────────────────────────
  SHAYDE_PATROL_SPEED_SOLO: 48,        // 80% of normal
  SHAYDE_CHASE_SPEED_SOLO: 102,        // 85% of normal
  SHAYDE_DETECTION_SOLO: 150,          // 75% of normal

  // ─── Shayde (Enrage — activates at ENRAGE_TIME) ─────────
  SHAYDE_ENRAGE_PATROL: 90,            // +50%
  SHAYDE_ENRAGE_CHASE: 180,            // +50%
  SHAYDE_ENRAGE_DETECTION: 400,        // doubled
  SHAYDE_ENRAGE_SEARCH: 25,            // seconds

  // ─── Items (Multiplayer) ────────────────────────────────
  FUEL_CELLS_MULTI: 7,
  GENERATORS_MULTI: 6,
  MEDKITS_MULTI: 6,
  BATTERIES_MULTI: 9,
  SANITY_TABLETS_MULTI: 5,

  // ─── Items (Solo) ───────────────────────────────────────
  FUEL_CELLS_SOLO: 5,
  GENERATORS_SOLO: 4,
  MEDKITS_SOLO: 8,
  BATTERIES_SOLO: 10,
  SANITY_TABLETS_SOLO: 7,

  // ─── Interaction ────────────────────────────────────────
  INTERACT_RANGE: 1.5,                 // tiles — max distance for interactions
  PICKUP_RANGE: 1.5,                   // tiles — max distance for item pickups
  GENERATOR_INSERT_TIME: 3,            // seconds — hold to insert fuel cell
};
