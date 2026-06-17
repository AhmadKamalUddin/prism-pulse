import { useGameStore } from '@/store/useGameStore'
import HomeScreen from '@/features/home/HomeScreen'
import PlayScreen from '@/features/play/PlayScreen'

export default function App() {
  const screen = useGameStore((s) => s.screen)

  return (
    <div className="app-root">
      {screen === 'home' && <HomeScreen />}
      {screen === 'play' && <PlayScreen />}
    </div>
  )
}
