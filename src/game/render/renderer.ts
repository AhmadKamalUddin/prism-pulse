import { PlayerState } from '../engine/player'
import { ObstacleState, ObstacleSegment } from '../engine/obstacles'
import { ShardPickup } from '../engine/pickups'
import { Particle } from '../engine/particles'
import { RuleState } from '@/store/useGameStore'

const RULE_COLORS: Record<RuleState, string> = {
  color:   '#5EEAD4',
  gravity: '#F59E0B',
  phase:   '#A78BFA',
}
const BG           = '#0E0F14'
const GRID_COLOR   = 'rgba(42,46,57,0.35)'
const DANGER       = '#FB7185'
const LASER        = '#FF0000'
const GHOST_COLOR  = '#A78BFA'

interface RenderPayload {
  player: PlayerState
  obstacles: ObstacleState[]
  shardPickups: ShardPickup[]
  particles: Particle[]
  rule: RuleState
  score: number
  elapsed: number
  pulseTimer: number
  dead: boolean
  equippedSkin: string
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  payload: RenderPayload
) {
  const dpr = window.devicePixelRatio || 1
  ctx.save()
  ctx.scale(dpr, dpr)

  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)

  drawGrid(ctx, w, h, payload.elapsed)

  if (payload.pulseTimer > 0) {
    const alpha = (payload.pulseTimer / 300) * 0.12
    ctx.fillStyle = RULE_COLORS[payload.rule]
    ctx.globalAlpha = alpha
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
  }

  drawObstacles(ctx, payload.obstacles, payload.rule, w)
  drawShards(ctx, payload.shardPickups)
  if (!payload.dead) drawPlayer(ctx, payload.player, payload.rule, payload.elapsed, payload.equippedSkin)
  drawDeathLaser(ctx, w, h)
  drawParticles(ctx, payload.particles)

  ctx.restore()
}

// ─── grid ─────────────────────────────────────────────────────────────────────

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, elapsed: number) {
  const spacing = 60
  const offset = (elapsed / 5) % spacing
  ctx.strokeStyle = GRID_COLOR
  ctx.lineWidth = 0.5
  for (let y = -spacing + offset; y < h + spacing; y += spacing) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}

// ─── obstacle dispatch ────────────────────────────────────────────────────────

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  obstacles: ObstacleState[],
  rule: RuleState,
  w: number
) {
  for (const obs of obstacles) {
    if (obs.passed) continue
    switch (obs.type) {
      case 'ring':        drawRing(ctx, obs, w); break
      case 'bars':        drawBars(ctx, obs); break
      case 'pulseWall':   drawPulseWall(ctx, obs); break
      case 'ghostGrid':   drawGhostGrid(ctx, obs, rule); break
      case 'gravityFork': drawGravityFork(ctx, obs, rule); break
    }
  }
}

// ─── ring ─────────────────────────────────────────────────────────────────────

function drawRing(ctx: CanvasRenderingContext2D, obs: ObstacleState, w: number) {
  const color = RULE_COLORS[obs.segments[0]?.rule ?? 'color']
  const radius = w * 0.25
  const gapAngle = Math.PI * 0.6   // must match createRing

  ctx.save()
  ctx.translate(w / 2, obs.y)
  ctx.rotate(obs.rotation)

  ctx.beginPath()
  // Arc from 0 to (2π - gapAngle): matches segments whose baseAngle is 0-based
  ctx.arc(0, 0, radius, 0, Math.PI * 2 - gapAngle)

  ctx.strokeStyle = color
  ctx.lineWidth = 12
  ctx.lineCap = 'round'
  ctx.shadowColor = color
  ctx.shadowBlur = 22
  ctx.globalAlpha = 0.92
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0

  ctx.restore()
}

// ─── bars ─────────────────────────────────────────────────────────────────────

function drawBars(ctx: CanvasRenderingContext2D, obs: ObstacleState) {
  const color = RULE_COLORS[obs.segments[0]?.rule ?? 'color']
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  for (const seg of obs.segments) {
    if (seg.passable) {
      ctx.shadowColor = color
      ctx.shadowBlur = 8
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.5
      ctx.strokeRect(seg.x, seg.y, seg.w, seg.h)
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    } else {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.88
      ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
      ctx.globalAlpha = 1
    }
  }
  ctx.shadowBlur = 0
}

// ─── pulseWall ────────────────────────────────────────────────────────────────
// Solid cells breathe in brightness via pulsePhase.
// Gap cells show a faint animated border.

function drawPulseWall(ctx: CanvasRenderingContext2D, obs: ObstacleState) {
  const color = RULE_COLORS['color']
  const breathe = 0.65 + Math.sin(obs.pulsePhase) * 0.25  // 0.4 – 0.9

  for (const seg of obs.segments) {
    if (seg.passable) {
      const borderAlpha = 0.15 + Math.abs(Math.sin(obs.pulsePhase)) * 0.2
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.globalAlpha = borderAlpha
      ctx.strokeRect(seg.x + 1, seg.y + 1, seg.w - 2, seg.h - 2)
      ctx.globalAlpha = 1
    } else {
      ctx.shadowColor = color
      ctx.shadowBlur = 6 + Math.sin(obs.pulsePhase) * 6
      ctx.fillStyle = color
      ctx.globalAlpha = breathe
      ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }
  }
  // Vertical dividers between cells
  ctx.strokeStyle = BG
  ctx.lineWidth = 2
  ctx.globalAlpha = 0.7
  for (const seg of obs.segments) {
    ctx.strokeRect(seg.x, seg.y, seg.w, seg.h)
  }
  ctx.globalAlpha = 1
}

// ─── ghostGrid ────────────────────────────────────────────────────────────────
// Ghost cells: dashed border, semi-transparent fill — visually "absent".
// Solid cells: opaque phase-colored blocks.

function drawGhostGrid(ctx: CanvasRenderingContext2D, obs: ObstacleState, rule: RuleState) {
  const inPhase = rule === 'phase'

  for (const seg of obs.segments) {
    if (seg.ghost) {
      // Semi-transparent ghost fill
      ctx.fillStyle = GHOST_COLOR
      ctx.globalAlpha = inPhase ? 0.12 : 0.22
      ctx.fillRect(seg.x + 1, seg.y + 1, seg.w - 2, seg.h - 2)
      ctx.globalAlpha = 1

      // Dashed border
      ctx.strokeStyle = GHOST_COLOR
      ctx.lineWidth = 1.5
      ctx.globalAlpha = inPhase ? 0.4 : 0.6
      ctx.setLineDash([5, 4])
      ctx.strokeRect(seg.x + 1, seg.y + 1, seg.w - 2, seg.h - 2)
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    } else {
      ctx.shadowColor = GHOST_COLOR
      ctx.shadowBlur = 8
      ctx.fillStyle = GHOST_COLOR
      ctx.globalAlpha = 0.9
      ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }
  }

  // Grid lines
  ctx.strokeStyle = BG
  ctx.lineWidth = 2
  ctx.setLineDash([])
  for (const seg of obs.segments) {
    ctx.strokeRect(seg.x, seg.y, seg.w, seg.h)
  }
}

// ─── gravityFork ──────────────────────────────────────────────────────────────
// Divider drawn as a solid gravity-colored bar.
// Under Gravity rule: correct passage = gravity yellow, wrong = danger red.
// Under other rules: passages are open (dark neutral fill).

function drawGravityFork(ctx: CanvasRenderingContext2D, obs: ObstacleState, rule: RuleState) {
  const inGravity = rule === 'gravity'

  for (const seg of obs.segments) {
    if (seg.forkSide !== undefined) {
      // Passage segment
      if (inGravity) {
        const isCorrect = seg.forkSide === obs.correctFork
        const passColor = isCorrect ? RULE_COLORS['gravity'] : DANGER

        ctx.fillStyle = passColor
        ctx.globalAlpha = isCorrect ? 0.15 : 0.12
        ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
        ctx.globalAlpha = 1

        ctx.strokeStyle = passColor
        ctx.lineWidth = isCorrect ? 2 : 1.5
        ctx.globalAlpha = isCorrect ? 0.7 : 0.5
        ctx.strokeRect(seg.x + 1, seg.y + 1, seg.w - 2, seg.h - 2)
        ctx.globalAlpha = 1

        // Label: SAFE / ✗
        ctx.font = `bold ${Math.round(seg.h * 0.42)}px -apple-system, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = passColor
        ctx.globalAlpha = isCorrect ? 0.9 : 0.6
        ctx.fillText(
          isCorrect ? 'SAFE' : '✕',
          seg.x + seg.w / 2,
          seg.y + seg.h / 2
        )
        ctx.globalAlpha = 1
      } else {
        // Non-gravity rule: passages look like open lanes
        ctx.fillStyle = '#1A1D26'
        ctx.globalAlpha = 0.5
        ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
        ctx.globalAlpha = 1
      }
    } else {
      // Solid divider bar
      const divColor = RULE_COLORS['gravity']
      ctx.shadowColor = divColor
      ctx.shadowBlur = 8
      ctx.fillStyle = divColor
      ctx.globalAlpha = 0.88
      ctx.fillRect(seg.x, seg.y, seg.w, seg.h)
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }
  }
}

// ─── shards ───────────────────────────────────────────────────────────────────

function drawShards(ctx: CanvasRenderingContext2D, shards: ShardPickup[]) {
  for (const s of shards) {
    if (s.collected || s.offscreen) continue

    ctx.save()
    ctx.translate(s.x, s.y)
    ctx.rotate(s.rotation)

    ctx.shadowColor = '#FDE68A'
    ctx.shadowBlur = 12

    // Diamond: rotated square
    const r = s.radius
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r, 0)
    ctx.lineTo(0, r)
    ctx.lineTo(-r, 0)
    ctx.closePath()
    ctx.fillStyle = '#FDE68A'
    ctx.fill()

    // Bright centre highlight
    ctx.shadowBlur = 0
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,220,0.8)'
    ctx.fill()

    ctx.restore()
  }
}

// ─── death laser ─────────────────────────────────────────────────────────────
// Glowing danger bar at the bottom 15px of the canvas.
// Stays on top of all other layers to remain always visible.

function drawDeathLaser(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const laserY = h - 15

  // Harsh red glow gradient above the bar
  const grad = ctx.createLinearGradient(0, laserY - 40, 0, h)
  grad.addColorStop(0, 'rgba(255,0,0,0)')
  grad.addColorStop(0.5, 'rgba(255,0,0,0.10)')
  grad.addColorStop(1, 'rgba(255,0,0,0.55)')
  ctx.fillStyle = grad
  ctx.fillRect(0, laserY - 40, w, 40)

  // Solid laser bar — pure harsh red
  ctx.shadowColor = LASER
  ctx.shadowBlur = 32
  ctx.fillStyle = LASER
  ctx.globalAlpha = 1
  ctx.fillRect(0, laserY, w, 15)
  ctx.shadowBlur = 0

  // Searing white-hot leading edge
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = 10
  ctx.fillStyle = 'rgba(255,220,220,0.95)'
  ctx.fillRect(0, laserY, w, 2)
  ctx.shadowBlur = 0
}

// ─── particles ────────────────────────────────────────────────────────────────

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    if (p.life <= 0) continue
    const t = p.life / p.maxLife  // 1.0 fresh → 0.0 dead

    ctx.save()
    ctx.globalAlpha = t
    ctx.shadowColor = p.color
    ctx.shadowBlur = p.size * 2.5
    ctx.fillStyle = p.color

    // Shrink slightly as life drains for a dissolving feel
    const r = Math.max(0.5, p.size * (0.4 + 0.6 * t))
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()

    // Bright core on larger particles
    if (p.size > 3) {
      ctx.shadowBlur = 0
      ctx.globalAlpha = t * 0.7
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(p.x, p.y, r * 0.3, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}

// ─── player ───────────────────────────────────────────────────────────────────

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  rule: RuleState,
  elapsed: number,
  skin: string = 'default'
) {
  const pulse = Math.sin(elapsed / 180) * 0.15 + 0.85
  const r = p.radius * pulse

  ctx.save()

  if (skin === 'crystal') {
    // Icy blue orb with inner diamond
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.shadowColor = '#7DD3FC'
    ctx.shadowBlur = 24
    ctx.fillStyle = '#BAE6FD'
    ctx.globalAlpha = 0.92
    ctx.fill()
    ctx.shadowBlur = 0

    // Inner diamond
    const dr = r * 0.5
    ctx.beginPath()
    ctx.moveTo(p.x,      p.y - dr)
    ctx.lineTo(p.x + dr, p.y)
    ctx.lineTo(p.x,      p.y + dr)
    ctx.lineTo(p.x - dr, p.y)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 1.5
    ctx.stroke()

  } else if (skin === 'nebula') {
    // Warm amber orb with offset inner glow
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.shadowColor = '#FCD34D'
    ctx.shadowBlur = 28
    ctx.fillStyle = '#F59E0B'
    ctx.fill()
    ctx.shadowBlur = 0

    // Offset warm inner nebula
    ctx.beginPath()
    ctx.arc(p.x - r * 0.2, p.y - r * 0.2, r * 0.48, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(253,211,77,0.4)'
    ctx.fill()

    // Specular
    ctx.beginPath()
    ctx.arc(p.x - r * 0.3, p.y - r * 0.32, r * 0.18, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.fill()

  } else if (skin === 'void') {
    // Dark orb, thick glowing border
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.shadowColor = '#A78BFA'
    ctx.shadowBlur = 32
    ctx.fillStyle = '#07080C'
    ctx.fill()

    ctx.strokeStyle = '#8B5CF6'
    ctx.lineWidth = 3.5
    ctx.shadowBlur = 18
    ctx.stroke()
    ctx.shadowBlur = 0

    // Dim purple inner glow
    ctx.beginPath()
    ctx.arc(p.x, p.y, r * 0.42, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(139,92,246,0.22)'
    ctx.fill()

  } else if (skin === 'prism') {
    // Continuously cycles hue
    const hue = (elapsed * 0.05) % 360
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.shadowColor = `hsl(${hue},90%,70%)`
    ctx.shadowBlur = 28
    ctx.fillStyle = `hsl(${hue},80%,65%)`
    ctx.fill()
    ctx.shadowBlur = 0

    // Complementary inner circle
    ctx.beginPath()
    ctx.arc(p.x, p.y, r * 0.48, 0, Math.PI * 2)
    ctx.fillStyle = `hsla(${(hue + 180) % 360},70%,65%,0.35)`
    ctx.fill()

    // Specular
    ctx.beginPath()
    ctx.arc(p.x - r * 0.25, p.y - r * 0.25, r * 0.28, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fill()

  } else {
    // default: rule-colored orb with specular
    const color = RULE_COLORS[rule]
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.shadowColor = color
    ctx.shadowBlur = 20
    ctx.fillStyle = color
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.beginPath()
    ctx.arc(p.x - r * 0.25, p.y - r * 0.25, r * 0.35, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fill()
  }

  ctx.restore()
}
