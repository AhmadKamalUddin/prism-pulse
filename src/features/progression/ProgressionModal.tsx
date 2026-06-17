import { useGameStore } from '@/store/useGameStore'
import styles from './ProgressionModal.module.css'

const SKINS = [
  { id: 'default', name: 'DEFAULT',       cost: 0   },
  { id: 'crystal', name: 'CRYSTAL TRAIL', cost: 50  },
  { id: 'nebula',  name: 'NEBULA SKIN',   cost: 150 },
  { id: 'void',    name: 'VOID ORB',      cost: 300 },
  { id: 'prism',   name: 'PRISM SHELL',   cost: 500 },
]

interface Props {
  onClose: () => void
}

export default function ProgressionModal({ onClose }: Props) {
  const { totalShards, unlockedSkins, equippedSkin, unlockSkin, equipSkin } = useGameStore()

  return (
    <div className={styles.backdrop}>
      <div className={styles.header}>
        <div className={styles.shardCount}>
          <span className={styles.shardIcon}>◆</span>
          {totalShards}
        </div>
        <button className={styles.closeBtn} onPointerDown={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <p className={styles.title}>COSMETICS</p>

      <div className={styles.grid}>
        {SKINS.map(skin => {
          const owned    = unlockedSkins.includes(skin.id)
          const equipped = equippedSkin === skin.id
          const canAfford = totalShards >= skin.cost

          return (
            <div
              key={skin.id}
              className={styles.card}
              data-equipped={equipped ? 'true' : 'false'}
            >
              <div className={styles.skinPreview} data-skin={skin.id} />

              <span className={styles.skinName}>{skin.name}</span>

              {skin.cost > 0 && !owned && (
                <span className={styles.skinCost}>
                  <span className={styles.skinCostIcon}>◆</span>
                  {skin.cost}
                </span>
              )}

              {owned ? (
                <button
                  className={styles.actionBtn}
                  data-variant={equipped ? 'equipped' : 'equip'}
                  onPointerDown={() => !equipped && equipSkin(skin.id)}
                  disabled={equipped}
                >
                  {equipped ? 'EQUIPPED' : 'EQUIP'}
                </button>
              ) : (
                <button
                  className={styles.actionBtn}
                  data-variant="unlock"
                  onPointerDown={() => unlockSkin(skin.id, skin.cost)}
                  disabled={!canAfford}
                >
                  UNLOCK
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
