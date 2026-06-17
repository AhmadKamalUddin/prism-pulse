import { useEffect, useRef, useCallback, useState } from 'react'
import { useGameStore } from '@/store/useGameStore'
import { createEngine, GameEngine, EngineSnapshot } from '@/game/engine/engine'
import ResultsOverlay from './ResultsOverlay'
import PauseOverlay from './PauseOverlay'
import HUD from './HUD'
import styles from './PlayScreen.module.css'

export default function PlayScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<GameEngine | null>(null)
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  const { commitRunResult, goToHome, equippedSkin, playMode, playSeed, commitDailyResult } = useGameStore()

  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null)
  const [dead, setDead] = useState(false)
  const [paused, setPaused] = useState(false)
  const [finalScore, setFinalScore] = useState(0)
  const [finalShards, setFinalShards] = useState(0)

  const initEngine = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    engineRef.current = createEngine(canvas.width, canvas.height, playSeed)
    setDead(false)
    setPaused(false)
    setSnapshot(null)
    lastTimeRef.current = 0
  }, [playSeed])

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause()
    setPaused(p => !p)
  }, [])

  // Quit from pause menu: close overlay, shatter the ball, then navigate home
  const handleQuitAction = useCallback(() => {
    setPaused(false)  // dismiss overlay so canvas (with particles) is visible
    engineRef.current?.quitWithShatter(goToHome)
  }, [goToHome])

  const handleTap = useCallback(() => {
    if (dead || paused) return
    engineRef.current?.tap()
  }, [dead, paused])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      initEngine()
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [initEngine])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let stopped = false

    const loop = (timestamp: number) => {
      if (stopped) return
      const engine = engineRef.current
      if (!engine) {
        rafRef.current = requestAnimationFrame(loop)
        return
      }

      const delta = lastTimeRef.current === 0 ? 16 : timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp

      engine.update(Math.min(delta, 50))
      engine.render(ctx, equippedSkin)

      const snap = engine.getSnapshot()
      setSnapshot(snap)

      // Natural death: commit score and show results screen.
      // Skip when quitting — that path handles its own navigation via setTimeout.
      if (snap.dead && !snap.quitting && !dead) {
        setDead(true)
        setFinalScore(snap.score)
        setFinalShards(snap.shards)
        commitRunResult(snap.score, snap.shards)
        if (playMode === 'daily') commitDailyResult(snap.score)
        return  // loop stops; results overlay takes over
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      stopped = true
      cancelAnimationFrame(rafRef.current)
    }
  }, [dead, commitRunResult, playMode, commitDailyResult])

  const handleRetry = useCallback(() => {
    initEngine()
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    lastTimeRef.current = 0

    let stopped = false
    const loop = (timestamp: number) => {
      if (stopped) return
      const engine = engineRef.current
      if (!engine) { rafRef.current = requestAnimationFrame(loop); return }
      const delta = lastTimeRef.current === 0 ? 16 : timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp
      engine.update(Math.min(delta, 50))
      engine.render(ctx, equippedSkin)
      const snap = engine.getSnapshot()
      setSnapshot(snap)
      if (snap.dead && !snap.quitting) {
        setDead(true)
        setFinalScore(snap.score)
        setFinalShards(snap.shards)
        commitRunResult(snap.score, snap.shards)
        if (playMode === 'daily') commitDailyResult(snap.score)
        return
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => { stopped = true; cancelAnimationFrame(rafRef.current) }
  }, [initEngine, commitRunResult, playMode, commitDailyResult])

  return (
    <div className={styles.container}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onPointerDown={handleTap}
      />

      {/* HUD: live play only — hidden while paused so overlay has full focus */}
      {snapshot && !dead && !paused && (
        <HUD
          score={snapshot.score}
          shards={snapshot.shards}
          combo={snapshot.combo}
          rule={snapshot.rule}
          onPause={handleTogglePause}
        />
      )}

      {/* Pause overlay — pointer-events:all in CSS blocks all canvas input */}
      {paused && !dead && (
        <PauseOverlay
          onContinue={handleTogglePause}
          onQuitAction={handleQuitAction}
        />
      )}

      {/* Results overlay — shown after a natural death only */}
      {dead && (
        <ResultsOverlay
          score={finalScore}
          shards={finalShards}
          isDaily={playMode === 'daily'}
          onRetry={handleRetry}
          onHome={goToHome}
        />
      )}
    </div>
  )
}
