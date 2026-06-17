import { useGameStore } from '@/store/useGameStore'

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
}

function hapticsOn(): boolean {
  return useGameStore.getState().hapticsEnabled
}

export function vibrateTap() {
  if (!hapticsOn() || !canVibrate()) return
  navigator.vibrate(15)
}

export function vibrateShatter() {
  if (!hapticsOn() || !canVibrate()) return
  navigator.vibrate([50, 50, 100])
}
