let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  // Resume if suspended (required by mobile Safari autoplay policy)
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function beep(opts: {
  frequency: number
  type: OscillatorType
  gainPeak: number
  attackMs: number
  decayMs: number
  startTime?: number
}) {
  const ac = getCtx()
  const { frequency, type, gainPeak, attackMs, decayMs, startTime } = opts
  const t = startTime ?? ac.currentTime

  const osc = ac.createOscillator()
  const gain = ac.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(frequency, t)

  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(gainPeak, t + attackMs / 1000)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + (attackMs + decayMs) / 1000)

  osc.connect(gain)
  gain.connect(ac.destination)

  osc.start(t)
  osc.stop(t + (attackMs + decayMs) / 1000)
}

// Called on every Rule Tap — short tonal tick, frequency varies by rule
const RULE_FREQS: Record<string, number> = {
  color: 880,
  gravity: 660,
  phase: 1100,
}

export function playTap(rule: string) {
  beep({
    frequency: RULE_FREQS[rule] ?? 880,
    type: 'sine',
    gainPeak: 0.18,
    attackMs: 4,
    decayMs: 80,
  })
}

// Called when player successfully passes an obstacle gate
export function playPass() {
  const ac = getCtx()
  const t = ac.currentTime
  // Two-note chord: root + fifth
  beep({ frequency: 523, type: 'sine', gainPeak: 0.12, attackMs: 4, decayMs: 120, startTime: t })
  beep({ frequency: 784, type: 'sine', gainPeak: 0.08, attackMs: 4, decayMs: 120, startTime: t })
}

// Called on player death — low thud + descending tone
export function playDeath() {
  const ac = getCtx()
  const t = ac.currentTime

  // Thud
  beep({ frequency: 80, type: 'sawtooth', gainPeak: 0.3, attackMs: 2, decayMs: 200, startTime: t })

  // Descending whine
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(440, t)
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.35)
  gain.gain.setValueAtTime(0.15, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.45)
}

// Called on milestone / shard collect — bright ping
export function playMilestone() {
  beep({ frequency: 1318, type: 'sine', gainPeak: 0.14, attackMs: 4, decayMs: 200 })
}
