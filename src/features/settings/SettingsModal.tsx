import { useState } from 'react'
import { useGameStore } from '@/store/useGameStore'
import styles from './SettingsModal.module.css'

interface Props {
  onClose: () => void
  allowNameEdit?: boolean
}

export default function SettingsModal({ onClose, allowNameEdit = false }: Props) {
  const { playerName, setPlayerName, soundEnabled, setSoundEnabled, hapticsEnabled, setHapticsEnabled } = useGameStore()
  const [nameInput, setNameInput] = useState(playerName)

  const persist = (raw: string) => {
    const trimmed = raw.trim() || 'Player'
    setNameInput(trimmed)
    setPlayerName(trimmed)
  }

  const handleClose = () => {
    if (allowNameEdit) persist(nameInput)
    onClose()
  }

  return (
    <div className={styles.backdrop}>
      <p className={styles.title}>SETTINGS</p>

      {/* Username — only shown when opened from Home Screen */}
      {allowNameEdit && (
        <div className={styles.inputRow}>
          <span className={styles.inputLabel}>USERNAME</span>
          <input
            className={styles.nameInput}
            type="text"
            value={nameInput}
            maxLength={12}
            placeholder="Player"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            onChange={e => setNameInput(e.target.value)}
            onBlur={() => persist(nameInput)}
          />
        </div>
      )}

      <div className={styles.row}>
        <span className={styles.rowLabel}>SOUND</span>
        <button
          className={styles.toggle}
          data-on={String(soundEnabled)}
          onPointerDown={() => setSoundEnabled(!soundEnabled)}
        >
          {soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className={styles.row}>
        <span className={styles.rowLabel}>HAPTICS</span>
        <button
          className={styles.toggle}
          data-on={String(hapticsEnabled)}
          onPointerDown={() => setHapticsEnabled(!hapticsEnabled)}
        >
          {hapticsEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <button className={styles.closeBtn} onPointerDown={handleClose}>
        CLOSE
      </button>
    </div>
  )
}
