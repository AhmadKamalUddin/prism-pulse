import { useState } from 'react'
import { useGameStore } from '@/store/useGameStore'
import ProgressionModal from '@/features/progression/ProgressionModal'
import SettingsModal from '@/features/settings/SettingsModal'
import LeaderboardOverlay from '@/features/play/LeaderboardOverlay'
import styles from './HomeScreen.module.css'

export default function HomeScreen() {
  const { bestScore, totalShards, goToPlay, dailyBest, dailyLastPlayed, goToDailyPlay } = useGameStore()
  const todayStr = new Date().toISOString().slice(0, 10)
  const hasDailyToday = dailyLastPlayed === todayStr && dailyBest > 0
  const [showCosmetics,   setShowCosmetics]   = useState(false)
  const [showSettings,    setShowSettings]    = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  return (
    <div className={styles.container}>

      {/* ── Top nav bar — in normal flow, always first ── */}
      <div className={styles.topBar}>
        <button
          className={styles.topBtn}
          onPointerDown={() => setShowCosmetics(true)}
          aria-label="Shop"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </button>

        <div className={styles.topCurrency}>
          <span className={styles.currencyIcon}>◆</span>
          <span className={styles.currencyValue}>{totalShards}</span>
        </div>

        <button
          className={styles.topBtn}
          onPointerDown={() => setShowSettings(true)}
          aria-label="Settings"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      {/* ── Main content — fills remaining height, scrolls if needed ── */}
      <div className={styles.mainContent}>
        <div className={styles.brand}>
          <div className={styles.orb} />
          <h1 className={styles.title}>PRISM<br />PULSE</h1>
          <p className={styles.tagline}>Rewrite the rules. Survive the shift.</p>
        </div>

        {bestScore > 0 && (
          <div className={styles.best}>
            <span className={styles.bestLabel}>BEST</span>
            <span className={styles.bestScore}>{bestScore}</span>
          </div>
        )}

        <button className={styles.playBtn} onPointerDown={goToPlay}>
          TAP TO PLAY
        </button>

        <div className={styles.dailySection}>
          {hasDailyToday && (
            <div className={styles.dailyBestRow}>
              <span className={styles.dailyBestLabel}>TODAY</span>
              <span className={styles.dailyBestScore}>{dailyBest}</span>
            </div>
          )}
          <button className={styles.dailyBtn} onPointerDown={goToDailyPlay}>
            DAILY RUN
          </button>
          <button
            className={styles.leaderboardBtn}
            onPointerDown={() => setShowLeaderboard(true)}
            disabled={!hasDailyToday}
          >
            ◈ LEADERBOARD
          </button>
        </div>

        <div className={styles.rules}>
          <span className={styles.ruleChip} data-rule="color">COLOR</span>
          <span className={styles.ruleChip} data-rule="gravity">GRAVITY</span>
          <span className={styles.ruleChip} data-rule="phase">PHASE</span>
        </div>
      </div>

      {/* ── Modals — rendered last so they layer above everything ── */}
      {showCosmetics && (
        <ProgressionModal onClose={() => setShowCosmetics(false)} />
      )}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} allowNameEdit={true} />
      )}
      {showLeaderboard && (
        <LeaderboardOverlay
          playerScore={dailyBest}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
