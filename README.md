![Prism Pulse Banner](docs/banner.png)

# Prism Pulse ☄️

### *Rewrite the rules. Survive the shift.*

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white&labelColor=20232a)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)

---

## The Hook

Prism Pulse isn't just a reflex game — it's a **reality-bending arcade experience** that forces your brain to operate on multiple frequencies at once. Every tap doesn't just move your player; it *shifts the laws of physics*. One moment color is your shield, the next gravity has flipped and the rules you memorized are dead.

The moment you think you've got it figured out, the pulse shifts again.

---

## Core Mechanics

- **🎨 Color Shift** — Tap to align your frequency. Obstacles that share your color become passable — everything else is lethal.
- **🌀 Gravity Shift** — Tap to flip gravity and choose your lane. One path is safe. The other ends your run. Pick fast.
- **👻 Phase Shift** — Tap to turn intangible. Ghost through solid barriers that would otherwise shatter you on contact.

The rule cycles on every tap. The obstacles never stop. The only way forward is adaptation.

---

## Key Features

| Feature | Description |
|---|---|
| **📱 Progressive Web App** | Install directly from Safari — plays fullscreen with no browser UI, indistinguishable from a native app |
| **🔊 Synthesized Web Audio** | Every tap, death, and shard collection has a hand-crafted sound built entirely with the Web Audio API — zero audio files |
| **📳 Haptic Feedback** | Native vibration patterns via the Vibration API — a crisp 15ms pulse on tap, a three-beat shatter on death |
| **📅 Daily Seeded Runs** | A mulberry32 PRNG seeds each day's obstacle sequence — everyone on the same date faces the exact same run |
| **🏆 Daily Leaderboard** | Compare your daily score against a dynamically generated rival board, with your row highlighted in neon teal |
| **💎 Shard Economy** | Collect shards mid-run to unlock cosmetic player skins in the progression shop |
| **⚙️ Context-Aware Settings** | Sound, haptics, and username controls live in a settings modal that adapts to where it's opened from |

---

## Tech Stack

- **React 18** — UI layer and screen routing
- **TypeScript** — End-to-end type safety across the engine and store
- **Vite** — Sub-second HMR dev server and optimized production builds
- **HTML5 Canvas** — 60fps game loop rendered entirely with the 2D Canvas API
- **Zustand** — Lightweight global store with localStorage persistence
- **Web Audio API** — Fully synthesized sound design, no external audio files
- **Vibration API** — Haptic feedback for tap and death events
- **CSS Modules** — Scoped, zero-conflict styling with a neon arcade design language
- **PWA Manifest** — `standalone` display mode, portrait lock, and dark splash screen

---

## Getting Started

Clone the repo and run it locally in under a minute:

```bash
# 1. Clone
git clone https://github.com/AhmadKamalUddin/prism-pulse.git
cd prism-pulse

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open `http://localhost:5173` in your browser.

**To play as a PWA on iPhone:** open the dev server URL in Safari → tap the Share icon → *Add to Home Screen*. The game will launch fullscreen with no browser chrome.

---

## License

Copyright (c) 2026 Ahmad Kamal Uddin. **All Rights Reserved.**

This project is proprietary software. You may not use, copy, modify, distribute, or sublicense any part of this codebase without explicit written permission from the author. See the [LICENSE](LICENSE) file for full terms.
