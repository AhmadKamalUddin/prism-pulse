import { PlayerState } from './player'
import { ObstacleState } from './obstacles'
import { RuleState } from '@/store/useGameStore'

export interface CollisionResult {
  died: boolean
  passed: number
  shardsCollected: number
}

export function checkCollisions(
  player: PlayerState,
  obstacles: ObstacleState[],
  rule: RuleState,
  height: number
): CollisionResult {
  // Death laser at bottom — always lethal, ignores invulnerability
  if (player.y + player.radius >= height - 15) {
    return { died: true, passed: 0, shardsCollected: 0 }
  }

  if (player.invulnFrames > 0) {
    return { died: false, passed: 0, shardsCollected: 0 }
  }

  let died = false
  let passed = 0

  // Hurtbox: 4px smaller than visual radius so threading the needle feels fair
  const hurtRadius = player.radius - 4

  for (const obs of obstacles) {
    if (obs.passed) continue

    // Obstacle fully scrolled below the player — top edge is past the player's feet
    const obsTopY = obs.segments.length > 0
      ? Math.min(...obs.segments.map(s => s.y))
      : obs.y

    if (obsTopY > player.y + hurtRadius + 20) {
      obs.passed = true
      passed++
      continue
    }

    for (const seg of obs.segments) {
      if (!circleRectOverlap(player.x, player.y, hurtRadius, seg.x, seg.y, seg.w, seg.h)) {
        continue
      }

      // ── gravityFork ──────────────────────────────────────────────────────
      // Under Gravity rule entering the wrong fork passage kills.
      // Under other rules both passages are freely passable.
      if (seg.forkSide !== undefined) {
        if (rule === 'gravity' && seg.forkSide !== obs.correctFork) {
          died = true
          break
        }
        continue // correct fork, or non-gravity rule → safe
      }

      // ── ghostGrid ────────────────────────────────────────────────────────
      // Ghost cells are transparent only under Phase rule.
      // Under any other rule ghost cells are solid.
      if (seg.ghost !== undefined) {
        if (seg.ghost && rule === 'phase') continue  // safe
        died = true
        break
      }

      // ── standard segments ────────────────────────────────────────────────
      if (seg.passable) continue
      // Rule-match: ring/bars/pulseWall obstacles are passable when the active
      // rule matches the segment's rule. Excludes gravityFork whose divider
      // also carries rule:'gravity' but must always be solid.
      if (
        (obs.type === 'ring' || obs.type === 'bars' || obs.type === 'pulseWall') &&
        seg.rule === rule
      ) continue
      died = true
      break
    }

    if (died) break
  }

  return { died, passed, shardsCollected: 0 }
}

function circleRectOverlap(
  cx: number, cy: number, r: number,
  rx: number, ry: number, rw: number, rh: number
): boolean {
  const nearX = Math.max(rx, Math.min(cx, rx + rw))
  const nearY = Math.max(ry, Math.min(cy, ry + rh))
  const dx = cx - nearX
  const dy = cy - nearY
  return dx * dx + dy * dy < r * r
}
