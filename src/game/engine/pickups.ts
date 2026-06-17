import { ObstacleSegment } from './obstacles'

export interface ShardPickup {
  id: number
  x: number
  y: number
  radius: number
  collected: boolean
  offscreen: boolean
  rotation: number
}

let nextShardId = 0
const SPAWN_CHANCE = 0.42

export function trySpawnShard(segments: ObstacleSegment[], width: number, rng: () => number): ShardPickup | null {
  if (rng() > SPAWN_CHANCE) return null
  // Safe paths: explicitly passable segments and ghost cells (safe under Phase)
  const candidates = segments.filter(s => s.passable || s.ghost === true)
  if (candidates.length === 0) return null
  const seg = candidates[Math.floor(rng() * candidates.length)]
  return {
    id: nextShardId++,
    x: width / 2,  // player has no horizontal movement — always spawn at center
    y: seg.y + seg.h * 0.5,
    radius: 5,
    collected: false,
    offscreen: false,
    rotation: rng() * Math.PI,
  }
}

export function updateShards(shards: ShardPickup[], speed: number, deltaMs: number) {
  const dt = deltaMs / 1000
  const dy = speed * dt
  for (const s of shards) {
    s.y += dy
    s.rotation += deltaMs * 0.003
    if (s.y > 1400) s.offscreen = true
  }
}

export function collectShards(
  shards: ShardPickup[],
  px: number, py: number, pr: number
): number {
  let count = 0
  for (const s of shards) {
    if (s.collected || s.offscreen) continue
    const dx = px - s.x
    const dy = py - s.y
    if (dx * dx + dy * dy < (pr + s.radius + 8) * (pr + s.radius + 8)) {
      s.collected = true
      count++
    }
  }
  return count
}
