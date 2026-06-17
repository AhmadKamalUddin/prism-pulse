import { useState } from 'react'
import SettingsModal from '@/features/settings/SettingsModal'
import styles from './PauseOverlay.module.css'

interface Props {
  onContinue: () => void
  onQuitAction: () => void
}

export default function PauseOverlay({ onContinue, onQuitAction }: Props) {
  const [showSettings, setShowSettings] = useState(false)

  return (
    <div className={styles.overlay}>
      <p className={styles.title}>PAUSED</p>
      <button
        className={styles.continueBtn}
        onPointerDown={onContinue}
        aria-label="Continue game"
      >
        CONTINUE
      </button>
      <button
        className={styles.settingsBtn}
        onPointerDown={() => setShowSettings(true)}
        aria-label="Open settings"
      >
        SETTINGS
      </button>
      <button
        className={styles.quitBtn}
        onPointerDown={onQuitAction}
        aria-label="Quit to main menu"
      >
        QUIT TO MENU
      </button>

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          allowNameEdit={false}
        />
      )}
    </div>
  )
}
