# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Olympus Fortune** is a high-volatility video slot game inspired by Greek mythology, targeting the quality level of games like Pragmatic Play's "Gates of Olympus." The repository currently contains the complete technical specification (`olympus-fortune-technical-specification.md`) but no implementation yet.

## Technology Stack

- **Rendering**: PixiJS (WebGL-accelerated 2D rendering)
- **Animation**: GSAP (GreenSock Animation Platform)
- **Audio**: Howler.js
- **Language**: TypeScript
- **Build Tool**: Vite
- **Testing**: Vitest

## Commands (After Setup)

```bash
# Development
npm run dev          # Start dev server with HMR

# Build
npm run build        # Production build
npm run preview      # Preview production build

# Testing
npm test             # Run all tests
npm run test:watch   # Watch mode
npm run test:rtp     # RTP simulation (10M+ spins)

# Linting
npm run lint         # ESLint check
npm run lint:fix     # Auto-fix lint issues
```

## Architecture

### Layered Architecture
```
PRESENTATION LAYER   → PixiJS rendering, animations, UI, effects
GAME LOGIC LAYER     → State machine, game flow, feature controllers
MATH LAYER           → RNG, win calculation, paytable, probability engine
DATA LAYER           → Configuration, state management, event system
```

### Key Design Principles

1. **Pre-calculated Outcomes**: All spin results (symbols, wins, multipliers, tumbles) are calculated BEFORE animation starts. Animations only visualize predetermined results.

2. **Event-Driven Architecture**: Components communicate via events, not direct references. Use an EventEmitter/pub-sub pattern.

3. **Object Pooling**: Pre-create sprite pools (60+ symbols) to avoid garbage collection during gameplay.

4. **State Machine**: Game must always be in exactly ONE state (IDLE, SPINNING, STOPPING, EVALUATING, SHOWING_WINS, TUMBLING, FREE_SPINS).

## Project Structure

```
src/
├── main.ts                 # Bootstrap
├── Game.ts                 # Main orchestrator
├── config/                 # GameConfig, SymbolConfig, ReelConfig, AudioConfig
├── core/                   # Application, AssetLoader, EventEmitter
├── math/                   # RNG, MathModel, WinCalculator, Simulation
├── components/             # Grid, Symbol, SymbolPool, WinFrame
├── features/               # TumbleFeature, FreeSpinsFeature, MultiplierFeature
├── ui/                     # UIManager, SpinButton, BetSelector, BalanceDisplay
├── animations/             # AnimationController, SymbolAnimations, WinAnimations
├── audio/                  # AudioManager, SoundEffects
├── effects/                # ParticleManager, CoinExplosion, Sparkles
├── state/                  # GameState, PlayerState
├── utils/                  # MathUtils, ArrayUtils
└── types/                  # GameTypes, SymbolTypes, EventTypes
```

## Game Mechanics

### Grid & Symbols
- 6×5 grid (30 symbols)
- Scatter pays system (8+ symbols anywhere wins)
- 9 regular symbols + 1 scatter symbol
- Weighted random selection for symbol generation

### Core Features
- **Tumble/Cascade**: Winning symbols removed, new symbols drop from above
- **Multipliers**: Random multipliers (2x-500x) apply to tumble wins
- **Free Spins**: 4+ scatters trigger bonus; multipliers accumulate across all spins

### Math Targets
| Metric | Target |
|--------|--------|
| RTP | 96.50% |
| Volatility | High |
| Hit Frequency | ~25% |
| Max Win | 10,000x |
| Free Spin Trigger | ~1 in 150 spins |

## Critical Implementation Notes

1. **Win Calculation**: Use integers (cents) internally to avoid floating-point errors. Convert to display format only for UI.

2. **Animation Timing**: Reference timing constants from a single source. Sync audio precisely with visual events.

3. **Mobile**: Target 44×44px minimum touch targets. Handle audio autoplay restrictions. Test on mid-range devices.

4. **Performance**: Target 60fps, <150MB memory, <3s load time on 4G.

5. **RTP Verification**: Run 10M+ spin simulations regularly. Assert RTP within ±0.5% of target.

## Development Phases

1. **Foundation**: Project setup, core architecture, basic rendering
2. **Core Mechanics**: Grid, symbols, math model, win evaluation, basic spin
3. **Features**: Tumble system, multipliers, free spins
4. **Polish**: Animations, particles, audio, UI refinement
5. **QA & Launch**: Testing, optimization, deployment
