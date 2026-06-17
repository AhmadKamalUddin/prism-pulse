import { create } from 'zustand'
import { getTodayString, getTodaySeed } from '@/game/utils/random'

export type Screen = 'home' | 'play'
export type RuleState = 'color' | 'gravity' | 'phase'
export type PlayMode = 'normal' | 'daily'

export interface RunStats {
  score: number
  shards: number
  bestScore: number
}

const LS_BEST        = 'pp_best_score'
const LS_SHARDS      = 'pp_total_shards'
const LS_SKINS       = 'pp_unlocked_skins'
const LS_EQUIPPED    = 'pp_equipped_skin'
const LS_DAILY_BEST  = 'pp_daily_best'
const LS_DAILY_DATE  = 'pp_daily_date'
const LS_PLAYER_NAME = 'pp_player_name'
const LS_SOUND       = 'pp_sound_enabled'
const LS_HAPTICS     = 'pp_haptics_enabled'

function loadInt(key: string): number {
  const v = localStorage.getItem(key)
  return v ? parseInt(v, 10) || 0 : 0
}

function loadSkins(): string[] {
  try {
    const v = localStorage.getItem(LS_SKINS)
    return v ? JSON.parse(v) : ['default']
  } catch {
    return ['default']
  }
}

interface GameStore {
  screen: Screen
  bestScore: number
  totalShards: number
  lastScore: number
  lastShards: number
  unlockedSkins: string[]
  equippedSkin: string
  dailyBest: number
  dailyLastPlayed: string
  playMode: PlayMode
  playSeed: number | undefined
  playerName: string
  soundEnabled: boolean
  hapticsEnabled: boolean
  goToPlay: () => void
  goToDailyPlay: () => void
  goToHome: () => void
  commitRunResult: (score: number, shards: number) => void
  commitDailyResult: (score: number) => void
  unlockSkin: (skinId: string, cost: number) => void
  equipSkin: (skinId: string) => void
  setPlayerName: (name: string) => void
  setSoundEnabled: (v: boolean) => void
  setHapticsEnabled: (v: boolean) => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'home',
  bestScore: loadInt(LS_BEST),
  totalShards: loadInt(LS_SHARDS),
  lastScore: 0,
  lastShards: 0,
  unlockedSkins: loadSkins(),
  equippedSkin: localStorage.getItem(LS_EQUIPPED) ?? 'default',
  dailyBest: loadInt(LS_DAILY_BEST),
  dailyLastPlayed: localStorage.getItem(LS_DAILY_DATE) ?? '',
  playMode: 'normal',
  playSeed: undefined,
  playerName: localStorage.getItem(LS_PLAYER_NAME) ?? 'Player',
  soundEnabled:   localStorage.getItem(LS_SOUND)   !== 'false',
  hapticsEnabled: localStorage.getItem(LS_HAPTICS) !== 'false',

  goToPlay:      () => set({ screen: 'play', playMode: 'normal', playSeed: undefined }),
  goToDailyPlay: () => set({ screen: 'play', playMode: 'daily', playSeed: getTodaySeed() }),
  goToHome:      () => set({ screen: 'home' }),

  commitRunResult: (score, shards) => {
    const { bestScore, totalShards } = get()
    const newBest = score > bestScore ? score : bestScore
    const newShards = totalShards + shards
    localStorage.setItem(LS_BEST, String(newBest))
    localStorage.setItem(LS_SHARDS, String(newShards))
    set({ lastScore: score, lastShards: shards, bestScore: newBest, totalShards: newShards })
  },

  commitDailyResult: (score) => {
    const { dailyBest, dailyLastPlayed } = get()
    const today = getTodayString()
    const newBest = dailyLastPlayed === today ? Math.max(dailyBest, score) : score
    localStorage.setItem(LS_DAILY_BEST, String(newBest))
    localStorage.setItem(LS_DAILY_DATE, today)
    set({ dailyBest: newBest, dailyLastPlayed: today })
  },

  unlockSkin: (skinId, cost) => {
    const { totalShards, unlockedSkins } = get()
    if (totalShards < cost || unlockedSkins.includes(skinId)) return
    const newShards = totalShards - cost
    const newSkins = [...unlockedSkins, skinId]
    localStorage.setItem(LS_SHARDS, String(newShards))
    localStorage.setItem(LS_SKINS, JSON.stringify(newSkins))
    set({ totalShards: newShards, unlockedSkins: newSkins })
  },

  equipSkin: (skinId) => {
    localStorage.setItem(LS_EQUIPPED, skinId)
    set({ equippedSkin: skinId })
  },

  setPlayerName: (name) => {
    localStorage.setItem(LS_PLAYER_NAME, name)
    set({ playerName: name })
  },

  setSoundEnabled: (v) => {
    localStorage.setItem(LS_SOUND, String(v))
    set({ soundEnabled: v })
  },

  setHapticsEnabled: (v) => {
    localStorage.setItem(LS_HAPTICS, String(v))
    set({ hapticsEnabled: v })
  },
}))
