import { RuleState } from '@/store/useGameStore'
import { createSeededRandom } from '@/game/utils/random'
import { createPlayer, updatePlayer, PlayerState } from './player'
import { spawnObstacles, updateObstacles, ObstacleState } from './obstacles'
import { ShardPickup, trySpawnShard, updateShards, collectShards } from './pickups'
import { checkCollisions } from './collisions'
import { Particle, updateParticles, spawnShatter } from './particles'
import { renderFrame } from '../render/renderer'
import { playPulse, playShatter, playCoin, playPass, playMilestone } from '../utils/audio'
import { vibrateTap, vibrateShatter } from '../utils/haptics'

const RULE_PARTICLE_COLORS: Record<RuleState, string> = {
  color:   '#5EEAD4',
  gravity: '#F59E0B',
  phase:   '#A78BFA',
}

export interface EngineSnapshot {
  score: number
  shards: number
  combo: number
  rule: RuleState
  dead: boolean
  quitting: boolean  // true when quit-with-shatter is in flight — skip score commit
  elapsed: number
}

export interface GameEngine {
  update: (deltaMs: number) => void
  render: (ctx: CanvasRenderingContext2D, equippedSkin?: string) => void
  tap: () => void
  togglePause: () => void
  quitWithShatter: (onComplete: () => void) => void
  getSnapshot: () => EngineSnapshot
}

interface EngineState {
  width: number
  height: number
  player: PlayerState
  obstacles: ObstacleState[]
  shardPickups: ShardPickup[]
  particles: Particle[]
  rule: RuleState
  score: number
  shards: number
  combo: number
  elapsed: number
  dead: boolean
  paused: boolean
  quitting: boolean
  spawnTimer: number
  scrollY: number
  pulseTimer: number
}

const RULES: RuleState[] = ['color', 'gravity', 'phase']

export function createEngine(width: number, height: number, seed?: number): GameEngine {
  const dpr = window.devicePixelRatio || 1
  const logicalW = width / dpr
  const logicalH = height / dpr

  const rng: () => number = seed !== undefined ? createSeededRandom(seed) : Math.random

  const state: EngineState = {
    width: logicalW,
    height: logicalH,
    player: createPlayer(logicalW, logicalH),
    obstacles: [],
    shardPickups: [],
    particles: [],
    rule: 'color',
    paused: false,
    quitting: false,
    score: 0,
    shards: 0,
    combo: 0,
    elapsed: 0,
    dead: false,
    spawnTimer: 0,
    scrollY: 0,
    pulseTimer: 0,
  }

  function tap() {
    if (state.dead) return
    const idx = RULES.indexOf(state.rule)
    const nextRule = RULES[(idx + 1) % RULES.length]
    state.rule = nextRule
    state.pulseTimer = 300

    playPulse()
    vibrateTap()

    // Micro-hop: every tap gives a small upward pulse regardless of rule
    state.player.vy -= 1.2

    // Gravity tap overrides with a deliberate directional kick
    if (nextRule === 'gravity') {
      state.player.vy = state.player.gravityFlipped ? 2 : -2
      state.player.gravityFlipped = !state.player.gravityFlipped
    }
  }

  function togglePause() {
    state.paused = !state.paused
  }

  function quitWithShatter(onComplete: () => void) {
    state.paused = false    // unfreeze so particles can animate
    state.dead = true       // stop gameplay and hide player in renderer
    state.quitting = true   // tells PlayScreen: skip score commit & results screen
    state.particles.push(...spawnShatter(
      state.player.x, state.player.y,
      RULE_PARTICLE_COLORS[state.rule]
    ))
    playShatter()
    vibrateShatter()
    setTimeout(onComplete, 800)
  }

  function update(deltaMs: number) {
    if (state.paused) return  // full freeze — nothing moves while paused

    // Particles animate through and after death
    updateParticles(state.particles, deltaMs)
    state.particles = state.particles.filter(p => p.life > 0)

    if (state.dead) return

    state.elapsed += deltaMs
    state.pulseTimer = Math.max(0, state.pulseTimer - deltaMs)

    const speed = getDifficultySpeed(state.elapsed)

    updatePlayer(state.player, state.rule, deltaMs, state.height)
    state.scrollY += speed * (deltaMs / 1000)
    state.spawnTimer += deltaMs

    const spawnInterval = getSpawnInterval(state.elapsed)
    while (state.spawnTimer >= spawnInterval) {
      const newObs = spawnObstacles(state.width, state.height, state.rule, state.elapsed, state.scrollY, rng)
      state.obstacles.push(...newObs)
      // Try spawning a shard in the safe path of each new obstacle
      for (const obs of newObs) {
        const shard = trySpawnShard(obs.segments, state.width, rng)
        if (shard) state.shardPickups.push(shard)
      }
      state.spawnTimer -= spawnInterval
    }

    updateObstacles(state.obstacles, speed, deltaMs, state.width)
    updateShards(state.shardPickups, speed, deltaMs)

    state.obstacles = state.obstacles.filter(o => !o.offscreen)
    state.shardPickups = state.shardPickups.filter(s => !s.offscreen && !s.collected)

    const result = checkCollisions(state.player, state.obstacles, state.rule, state.height)

    if (result.died) {
      state.dead = true
      state.combo = 0
      state.particles.push(...spawnShatter(
        state.player.x, state.player.y,
        RULE_PARTICLE_COLORS[state.rule]
      ))
      playShatter()
      vibrateShatter()
      return
    }

    if (result.passed > 0) {
      const prevCombo = state.combo
      state.combo += result.passed
      const multiplier = 1 + Math.floor(state.combo / 5) * 0.5
      state.score += Math.round(result.passed * 10 * multiplier)

      // Milestone sound every 5 combo, otherwise pass sound
      if (Math.floor(state.combo / 5) > Math.floor(prevCombo / 5)) {
        playMilestone()
      } else {
        playPass()
      }
    }

    const shardsGot = collectShards(
      state.shardPickups,
      state.player.x, state.player.y, state.player.radius
    )
    if (shardsGot > 0) {
      state.shards += shardsGot
      state.score += shardsGot * 5
      playCoin()
    }

    // Survival bonus: +1 per second
    state.score += Math.floor(deltaMs / 1000)
  }

  function render(ctx: CanvasRenderingContext2D, equippedSkin: string = 'default') {
    renderFrame(ctx, state.width, state.height, {
      player: state.player,
      obstacles: state.obstacles,
      shardPickups: state.shardPickups,
      particles: state.particles,
      rule: state.rule,
      score: state.score,
      elapsed: state.elapsed,
      pulseTimer: state.pulseTimer,
      dead: state.dead,
      equippedSkin,
    })
  }

  function getSnapshot(): EngineSnapshot {
    return {
      score: state.score,
      shards: state.shards,
      combo: state.combo,
      rule: state.rule,
      dead: state.dead,
      quitting: state.quitting,
      elapsed: state.elapsed,
    }
  }

  return { update, render, tap, togglePause, quitWithShatter, getSnapshot }
}

function getDifficultySpeed(elapsed: number): number {
  const base = 160
  const growth = Math.min(elapsed / 60000, 1)
  return base + growth * 120
}

function getSpawnInterval(elapsed: number): number {
  if (elapsed < 15000) return 2600
  if (elapsed < 35000) return 2200
  if (elapsed < 60000) return 1800
  return 1500
}
