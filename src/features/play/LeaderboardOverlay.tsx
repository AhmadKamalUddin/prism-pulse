import { useMemo } from 'react'
import { useGameStore } from '@/store/useGameStore'
import { generateMockLeaderboard } from '@/game/utils/mockLeaderboard'
import styles from './LeaderboardOverlay.module.css'

interface Props {
  playerScore: number
  onRetry?: () => void
  onHome?: () => void
  onClose?: () => void
}

export default function LeaderboardOverlay({ playerScore, onRetry, onHome, onClose }: Props) {
  const { playerName } = useGameStore()
  const entries = useMemo(
    () => generateMockLeaderboard(playerScore, playerName),
    [playerScore, playerName]
  )

  return (
    <div className={styles.overlay}>
      <div className={styles.header}>
        <span className={styles.headerIcon}>◈</span>
        <span className={styles.headerTitle}>DAILY LEADERBOARD</span>
      </div>

      <div className={styles.list}>
        {entries.map((entry, i) => (
          <div
            key={entry.name + entry.rank}
            className={styles.row}
            data-player={entry.isPlayer ? 'true' : 'false'}
            data-top={entry.rank === 1 ? 'true' : 'false'}
            style={{ animationDelay: `${i * 55}ms` }}
          >
            <span className={styles.rank}>{entry.rank}</span>
            <span className={styles.name}>{entry.name}</span>
            <span className={styles.entryScore}>{entry.score.toLocaleString()}</span>
          </div>
        ))}
      </div>

      {onClose ? (
        <button className={styles.closeBtn} onPointerDown={onClose}>CLOSE</button>
      ) : (
        <>
          <button className={styles.retryBtn} onPointerDown={() => onRetry?.()}>
            PLAY AGAIN
          </button>
          <button className={styles.homeBtn} onPointerDown={() => onHome?.()}>
            HOME
          </button>
        </>
      )}
    </div>
  )
}
