import { useState } from 'react'
import { useGameStore } from '@/store/useGameStore'
import LeaderboardOverlay from './LeaderboardOverlay'
import styles from './ResultsOverlay.module.css'

interface Props {
  score: number
  shards: number
  isDaily?: boolean
  onRetry: () => void
  onHome: () => void
}

const UNLOCK_TIERS = [
  { cumulative: 50,  name: 'Crystal Trail' },
  { cumulative: 150, name: 'Nebula Skin' },
  { cumulative: 300, name: 'Void Orb' },
  { cumulative: 500, name: 'Prism Shell' },
]

function getUnlockProgress(totalShards: number) {
  let prevThreshold = 0
  for (const tier of UNLOCK_TIERS) {
    if (totalShards < tier.cumulative) {
      const tierSize = tier.cumulative - prevThreshold
      const progress = (totalShards - prevThreshold) / tierSize
      return {
        progress: Math.max(0, Math.min(1, progress)),
        name: tier.name,
        remaining: tier.cumulative - totalShards,
      }
    }
    prevThreshold = tier.cumulative
  }
  return { progress: 1, name: 'All unlocked', remaining: 0 }
}

export default function ResultsOverlay({ score, shards, isDaily, onRetry, onHome }: Props) {
  const { bestScore, totalShards } = useGameStore()
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const isNewBest = score >= bestScore && score > 0
  const unlock = getUnlockProgress(totalShards)

  if (showLeaderboard) {
    return (
      <LeaderboardOverlay
        playerScore={score}
        onRetry={onRetry}
        onHome={onHome}
      />
    )
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        {isNewBest && <div className={styles.newBest}>NEW BEST</div>}
        {isDaily && <div className={styles.dailyBadge}>DAILY RUN</div>}
        <div className={styles.scoreLabel}>SCORE</div>
        <div className={styles.score}>{score}</div>
        <div className={styles.shards}>
          <span className={styles.shardIcon}>◆</span>
          <span>+{shards} shards</span>
        </div>
        {!isNewBest && bestScore > 0 && (
          <div className={styles.prevBest}>Best: {bestScore}</div>
        )}
      </div>

      <div className={styles.progressSection}>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>Next unlock</span>
          <span className={styles.progressName}>{unlock.name}</span>
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${unlock.progress * 100}%` }}
          />
        </div>
        <div className={styles.progressMeta}>
          <span>{totalShards} shards total</span>
          {unlock.remaining > 0 && <span>{unlock.remaining} to go</span>}
        </div>
      </div>

      <button className={styles.retryBtn} onPointerDown={onRetry}>
        RETRY
      </button>

      {isDaily && (
        <button
          className={styles.leaderboardBtn}
          onPointerDown={() => setShowLeaderboard(true)}
        >
          VIEW LEADERBOARD
        </button>
      )}

      <button className={styles.homeBtn} onPointerDown={onHome}>
        HOME
      </button>
    </div>
  )
}
