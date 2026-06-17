import { useGameStore } from '@/store/useGameStore'

let _ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (!_ctx) {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      _ctx = new Ctx()
    } catch {
      return null
    }
  }
  if (_ctx.state === 'suspended') _ctx.resume()
  return _ctx
}

function soundOn(): boolean {
  return useGameStore.getState().soundEnabled
}

// Short downward-sweep thump — tap / rule-change feedback
export function playPulse() {
  if (!soundOn()) return
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(260, t)
  osc.frequency.exponentialRampToValueAtTime(100, t + 0.07)
  gain.gain.setValueAtTime(0.22, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.07)
}

// Noise burst + descending sawtooth — death shatter
export function playShatter() {
  if (!soundOn()) return
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime

  const bufLen = Math.ceil(ac.sampleRate * 0.35)
  const buf = ac.createBuffer(1, bufLen, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1
  const noise = ac.createBufferSource()
  noise.buffer = buf
  const nGain = ac.createGain()
  nGain.gain.setValueAtTime(0.5, t)
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  noise.connect(nGain)
  nGain.connect(ac.destination)
  noise.start(t)
  noise.stop(t + 0.35)

  const osc = ac.createOscillator()
  const oGain = ac.createGain()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(440, t)
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.3)
  oGain.gain.setValueAtTime(0.28, t)
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  osc.connect(oGain)
  oGain.connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.3)
}

// Bright ascending two-beep — shard collected
export function playCoin() {
  if (!soundOn()) return
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  for (const [freq, delay] of [[880, 0], [1320, 0.065]] as const) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'square'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t + delay)
    gain.gain.linearRampToValueAtTime(0.12, t + delay + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.055)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start(t + delay)
    osc.stop(t + delay + 0.055)
  }
}

// Soft sine blip — obstacle passed
export function playPass() {
  if (!soundOn()) return
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'sine'
  osc.frequency.value = 660
  gain.gain.setValueAtTime(0.1, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.055)
}

// Ascending C-E-G arpeggio — combo milestone
export function playMilestone() {
  if (!soundOn()) return
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  for (const [freq, delay] of [[523, 0], [659, 0.07], [784, 0.14]] as const) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.14, t + delay)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.1)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start(t + delay)
    osc.stop(t + delay + 0.1)
  }
}
