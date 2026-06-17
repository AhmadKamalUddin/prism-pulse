import { RuleState } from '@/store/useGameStore'

export interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  gravityFlipped: boolean
  invulnFrames: number
}

export function createPlayer(w: number, h: number): PlayerState {
  return {
    x: w * 0.5,
    y: h * 0.42,        // spawn in upper-middle so player has room to fall
    vx: 0,
    vy: 0,
    radius: 14,
    gravityFlipped: false,
    invulnFrames: 60,
  }
}

// Passive sink (Color/Phase): gentle — player floats with tap spam
// Gravity rule: deliberate pull, stronger in both directions
const PASSIVE_ACCEL  = 0.004  // px/ms when not under gravity rule
const GRAVITY_ACCEL  = 0.015  // px/ms when gravity rule is active
const DAMPING        = 0.95
const MAX_VY         = 12     // px/frame hard cap

export function updatePlayer(
  p: PlayerState,
  rule: RuleState,
  deltaMs: number,
  _height: number   // no longer used for clamping — laser handles bottom
) {
  if (p.invulnFrames > 0) p.invulnFrames--

  if (rule === 'gravity') {
    // Strong deliberate pull: direction depends on flip state
    if (p.gravityFlipped) {
      p.vy -= GRAVITY_ACCEL * deltaMs  // pull UP
    } else {
      p.vy += GRAVITY_ACCEL * deltaMs  // pull DOWN
    }
  } else {
    // Color / Phase: weak passive sink so tapping keeps the player aloft
    p.vy += PASSIVE_ACCEL * deltaMs
    p.gravityFlipped = false  // reset when leaving gravity rule
  }

  p.vy *= DAMPING
  p.vy = Math.max(-MAX_VY, Math.min(MAX_VY, p.vy))

  // Direct pixel movement (no dt scale — accel already encodes deltaMs)
  p.y += p.vy

  // Top of screen: bounce back down
  if (p.y < p.radius) {
    p.y = p.radius
    p.vy = Math.abs(p.vy) * 0.4
  }
  // No bottom clamp — the death laser in collisions handles that
}
