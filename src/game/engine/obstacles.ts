import { RuleState } from '@/store/useGameStore'

export type ObstacleType = 'ring' | 'bars' | 'pulseWall' | 'ghostGrid' | 'gravityFork'

export interface ObstacleSegment {
  x: number
  y: number
  w: number
  h: number
  passable: boolean
  rule: RuleState
  ghost?: boolean      // ghostGrid: safe under Phase rule when true
  forkSide?: string    // gravityFork: 'top' | 'bottom'
  baseAngle?: number   // ring: angle of this segment at rotation=0
  dist?: number        // ring: radial distance from ring centre
}

export interface ObstacleState {
  id: number
  type: ObstacleType
  y: number
  segments: ObstacleSegment[]
  passed: boolean
  offscreen: boolean
  rewardValue: number
  correctFork?: string  // gravityFork: 'top' | 'bottom'
  pulsePhase: number    // pulseWall: advances each frame for visual animation
  rotation: number      // ring: spinning angle in radians
}

let nextId = 0

export function spawnObstacles(
  width: number,
  _height: number,
  rule: RuleState,
  elapsed: number,
  _scrollY: number,
  rng: () => number
): ObstacleState[] {
  const type = pickType(elapsed, rng)
  const spawnY = -130
  switch (type) {
    case 'ring':        return [createRing(width, spawnY, rule, rng)]
    case 'bars':        return [createBars(width, spawnY, rule)]
    case 'pulseWall':   return [createPulseWall(width, spawnY, rng)]
    case 'ghostGrid':   return [createGhostGrid(width, spawnY)]
    case 'gravityFork': return [createGravityFork(width, spawnY, rng)]
  }
}

function pickType(elapsed: number, rng: () => number): ObstacleType {
  const r = rng()
  if (elapsed < 15000) {
    return r < 0.5 ? 'ring' : 'bars'
  }
  if (elapsed < 35000) {
    if (r < 0.34) return 'ring'
    if (r < 0.67) return 'bars'
    return 'pulseWall'
  }
  if (elapsed < 60000) {
    if (r < 0.25) return 'ring'
    if (r < 0.50) return 'bars'
    if (r < 0.75) return 'pulseWall'
    return 'ghostGrid'
  }
  if (r < 0.20) return 'ring'
  if (r < 0.40) return 'bars'
  if (r < 0.58) return 'pulseWall'
  if (r < 0.78) return 'ghostGrid'
  return 'gravityFork'
}

// ─── ring ────────────────────────────────────────────────────────────────────

function createRing(width: number, y: number, rule: RuleState, rng: () => number): ObstacleState {
  const cx = width * 0.5
  const outerR = width * 0.25
  const gapAngle = Math.PI * 0.6   // wider gap for fair threading
  const initialRotation = rng() * Math.PI * 2
  const steps = 32
  const arcStep = (Math.PI * 2 - gapAngle) / steps

  const segments: ObstacleSegment[] = []
  for (let i = 0; i < steps; i++) {
    // baseAngle is 0-based: both renderer arc and segments start at local angle 0,
    // so obs.rotation always keeps them perfectly in sync
    const angle = i * arcStep
    const nx = cx + Math.cos(angle + initialRotation) * outerR
    const ny = y + Math.sin(angle + initialRotation) * outerR
    segments.push({ x: nx - 6, y: ny - 6, w: 12, h: 12, passable: false, rule, baseAngle: angle, dist: outerR })
  }

  return { id: nextId++, type: 'ring', y, segments, passed: false, offscreen: false, rewardValue: 1, pulsePhase: 0, rotation: initialRotation }
}

// ─── bars ────────────────────────────────────────────────────────────────────

function createBars(width: number, y: number, rule: RuleState): ObstacleState {
  const gapW = width * 0.28
  const gapX = (width - gapW) / 2  // always center — player cannot move horizontally
  const barH = 20

  const segments: ObstacleSegment[] = [
    { x: 0,          y, w: gapX,                 h: barH, passable: false, rule },
    { x: gapX + gapW, y, w: width - gapX - gapW, h: barH, passable: false, rule },
    { x: gapX,        y, w: gapW,                h: barH, passable: true,  rule },
  ]

  return { id: nextId++, type: 'bars', y, segments, passed: false, offscreen: false, rewardValue: 1, pulsePhase: 0, rotation: 0 }
}

// ─── pulseWall ────────────────────────────────────────────────────────────────
// Full-width wall of 5 equal cells. 2 non-adjacent cells are passable gaps.
// pulsePhase drives a brightness animation on solid cells.

function createPulseWall(width: number, y: number, rng: () => number): ObstacleState {
  const cellW = width / 5
  const wallH = 22
  const gapOptions = [[0, 2], [1, 2], [2, 3], [2, 4]]  // index 2 (center cell) always passable
  const gaps = gapOptions[Math.floor(rng() * gapOptions.length)]

  const segments: ObstacleSegment[] = []
  for (let i = 0; i < 5; i++) {
    segments.push({
      x: i * cellW, y, w: cellW, h: wallH,
      passable: gaps.includes(i),
      rule: 'color',
    })
  }

  return {
    id: nextId++, type: 'pulseWall', y, segments,
    passed: false, offscreen: false, rewardValue: 1,
    pulsePhase: rng() * Math.PI * 2, rotation: 0,
  }
}

// ─── ghostGrid ───────────────────────────────────────────────────────────────
// 6 full-height cells across the width. Even cells are ghost (safe under Phase),
// odd cells are solid (always deadly). Under non-Phase rules all cells are deadly.

function createGhostGrid(width: number, y: number): ObstacleState {
  const cols = 5
  const cellW = width / cols
  const gridH = 52

  const segments: ObstacleSegment[] = []
  for (let i = 0; i < cols; i++) {
    segments.push({
      x: i * cellW, y, w: cellW, h: gridH,
      passable: false,
      ghost: i % 2 === 0,
      rule: 'phase',
    })
  }

  return { id: nextId++, type: 'ghostGrid', y, segments, passed: false, offscreen: false, rewardValue: 1, pulsePhase: 0, rotation: 0 }
}

// ─── gravityFork ──────────────────────────────────────────────────────────────
// Top-bottom split: two horizontal passages separated by a solid divider.
// Under Gravity rule the player must be in the correct passage (top or bottom).
// Under other rules both passages are open.
// Player navigates vertically via gravity flips to enter the correct half.

function createGravityFork(width: number, y: number, rng: () => number): ObstacleState {
  const topH = 26
  const divH = 16
  const botH = 28
  const correctFork = rng() < 0.5 ? 'top' : 'bottom'

  const segments: ObstacleSegment[] = [
    { x: 0, y,              w: width, h: topH, passable: true, forkSide: 'top',    rule: 'gravity' },
    { x: 0, y: y + topH,   w: width, h: divH, passable: false,                    rule: 'gravity' },
    { x: 0, y: y + topH + divH, w: width, h: botH, passable: true, forkSide: 'bottom', rule: 'gravity' },
  ]

  return {
    id: nextId++, type: 'gravityFork', y, segments,
    passed: false, offscreen: false, rewardValue: 2,
    correctFork, pulsePhase: 0, rotation: 0,
  }
}

// ─── update ───────────────────────────────────────────────────────────────────

export function updateObstacles(obstacles: ObstacleState[], speed: number, deltaMs: number, width: number) {
  const dt = deltaMs / 1000
  const dy = speed * dt
  const cx = width / 2

  for (const obs of obstacles) {
    obs.y += dy
    if (obs.type === 'pulseWall') {
      obs.pulsePhase += deltaMs * 0.0032
      if (obs.pulsePhase > Math.PI * 2) obs.pulsePhase -= Math.PI * 2
    }
    if (obs.type === 'ring') {
      obs.rotation += deltaMs * 0.0015
      // Recalculate each segment's position to match the spinning visual arc
      for (const seg of obs.segments) {
        if (seg.baseAngle !== undefined && seg.dist !== undefined) {
          const currentAngle = seg.baseAngle + obs.rotation
          seg.x = cx + Math.cos(currentAngle) * seg.dist - seg.w / 2
          seg.y = obs.y + Math.sin(currentAngle) * seg.dist - seg.h / 2
        }
      }
    } else {
      // Non-ring obstacles scroll their segments by dy as usual
      for (const seg of obs.segments) {
        seg.y += dy
      }
    }
  }

  for (const obs of obstacles) {
    if (obs.segments.length === 0) { obs.offscreen = obs.y > 1400; continue }
    const maxY = Math.max(...obs.segments.map(s => s.y + s.h))
    if (maxY > 1400) obs.offscreen = true
  }
}
