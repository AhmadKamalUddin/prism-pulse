import { RuleState } from '@/store/useGameStore'
import styles from './HUD.module.css'

const RULE_COLORS: Record<RuleState, string> = {
  color: '#5EEAD4',
  gravity: '#F59E0B',
  phase: '#A78BFA',
}

const RULE_LABELS: Record<RuleState, string> = {
  color: 'COLOR',
  gravity: 'GRAVITY',
  phase: 'PHASE',
}

interface Props {
  score: number
  shards: number
  combo: number
  rule: RuleState
  onPause: () => void
}

export default function HUD({ score, shards, combo, rule, onPause }: Props) {
  return (
    <div className={styles.hud}>
      <div className={styles.top}>
        <div className={styles.scoreBlock}>
          <span className={styles.scoreValue}>{score}</span>
          {combo > 1 && <span className={styles.combo}>x{combo}</span>}
        </div>
        <div
          className={styles.ruleIndicator}
          style={{ color: RULE_COLORS[rule], borderColor: RULE_COLORS[rule] }}
        >
          {RULE_LABELS[rule]}
        </div>
        <button className={styles.pauseBtn} onPointerDown={onPause} aria-label="Pause">
          ▐▐
        </button>
      </div>
      <div className={styles.shardRow}>
        <span className={styles.shardIcon}>◆</span>
        <span className={styles.shardCount}>{shards}</span>
      </div>
    </div>
  )
}
