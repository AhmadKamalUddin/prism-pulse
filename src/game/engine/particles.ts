export interface Particle {
  x: number
  y: number
  vx: number    // px/ms
  vy: number    // px/ms
  life: number  // ms remaining
  maxLife: number
  color: string
  size: number
}

const GRAVITY = 0.0006  // px/ms², pulls particles down

export function updateParticles(particles: Particle[], deltaMs: number) {
  for (const p of particles) {
    p.vy += GRAVITY * deltaMs
    p.x += p.vx * deltaMs
    p.y += p.vy * deltaMs
    p.life -= deltaMs
  }
}

export function spawnShatter(x: number, y: number, color: string): Particle[] {
  const count = 15 + Math.floor(Math.random() * 6)  // 15-20
  const particles: Particle[] = []

  for (let i = 0; i < count; i++) {
    // Distribute angles evenly with jitter for even spread
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.9
    const speed = 0.06 + Math.random() * 0.30  // px/ms
    const life = 700 + Math.random() * 700      // 700 – 1400 ms

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.04,  // slight upward bias against laser gravity
      life,
      maxLife: life,
      color,
      size: 1.5 + Math.random() * 4.5,
    })
  }

  // A few bright white spark particles at the core for extra impact
  for (let i = 0; i < 4; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 0.12 + Math.random() * 0.18
    const life = 300 + Math.random() * 300
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.06,
      life,
      maxLife: life,
      color: '#FFFFFF',
      size: 1 + Math.random() * 2,
    })
  }

  return particles
}
