export interface LeaderboardEntry {
  name: string
  score: number
  rank: number
  isPlayer: boolean
}

const HANDLES = [
  'NeonNinja', 'PulseKing', 'VoidWalker', 'ChromeGhost', 'PixelRift',
  'ArcBlaze', 'PrismFox', 'GridReaper', 'FluxDrift', 'PhaseWraith',
  'LightBend', 'RuleBreak', 'ShiftCore', 'OrbMancer', 'ZenithRun',
  'CipherAce', 'DriftBolt', 'NovaEdge', 'SyncBurst', 'QuantumK',
]

export function generateMockLeaderboard(playerScore: number, playerName: string): LeaderboardEntry[] {
  const pool = [...HANDLES].sort(() => Math.random() - 0.5)
  const [h1, h2, h3, h4] = pool

  // Spread rival scores around the player's score
  const band = Math.max(Math.round(playerScore * 0.12), 20)
  const s1 = playerScore + band + Math.round(Math.random() * band)
  const s2 = playerScore + Math.round(band * 0.2 + Math.random() * band * 0.7)
  const s3 = Math.max(0, playerScore - Math.round(band * 0.2 + Math.random() * band * 0.7))
  const s4 = Math.max(0, playerScore - band - Math.round(Math.random() * band))

  const entries: LeaderboardEntry[] = [
    { name: h1, score: s1, rank: 0, isPlayer: false },
    { name: h2, score: s2, rank: 0, isPlayer: false },
    { name: playerName, score: playerScore, rank: 0, isPlayer: true },
    { name: h3, score: s3, rank: 0, isPlayer: false },
    { name: h4, score: s4, rank: 0, isPlayer: false },
  ]

  entries.sort((x, y) => y.score - x.score)
  entries.forEach((e, i) => { e.rank = i + 1 })

  return entries
}
