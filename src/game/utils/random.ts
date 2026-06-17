// Mulberry32 — fast, high-quality 32-bit seeded PRNG
export function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0
  return function () {
    s |= 0
    s = (s + 0x6D2B79F5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10)  // 'YYYY-MM-DD'
}

export function getTodaySeed(): number {
  return parseInt(getTodayString().replace(/-/g, ''), 10)  // YYYYMMDD as integer
}
