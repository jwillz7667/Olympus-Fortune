# Olympus Fortune: Complete Technical Specification
## A Professional Slot Game Development Guide

**Document Version:** 1.0  
**Target Quality Benchmark:** Pragmatic Play (Gates of Olympus, Sweet Bonanza)  
**Intended Audience:** LLM Coding Assistants & Development Teams  

---

# Document Purpose

This specification provides everything needed to build a professional-quality slot game from scratch. It is written as a comprehensive guide that explains not just WHAT to build, but WHY each decision is made and HOW each system should work together.

**How to Use This Document:**
1. Read each section in order - they build upon each other
2. Implement one phase at a time, testing before moving to the next
3. Refer back to this document when making architectural decisions
4. Use the detailed explanations to understand the reasoning behind each feature

---

# Table of Contents

1. [Game Vision & Core Concept](#part-1-game-vision--core-concept)
2. [Technical Architecture Overview](#part-2-technical-architecture-overview)
3. [Technology Stack Deep Dive](#part-3-technology-stack-deep-dive)
4. [Project Structure & Organization](#part-4-project-structure--organization)
5. [The Math Model - Heart of the Game](#part-5-the-math-model---heart-of-the-game)
6. [Core Game Loop & State Machine](#part-6-core-game-loop--state-machine)
7. [The Grid & Symbol System](#part-7-the-grid--symbol-system)
8. [Reel Mechanics & Spin Animation](#part-8-reel-mechanics--spin-animation)
9. [Win Evaluation System](#part-9-win-evaluation-system)
10. [Tumble/Cascade Feature](#part-10-tumblecascade-feature)
11. [Multiplier System](#part-11-multiplier-system)
12. [Free Spins Bonus Feature](#part-12-free-spins-bonus-feature)
13. [User Interface Design](#part-13-user-interface-design)
14. [Animation System](#part-14-animation-system)
15. [Audio Design & Implementation](#part-15-audio-design--implementation)
16. [Particle Effects & Visual Polish](#part-16-particle-effects--visual-polish)
17. [Responsive Design & Mobile Support](#part-17-responsive-design--mobile-support)
18. [Performance Optimization](#part-18-performance-optimization)
19. [Testing & Quality Assurance](#part-19-testing--quality-assurance)
20. [Development Phases & Milestones](#part-20-development-phases--milestones)
21. [Asset Requirements & Specifications](#part-21-asset-requirements--specifications)
22. [Common Pitfalls & Solutions](#part-22-common-pitfalls--solutions)

---

# Part 1: Game Vision & Core Concept

## 1.1 What We're Building

**Olympus Fortune** is a high-volatility video slot game inspired by Greek mythology, specifically designed to match the quality and engagement of top-tier games like Pragmatic Play's "Gates of Olympus."

### Core Experience Goals

| Goal | Description | Why It Matters |
|------|-------------|----------------|
| **Excitement** | Every spin should feel potentially life-changing | High volatility creates anticipation and memorable moments |
| **Visual Polish** | AAA-quality graphics and smooth animations | Players judge quality in the first 3 seconds |
| **Satisfying Feedback** | Every action has clear, rewarding feedback | Creates dopamine loops that keep players engaged |
| **Fair & Transparent** | Clear rules, visible RTP, honest gameplay | Builds trust and meets regulatory requirements |

### What Makes This Game Special

1. **Scatter Pays System**: Unlike traditional payline slots, symbols pay anywhere on the grid. This creates more frequent wins and a unique visual experience where the entire screen participates in every win.

2. **Tumble Mechanics**: Winning symbols disappear and new ones fall from above. This creates chain reactions where a single spin can produce multiple wins - the core excitement loop.

3. **Accumulating Multipliers**: Random multipliers land during tumbles and stack together. In free spins, they accumulate across all spins, creating the potential for massive wins.

4. **Zeus Character**: A animated character (Zeus) reacts to gameplay, throws lightning during big wins, and creates an emotional connection with players.

## 1.2 Target Player Experience

**The Ideal Spin Sequence:**

```
1. Player clicks SPIN
   → Satisfying button press feedback
   → Reels blur and spin with energy
   → Anticipation builds

2. Reels stop dramatically
   → Each column stops with a bounce
   → Sound punctuates each stop
   → Player scans for matching symbols

3. Win evaluation (if winning)
   → Winning symbols highlight and pulse
   → Win amount ticks up
   → Symbols explode/disappear (tumble)

4. Tumble cascade
   → New symbols rain down from above
   → Check for new wins
   → Multipliers may appear
   → Repeat until no more wins

5. Celebration (if big win)
   → Screen-filling effects
   → Zeus animation celebration
   → Win amount showcased dramatically

6. Return to idle
   → Balance updates
   → Ready for next spin
```

## 1.3 Key Metrics & Targets

| Metric | Target | Notes |
|--------|--------|-------|
| RTP (Return to Player) | 96.50% | Industry standard for high-quality slots |
| Volatility | High | Rare but large wins |
| Hit Frequency | ~25% | Percentage of spins with any win |
| Max Win | 10,000x | Maximum possible win per spin |
| Average Spin Duration | 3-4 seconds | Base game without features |
| Free Spin Trigger Rate | ~1 in 150 spins | Keeps bonus rare but achievable |

---

# Part 2: Technical Architecture Overview

## 2.1 High-Level Architecture

The game follows a layered architecture that separates concerns and makes the codebase maintainable:

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER                       │
│  (PixiJS rendering, animations, UI components, effects)      │
├─────────────────────────────────────────────────────────────┤
│                      GAME LOGIC LAYER                        │
│  (State machine, game flow, feature controllers)             │
├─────────────────────────────────────────────────────────────┤
│                       MATH LAYER                             │
│  (RNG, win calculation, paytable, probability engine)        │
├─────────────────────────────────────────────────────────────┤
│                       DATA LAYER                             │
│  (Configuration, state management, event system)             │
└─────────────────────────────────────────────────────────────┘
```

### Why This Architecture?

1. **Separation of Concerns**: The math engine doesn't know about graphics. The UI doesn't know about probability. This makes each part testable and replaceable.

2. **Server-Ready**: The math layer can be extracted and moved server-side for real-money games without changing the presentation layer.

3. **Testability**: The math model can be simulated millions of times to verify RTP without needing to render anything.

4. **Maintainability**: Changing visual effects doesn't risk breaking game logic.

## 2.2 Core Systems Overview

### System 1: Application Core
- Manages PixiJS application lifecycle
- Handles responsive scaling
- Controls render loop (60fps target)
- Manages asset loading and caching

### System 2: Event Bus
- Decouples components from each other
- Enables reactive updates (balance changes, wins, etc.)
- Provides event history for debugging
- Allows features to communicate without direct references

### System 3: State Machine
- Tracks current game phase (IDLE, SPINNING, TUMBLING, etc.)
- Prevents invalid state transitions (can't spin while already spinning)
- Manages game flow from spin start to completion
- Handles interrupts and edge cases

### System 4: Math Model
- Generates random outcomes
- Calculates wins based on paytable
- Determines multiplier appearances
- Handles free spin triggers and payouts

### System 5: Rendering Pipeline
- Background layer (static scenery)
- Grid layer (symbols, reels)
- Effects layer (particles, highlights)
- UI layer (buttons, displays)
- Popup layer (big wins, menus)

## 2.3 Data Flow

Understanding how data flows through the system is critical:

```
User Input (SPIN)
       │
       ▼
┌──────────────────┐
│   State Machine  │ ─── Validates action is allowed
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│    Math Model    │ ─── Generates complete spin result
└────────┬─────────┘     (symbols, wins, multipliers, features)
         │
         ▼
┌──────────────────┐
│  Animation Queue │ ─── Plans all visual sequences
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│    Renderer      │ ─── Executes animations
└────────┬─────────┘     (reels spin, symbols land, wins show)
         │
         ▼
┌──────────────────┐
│   Event Emitter  │ ─── Broadcasts completion
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│    UI Updates    │ ─── Balance, win display refresh
└──────────────────┘
```

**Critical Insight**: The entire spin result (all tumbles, all wins, all multipliers) is calculated BEFORE any animation starts. The animations are purely visual - they don't determine outcomes. This is essential for fairness and enables smooth animation sequencing.

---

# Part 3: Technology Stack Deep Dive

## 3.1 Why PixiJS?

PixiJS is the industry standard for HTML5 slot games. Here's why:

| Factor | PixiJS Advantage |
|--------|------------------|
| **Performance** | WebGL-accelerated, handles thousands of sprites at 60fps |
| **Bundle Size** | ~150KB minified - fast loading on mobile |
| **Flexibility** | Low-level control without being too complex |
| **Industry Adoption** | Used by most major slot providers |
| **Spine Support** | Official Spine runtime integration |
| **Maturity** | Battle-tested, stable, well-documented |

### What PixiJS IS:
- A rendering engine (draws things to screen efficiently)
- A display object hierarchy (containers, sprites, text)
- A texture management system
- An interaction system (clicks, touches)

### What PixiJS IS NOT:
- A game engine (no built-in game logic)
- A physics engine (no collision detection)
- An animation library (basic tweening only)
- A sound engine (no audio support)

This is why we supplement it with GSAP and Howler.

## 3.2 Why GSAP for Animation?

GSAP (GreenSock Animation Platform) is the gold standard for web animation:

**Key Features We'll Use:**
- **Timeline Sequencing**: Chain animations with precise timing
- **Easing Functions**: Professional-quality motion curves
- **Property Animation**: Animate any numeric property
- **Performance**: Optimized for 60fps, works with PixiJS

**Example Use Cases:**
- Reel spin start/stop with bounce easing
- Symbol scale/fade animations for wins
- UI element transitions
- Big win number counter rollup

## 3.3 Why Howler.js for Audio?

Browser audio is notoriously difficult. Howler abstracts the complexity:

**Key Features:**
- **Web Audio API** with HTML5 Audio fallback
- **Sprite Support**: Multiple sounds in one file (reduces HTTP requests)
- **Format Fallbacks**: MP3/OGG/WAV automatic selection
- **Mobile Handling**: Manages autoplay restrictions
- **Spatial Audio**: Potential for stereo effects

## 3.4 Why TypeScript?

TypeScript catches bugs before they reach players:

**Benefits for Slot Development:**
- Catch type mismatches (passing wrong symbol type)
- IDE autocomplete for faster development
- Self-documenting interfaces
- Refactoring confidence
- Better team collaboration

## 3.5 Development Tooling

### Vite (Build Tool)
- Instant hot module replacement during development
- Optimized production builds
- Native TypeScript support
- Fast cold starts

### Vitest (Testing)
- Compatible with Vite
- Fast test execution
- Essential for math model verification

---

# Part 4: Project Structure & Organization

## 4.1 Directory Philosophy

The project structure follows these principles:

1. **Feature-based organization**: Related code lives together
2. **Clear naming**: File names indicate purpose
3. **Flat when possible**: Avoid deep nesting
4. **Index exports**: Clean import paths

## 4.2 Detailed Structure Explanation

```
src/
├── main.ts                 # Bootstrap - initializes everything
├── Game.ts                 # Main orchestrator - coordinates all systems
│
├── config/                 # All configuration in one place
│   ├── GameConfig.ts       # Canvas size, grid dimensions, timing
│   ├── SymbolConfig.ts     # Symbol definitions, weights, payouts
│   ├── ReelConfig.ts       # Reel strip layouts (if using strips)
│   └── AudioConfig.ts      # Sound file mappings, volume levels
│
├── core/                   # Foundation systems
│   ├── Application.ts      # PixiJS wrapper, responsive handling
│   ├── AssetLoader.ts      # Loads and caches all assets
│   └── EventEmitter.ts     # Pub/sub event system
│
├── math/                   # Pure logic, no graphics
│   ├── RNG.ts              # Random number generation
│   ├── MathModel.ts        # Main math engine
│   ├── WinCalculator.ts    # Evaluates winning combinations
│   └── Simulation.ts       # RTP verification tools
│
├── components/             # Visual game pieces
│   ├── Grid.ts             # Main symbol grid
│   ├── Symbol.ts           # Individual symbol sprite
│   ├── SymbolPool.ts       # Object pooling for performance
│   └── WinFrame.ts         # Highlight effect for winners
│
├── features/               # Specific game mechanics
│   ├── TumbleFeature.ts    # Cascade logic
│   ├── FreeSpinsFeature.ts # Bonus round controller
│   └── MultiplierFeature.ts # Multiplier handling
│
├── ui/                     # User interface
│   ├── UIManager.ts        # Coordinates all UI
│   ├── SpinButton.ts       # Main action button
│   ├── BetSelector.ts      # Bet amount controls
│   ├── BalanceDisplay.ts   # Shows player balance
│   └── WinPopup.ts         # Big win celebrations
│
├── animations/             # Animation controllers
│   ├── AnimationController.ts  # Coordinates animation sequences
│   ├── SymbolAnimations.ts     # Symbol-specific animations
│   └── WinAnimations.ts        # Win celebration sequences
│
├── audio/                  # Sound management
│   ├── AudioManager.ts     # Main audio controller
│   └── SoundEffects.ts     # SFX trigger functions
│
├── effects/                # Particle systems & visual effects
│   ├── ParticleManager.ts  # Manages all particle emitters
│   ├── CoinExplosion.ts    # Coin burst effect
│   └── Sparkles.ts         # Ambient sparkle effect
│
├── state/                  # Game state management
│   ├── GameState.ts        # Current game state
│   └── PlayerState.ts      # Balance, settings
│
├── utils/                  # Helper functions
│   ├── MathUtils.ts        # Random helpers, clamping, etc.
│   └── ArrayUtils.ts       # Shuffle, chunk, etc.
│
└── types/                  # TypeScript definitions
    ├── GameTypes.ts        # Game-specific types
    ├── SymbolTypes.ts      # Symbol enums and interfaces
    └── EventTypes.ts       # Event payload definitions
```

## 4.3 Import Organization

Use path aliases for clean imports:

```typescript
// Instead of this mess:
import { Grid } from '../../../components/Grid';
import { MathModel } from '../../math/MathModel';

// Use this:
import { Grid } from '@components/Grid';
import { MathModel } from '@math/MathModel';
```

Configure in tsconfig.json with paths mapping.

---

# Part 5: The Math Model - Heart of the Game

## 5.1 Understanding Slot Mathematics

The math model is the most critical part of the game. It determines:
- How often players win
- How much they win
- How the game "feels" (volatile vs. steady)
- Long-term profitability (RTP)

**Golden Rule**: All outcomes must be determined by the math model BEFORE animation. The visuals only show what was already decided.

## 5.2 Key Mathematical Concepts

### Return to Player (RTP)

RTP is the percentage of wagered money returned to players over time.

```
RTP = (Total Money Returned to Players / Total Money Wagered) × 100

Example: 96.50% RTP means:
- For every $100 wagered across all players
- $96.50 is returned as winnings
- $3.50 is retained (house edge)
```

**Important**: RTP is a long-term statistical average over millions of spins. Individual sessions can vary wildly.

### Volatility (Variance)

Volatility describes the distribution of wins:

| Volatility | Win Pattern | Player Experience |
|------------|-------------|-------------------|
| Low | Frequent small wins | Steady, predictable |
| Medium | Mix of small and medium | Balanced |
| High | Rare but large wins | Streaky, exciting |
| Very High | Very rare, massive wins | Rollercoaster |

**Our target is HIGH volatility** - this creates the exciting experience where players chase big wins.

### Hit Frequency

Percentage of spins that result in any win:

```
Hit Frequency = (Winning Spins / Total Spins) × 100

Our target: ~25% (1 in 4 spins wins something)
```

### Mathematical Volatility Index

Calculated using standard deviation of wins:

```
Volatility Index = Standard Deviation of Wins / Average Win
```

## 5.3 Symbol Configuration

Each symbol needs carefully balanced properties:

### Symbol Hierarchy

```
PREMIUM TIER (Rare, High Value):
├── ZEUS      - Weight: 4   - Rarest, highest payout
├── CROWN     - Weight: 6   - Second highest
└── RING      - Weight: 8   - Third highest

MEDIUM TIER (Moderate Frequency):
├── HOURGLASS - Weight: 12
└── GOBLET    - Weight: 14

LOW TIER (Common, Low Value):
├── RED_GEM    - Weight: 20
├── PURPLE_GEM - Weight: 22
├── GREEN_GEM  - Weight: 24
└── BLUE_GEM   - Weight: 26

SPECIAL:
└── SCATTER    - Weight: 8  - Triggers free spins
```

### How Weights Work

Weights determine probability. Higher weight = more common.

```
Total Weight = 4 + 6 + 8 + 12 + 14 + 20 + 22 + 24 + 26 + 8 = 144

Probability of ZEUS = 4 / 144 = 2.78%
Probability of BLUE_GEM = 26 / 144 = 18.06%
```

### Paytable Design

For scatter-pays (8+ symbols anywhere), payouts scale with count:

```
Symbol      | 8+    | 9+    | 10+   | 11+   | 12+
------------|-------|-------|-------|-------|-------
ZEUS        | 10x   | 25x   | 50x   | 100x  | 500x
CROWN       | 5x    | 12.5x | 25x   | 50x   | 250x
RING        | 2.5x  | 6x    | 12.5x | 25x   | 100x
HOURGLASS   | 1.5x  | 4x    | 8x    | 15x   | 50x
GOBLET      | 1x    | 2.5x  | 5x    | 10x   | 25x
RED_GEM     | 0.5x  | 1x    | 2x    | 4x    | 10x
PURPLE_GEM  | 0.4x  | 0.8x  | 1.5x  | 3x    | 8x
GREEN_GEM   | 0.3x  | 0.6x  | 1.2x  | 2.5x  | 6x
BLUE_GEM    | 0.25x | 0.5x  | 1x    | 2x    | 5x
SCATTER     | 3x    | 5x    | 100x  | -     | -
```

**Payouts are multipliers of TOTAL BET**, not coin value.

## 5.4 Random Number Generation

### The RNG's Role

The RNG determines ALL random outcomes:
- Which symbol appears in each grid position
- Whether multipliers appear
- Multiplier values when they do appear
- Everything else involving chance

### Implementation Approach

For a **demo/social casino** (no real money):
```
Use a high-quality PRNG (Pseudo-Random Number Generator)
Options:
- Mersenne Twister
- Xorshift128+
- crypto.getRandomValues() for true randomness
```

For **real money** (production):
```
- RNG MUST run server-side
- Must use certified/audited RNG
- Client receives only the results
- Cryptographic seeding required
```

### Weighted Random Selection

To pick a symbol based on weights:

```
Algorithm: Weighted Random Selection

1. Calculate total weight (sum of all symbol weights)
2. Generate random number from 0 to total weight
3. Iterate through symbols, accumulating weight
4. When accumulated weight exceeds random number, return that symbol

Example:
- Total weight: 144
- Random number: 87
- Accumulate: 4 (ZEUS) → 10 (CROWN) → 18 (RING) → 30 (HOURGLASS) 
            → 44 (GOBLET) → 64 (RED) → 86 (PURPLE) → 110 (GREEN) ✓
- Result: GREEN_GEM (accumulated 86, then 110 > 87)
```

## 5.5 Win Calculation

### Scatter Pays Logic

Unlike payline slots, scatter pays count matching symbols ANYWHERE on the grid:

```
Algorithm: Scatter Pay Evaluation

For each symbol type:
  1. Count total occurrences on grid
  2. If count >= minimum (8 for regular, 4 for scatter):
     - Look up payout in paytable
     - Record all positions for animation
     - Calculate win: payout × bet
  3. Sum all wins

Example:
Grid has 9 BLUE_GEMs scattered across positions
Bet: $1.00
Payout for 9 BLUE_GEM: 0.5x
Win: $1.00 × 0.5 = $0.50
```

### Handling Multiple Wins

Multiple symbol types can win simultaneously:

```
Example spin:
- 10 RED_GEMs = 2x bet = $2.00
- 8 BLUE_GEMs = 0.25x bet = $0.25
- Total base win: $2.25

Then multipliers apply (covered in multiplier section)
```

## 5.6 RTP Calculation & Verification

### Simulation Approach

To verify math model produces target RTP:

```
Algorithm: RTP Simulation

1. Set simulation parameters:
   - Iterations: 10,000,000 (minimum)
   - Fixed bet amount: $1.00
   - Track: totalBet, totalWin

2. For each iteration:
   - Generate spin result
   - Process all tumbles
   - Process free spins if triggered
   - Accumulate totalBet and totalWin

3. Calculate: RTP = (totalWin / totalBet) × 100

4. Verify RTP is within tolerance of target (±0.5%)
```

### RTP Components

Total RTP comes from multiple sources:

```
Base Game RTP:
├── Regular symbol wins: ~45%
├── Tumble wins (cascades): ~25%
└── Multiplier boost: ~10%
    Subtotal: ~80%

Free Spins RTP:
├── Free spin wins: ~10%
├── Accumulated multipliers: ~6.5%
    Subtotal: ~16.5%

Total RTP: ~96.5%
```

Each feature contributes to the total. Adjusting one affects overall RTP.

---

# Part 6: Core Game Loop & State Machine

## 6.1 Game States

The game must always be in exactly ONE state:

```
┌─────────────────────────────────────────────────────────────┐
│                        GAME STATES                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│    ┌──────┐     SPIN      ┌──────────┐                     │
│    │ IDLE │ ───────────→  │ SPINNING │                     │
│    └──────┘               └────┬─────┘                     │
│        ↑                       │                           │
│        │                       ▼                           │
│        │               ┌────────────┐                      │
│        │               │  STOPPING  │ (reels landing)      │
│        │               └─────┬──────┘                      │
│        │                     │                             │
│        │                     ▼                             │
│        │              ┌────────────┐                       │
│        │              │ EVALUATING │ (checking wins)       │
│        │              └──────┬─────┘                       │
│        │                     │                             │
│        │         ┌───────────┴───────────┐                 │
│        │         ▼                       ▼                 │
│        │   ┌──────────┐           ┌───────────┐           │
│        │   │ NO WINS  │           │ HAS WINS  │           │
│        │   └────┬─────┘           └─────┬─────┘           │
│        │        │                       │                  │
│        │        │                       ▼                  │
│        │        │              ┌─────────────┐            │
│        │        │              │SHOWING_WINS │            │
│        │        │              └──────┬──────┘            │
│        │        │                     │                    │
│        │        │                     ▼                    │
│        │        │              ┌──────────┐               │
│        │        │              │ TUMBLING │ ◄─────┐       │
│        │        │              └────┬─────┘       │       │
│        │        │                   │             │       │
│        │        │         ┌─────────┴─────────┐   │       │
│        │        │         ▼                   ▼   │       │
│        │        │   ┌──────────┐      ┌──────────┐│       │
│        │        │   │ NO WINS  │      │ HAS WINS ││       │
│        │        │   └────┬─────┘      └────┬─────┘│       │
│        │        │        │                 │      │       │
│        │        │        │                 └──────┘       │
│        │        │        │         (continue tumbling)    │
│        │        │        │                                │
│        └────────┴────────┴────────────────────────────────┘
│                            │
│                            ▼
│                  (Check free spins trigger)
│                            │
│              ┌─────────────┴─────────────┐
│              ▼                           ▼
│       ┌────────────┐             ┌────────────────┐
│       │ RETURN TO  │             │ FREE_SPINS_    │
│       │    IDLE    │             │ TRIGGERED      │
│       └────────────┘             └───────┬────────┘
│                                          │
│                                          ▼
│                                  ┌───────────────┐
│                                  │  FREE_SPINS   │
│                                  │  (repeat loop │
│                                  │   for each)   │
│                                  └───────────────┘
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 6.2 State Transition Rules

Each state has strict entry/exit conditions:

### IDLE State
```
Can enter from: Game start, Spin complete, Free spins complete
Can exit to: SPINNING (when spin button pressed)
Allowed actions: Change bet, Spin, Open menus
Blocked actions: None
```

### SPINNING State
```
Can enter from: IDLE only
Can exit to: STOPPING (when spin duration elapsed)
Allowed actions: None (wait for completion)
Blocked actions: Change bet, Additional spins
```

### EVALUATING State
```
Can enter from: STOPPING
Can exit to: SHOWING_WINS (if wins), IDLE (if no wins)
Allowed actions: None (automatic)
Purpose: Calculate all wins, prepare animations
```

### TUMBLING State
```
Can enter from: SHOWING_WINS
Can exit to: SHOWING_WINS (if new wins), IDLE (if no wins)
Allowed actions: None (automatic)
Purpose: Remove winning symbols, drop new ones
```

## 6.3 State Machine Implementation Guidance

The state machine should:

1. **Enforce Valid Transitions**: Attempting invalid transition = error
2. **Track Previous State**: For debugging and special cases
3. **Emit Events on Transition**: Other systems react to state changes
4. **Handle Edge Cases**: What if user refreshes mid-spin?

```
State Machine Responsibilities:

1. Maintain current state
2. Validate transition requests
3. Execute entry/exit actions for states
4. Emit state change events
5. Provide state query methods (isSpinning(), canSpin(), etc.)
```

## 6.4 The Complete Spin Cycle

Here's the full sequence for a single spin:

```
COMPLETE SPIN CYCLE
═══════════════════

1. PRE-SPIN
   ├── Validate: Balance >= Bet
   ├── Validate: State == IDLE
   ├── Deduct bet from balance
   └── Update UI (balance, disable spin button)

2. GENERATE RESULT
   ├── Math model generates full outcome:
   │   ├── Initial grid (30 symbols)
   │   ├── All tumble sequences
   │   ├── All wins at each step
   │   ├── All multipliers
   │   └── Free spins trigger (yes/no)
   └── Store result for animation

3. SPIN ANIMATION
   ├── Blur current symbols
   ├── Play spin sound
   ├── Animate reels spinning
   ├── Stop reels one by one (left to right)
   ├── Bounce effect on each stop
   └── Play reel stop sounds

4. WIN EVALUATION (visual)
   ├── Highlight winning symbols
   ├── Show win amount accumulating
   ├── Play win sound (scaled to win size)
   └── Possibly show win popup (big wins)

5. TUMBLE SEQUENCE (if wins)
   ├── Winning symbols animate out (shrink/fade/explode)
   ├── Remove symbols from grid
   ├── Drop new symbols from above
   ├── Check for multiplier appearances
   ├── Evaluate new grid for wins
   └── Repeat from step 4 if new wins

6. FEATURE TRIGGER (if scatter count >= 4)
   ├── Dramatic scatter highlight animation
   ├── Free spins intro animation
   ├── Transition to free spins background
   └── Execute free spins sequence

7. SPIN COMPLETE
   ├── Update balance with total win
   ├── Update UI
   ├── Re-enable spin button
   └── Return to IDLE state
```

---

# Part 7: The Grid & Symbol System

## 7.1 Grid Structure

The grid is a 6×5 matrix (6 columns, 5 rows) containing 30 symbols:

```
     Col 0   Col 1   Col 2   Col 3   Col 4   Col 5
    ┌───────┬───────┬───────┬───────┬───────┬───────┐
Row 0│  [0,0]│  [0,1]│  [0,2]│  [0,3]│  [0,4]│  [0,5]│
    ├───────┼───────┼───────┼───────┼───────┼───────┤
Row 1│  [1,0]│  [1,1]│  [1,2]│  [1,3]│  [1,4]│  [1,5]│
    ├───────┼───────┼───────┼───────┼───────┼───────┤
Row 2│  [2,0]│  [2,1]│  [2,2]│  [2,3]│  [2,4]│  [2,5]│
    ├───────┼───────┼───────┼───────┼───────┼───────┤
Row 3│  [3,0]│  [3,1]│  [3,2]│  [3,3]│  [3,4]│  [3,5]│
    ├───────┼───────┼───────┼───────┼───────┼───────┤
Row 4│  [4,0]│  [4,1]│  [4,2]│  [4,3]│  [4,4]│  [4,5]│
    └───────┴───────┴───────┴───────┴───────┴───────┘
```

### Position System

Each position needs both:
- **Grid coordinates**: [row, col] for logic
- **Pixel coordinates**: [x, y] for rendering

```
Pixel Position Calculation:

symbolX = gridStartX + (col × (symbolWidth + spacing))
symbolY = gridStartY + (row × (symbolHeight + spacing))

Where:
- gridStartX/Y = center the grid on screen
- symbolWidth/Height = 140px (recommended)
- spacing = 8px gap between symbols
```

## 7.2 Symbol Class Design

Each symbol on the grid should be a class/object with:

```
Symbol Properties:
├── id: string           # Unique instance identifier
├── type: SymbolType     # ZEUS, CROWN, etc.
├── gridPos: {row, col}  # Logical position
├── pixelPos: {x, y}     # Screen position
├── sprite: PIXI.Sprite  # Visual representation
├── isWinning: boolean   # Currently part of a win?
├── multiplierValue?: number  # Attached multiplier (if any)
└── state: 'idle' | 'spinning' | 'landing' | 'winning' | 'removing'

Symbol Methods:
├── setType(type)        # Change symbol (updates texture)
├── setPosition(row, col)# Move to grid position
├── playWinAnimation()   # Highlight/pulse animation
├── playRemoveAnimation()# Shrink/fade/explode out
├── playLandAnimation()  # Bounce when landing
└── reset()              # Return to default state
```

## 7.3 Object Pooling for Symbols

Creating/destroying sprites is expensive. Use object pooling:

```
Object Pool Concept:

Instead of:
  spin → create 30 new sprites → destroy 30 sprites → repeat
  
Use:
  startup → create pool of 60 sprites (extra for animations)
  spin → grab 30 from pool, update textures
  tumble → return removed to pool, grab new from pool
  
Benefits:
- No garbage collection pauses
- Consistent memory usage
- Faster symbol "creation"
```

### Pool Implementation Guidance

```
SymbolPool responsibilities:

1. Pre-create pool of Symbol objects at startup
2. acquire() - Get an inactive symbol, mark as active
3. release(symbol) - Return symbol to pool, mark as inactive
4. Automatically grow pool if needed (but log warning)

Pool sizing:
- Base need: 30 symbols visible
- Tumble buffer: +15 symbols dropping in
- Animation buffer: +15 symbols animating out
- Total pool: 60 symbols minimum
```

## 7.4 Grid Component Design

The Grid component manages all symbols:

```
Grid Responsibilities:

1. Symbol Management
   ├── Initialize grid with random symbols
   ├── Update symbols for new spin result
   ├── Track symbol positions
   └── Handle symbol pooling

2. Visual Representation
   ├── Container for all symbol sprites
   ├── Grid frame/background
   ├── Masking (hide symbols outside visible area)
   └── Win highlight overlays

3. Animation Coordination
   ├── Spin animation (blur, motion)
   ├── Stop animation (per-column stagger)
   ├── Win animation triggers
   └── Tumble animation triggers

4. State Queries
   ├── getSymbolAt(row, col)
   ├── getSymbolsOfType(type)
   ├── getWinningSymbols()
   └── getAllPositions()
```

## 7.5 Grid Masking

During spin, symbols need to appear to "spin through" the visible area:

```
Masking Concept:

┌─────────────────────────────────┐
│     HIDDEN AREA (above)         │  ← Symbols spawn here
│     (masked, not visible)       │
├─────────────────────────────────┤
│                                 │
│     VISIBLE AREA                │  ← Player sees this
│     (the actual grid)           │
│                                 │
├─────────────────────────────────┤
│     HIDDEN AREA (below)         │  ← Symbols exit here
│     (masked, not visible)       │
└─────────────────────────────────┘

Implementation:
- Create a rectangular mask matching visible grid size
- Apply mask to grid container
- Symbols outside mask bounds are invisible
- Allows smooth scroll-in/scroll-out effect
```

---

# Part 8: Reel Mechanics & Spin Animation

## 8.1 Spin Animation Philosophy

The spin should feel:
- **Energetic**: Quick start, builds anticipation
- **Satisfying**: Each reel stop is impactful
- **Readable**: Player can see final symbols clearly

### Spin Phases

```
Phase 1: SPIN START (200ms)
├── All symbols blur vertically
├── Rapid downward motion begins
├── Spin start sound plays
└── Anticipation builds

Phase 2: FULL SPIN (800-1200ms)
├── Symbols scrolling at high speed
├── Blur effect at maximum
├── Background ambient motion
└── Player waits in anticipation

Phase 3: REEL STOPS (staggered, 150ms apart)
├── Column 0 stops first
│   ├── Blur clears
│   ├── Final symbols snap into place
│   ├── Bounce/settle animation
│   └── Stop sound plays
├── Column 1 stops (150ms later)
├── Column 2 stops (300ms later)
├── ... and so on
└── Column 5 stops last

Phase 4: SETTLE (200ms)
├── All symbols in final position
├── Grid stabilizes
└── Ready for win evaluation
```

## 8.2 Technical Approach Options

### Option A: Texture Swapping (Simpler)

During spin, rapidly change symbol textures to simulate spinning:

```
Approach:
1. Keep symbols in place
2. Every ~50ms, change texture to random symbol
3. Add vertical blur shader
4. On stop, set final texture and remove blur

Pros:
- Simpler to implement
- Less memory usage
- Easier masking

Cons:
- Doesn't look as "real"
- Limited animation variety
```

### Option B: Scrolling Strip (More Realistic)

Create a virtual "reel strip" that scrolls through the visible area:

```
Approach:
1. Each column is a strip of 8-10 symbols
2. Strip scrolls vertically (y position changes)
3. When symbol exits bottom, recycle to top
4. On stop, snap to show correct final symbols

Pros:
- More authentic slot feel
- Smoother visual
- Matches real slot machines

Cons:
- More complex logic
- Need to manage strip recycling
- Careful masking required
```

### Recommended: Hybrid Approach

```
1. Use texture swapping during high-speed spin
2. Transition to scrolling strip for the slowdown
3. Final symbols appear via scroll-stop
4. Clean, manageable, looks great
```

## 8.3 Spin Animation Timing

Precise timing creates professional feel:

```
TIMING BREAKDOWN (total ~2.5 seconds)
═════════════════════════════════════

0ms      - Spin button pressed
         - Disable spin button
         - Play spin start sound
         
50ms     - Begin symbol blur
         - Start rapid texture cycling
         
200ms    - Full spin speed reached
         - All columns spinning identically

1200ms   - Column 0 begins slowdown
1350ms   - Column 1 begins slowdown
1500ms   - Column 2 begins slowdown
1650ms   - Column 3 begins slowdown
1800ms   - Column 4 begins slowdown
1950ms   - Column 5 begins slowdown

1400ms   - Column 0 stops (bounce start)
1550ms   - Column 1 stops
1700ms   - Column 2 stops
1850ms   - Column 3 stops
2000ms   - Column 4 stops
2150ms   - Column 5 stops

2350ms   - All columns settled
         - Begin win evaluation
```

## 8.4 Easing Functions

Use appropriate easing for natural motion:

```
Spin Start: ease-out (fast start, smooth transition)
Full Spin: linear (constant speed)
Slowdown: ease-in-out (gradual deceleration)
Stop Bounce: elastic or back (overshoot and settle)
```

GSAP provides these built-in:
- `power2.out` for spin start
- `none` for constant spin
- `power3.inOut` for slowdown
- `back.out(1.5)` for bounce settle

## 8.5 Anticipation Features (Advanced)

For extra excitement, consider:

### Near-Miss Slowdown
When potentially big win is close, slow the final reel:

```
If columns 0-4 show potential big win:
  - Slow column 5's final descent
  - Play anticipation sound
  - Player holds breath
  - Whether win completes or not, tension was created
```

### Scatter Build-up
When scatters are landing:

```
Each scatter that lands:
  - Plays special sound
  - Brief flash effect
  - Counter shows "3/4 Scatters!"
  - Builds excitement for bonus trigger
```

---

# Part 9: Win Evaluation System

## 9.1 Scatter Pays Evaluation

Unlike paylines, we count symbols anywhere on grid:

```
SCATTER PAYS ALGORITHM
══════════════════════

Input: grid[6][5] of SymbolTypes
Output: Array of WinResult objects

For each symbolType in SYMBOL_TYPES:
    
    positions = []
    
    For row = 0 to 4:
        For col = 0 to 5:
            if grid[row][col] == symbolType:
                positions.push({row, col})
    
    count = positions.length
    
    if symbolType == SCATTER:
        minRequired = 4
    else:
        minRequired = 8
    
    if count >= minRequired:
        payout = lookupPayout(symbolType, count)
        
        wins.push({
            symbol: symbolType,
            positions: positions,
            count: count,
            payout: payout
        })

Return wins
```

## 9.2 Win Result Structure

Each win contains all information needed for display:

```
WinResult:
├── symbol: SymbolType      # Which symbol won
├── positions: Position[]   # All winning positions
├── count: number           # How many matched
├── baseWin: number         # Payout before multipliers
├── multiplier: number      # Applied multiplier (default 1)
└── totalWin: number        # baseWin × multiplier
```

## 9.3 Multiple Win Handling

Multiple symbol types can win simultaneously:

```
Example Grid:
┌─────┬─────┬─────┬─────┬─────┬─────┐
│ RED │ BLU │ RED │ RED │ BLU │ RED │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ BLU │ RED │ BLU │ RED │ RED │ BLU │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ RED │ RED │ GRN │ BLU │ RED │ RED │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ GRN │ BLU │ RED │ BLU │ GRN │ RED │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ BLU │ RED │ BLU │ RED │ BLU │ GRN │
└─────┴─────┴─────┴─────┴─────┴─────┘

Counts:
- RED_GEM: 14 symbols → Payout at 12+ tier
- BLUE_GEM: 10 symbols → Payout at 10+ tier
- GREEN_GEM: 4 symbols → No payout (need 8+)

Two wins from single spin!
```

## 9.4 Win Calculation with Multipliers

When multipliers are present:

```
WIN CALCULATION WITH MULTIPLIERS
════════════════════════════════

Base Game (multipliers don't accumulate):
─────────────────────────────────────────
totalWin = 0
for each win in wins:
    win.totalWin = win.baseWin × bet
    totalWin += win.totalWin

// Multipliers apply to entire tumble win
if multipliers landed this tumble:
    multiplierSum = sum of all multiplier values
    totalWin = totalWin × multiplierSum


Free Spins (multipliers accumulate):
────────────────────────────────────
accumulatedMultiplier starts at 1

for each tumble:
    wins = evaluateWins()
    
    for each win in wins:
        win.totalWin = win.baseWin × bet
    
    tumbleWin = sum of win.totalWin
    
    if multipliers landed this tumble:
        accumulatedMultiplier += sum of multiplier values
    
    tumbleWin = tumbleWin × accumulatedMultiplier
    totalWin += tumbleWin
```

## 9.5 Win Presentation Order

Present wins for maximum impact:

```
WIN PRESENTATION SEQUENCE
═════════════════════════

1. Highlight all winning symbols simultaneously
   └── Pulse/glow effect on each

2. Show win lines one at a time (if multiple wins)
   ├── First win type highlights stronger
   ├── Show symbol and count
   ├── Show win amount
   └── Brief pause

3. Show total win accumulating
   └── Counter rolls up from 0 to total

4. Big win popup (if qualifies)
   ├── BIG WIN: 15-30x bet
   ├── MEGA WIN: 30-60x bet
   ├── EPIC WIN: 60-100x bet
   └── LEGENDARY: 100x+ bet

5. Proceed to tumble (if applicable)
```

---

# Part 10: Tumble/Cascade Feature

## 10.1 Tumble Concept

The tumble (cascade/avalanche) feature is central to modern slots:

```
TUMBLE SEQUENCE VISUALIZATION
═════════════════════════════

Step 1: Initial win detected
┌─────┬─────┬─────┬─────┬─────┬─────┐
│  A  │  B  │ [C] │ [C] │  D  │  E  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  F  │ [C] │  G  │ [C] │ [C] │  H  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ [C] │ [C] │  I  │  J  │ [C] │  K  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  L  │  M  │ [C] │ [C] │  N  │ [C] │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  O  │  P  │  Q  │  R  │  S  │  T  │
└─────┴─────┴─────┴─────┴─────┴─────┘
[C] = Winning symbols (12 matching)

Step 2: Winning symbols removed
┌─────┬─────┬─────┬─────┬─────┬─────┐
│  A  │  B  │     │     │  D  │  E  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  F  │     │  G  │     │     │  H  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│     │     │  I  │  J  │     │  K  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  L  │  M  │     │     │  N  │     │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  O  │  P  │  Q  │  R  │  S  │  T  │
└─────┴─────┴─────┴─────┴─────┴─────┘
Empty spaces where wins were

Step 3: Existing symbols drop down
┌─────┬─────┬─────┬─────┬─────┬─────┐
│     │     │     │     │     │     │
├─────┼─────┼─────┼─────┼─────┼─────┤
│     │     │     │     │     │     │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  A  │  B  │  G  │  J  │  D  │  E  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  F  │  M  │  I  │  R  │  N  │  H  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  L  │  P  │  Q  │     │  S  │  K  │
└─────┴─────┴─────┴─────┴─────┴─────┘
Symbols fall to fill gaps (column by column)

Step 4: New symbols fill from top
┌─────┬─────┬─────┬─────┬─────┬─────┐
│ NEW │ NEW │ NEW │ NEW │ NEW │ NEW │
├─────┼─────┼─────┼─────┼─────┼─────┤
│ NEW │ NEW │ NEW │ NEW │ NEW │ NEW │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  A  │  B  │  G  │ NEW │  D  │  E  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  F  │  M  │  I  │  J  │  N  │  H  │
├─────┼─────┼─────┼─────┼─────┼─────┤
│  L  │  P  │  Q  │  R  │  S  │  K  │
└─────┴─────┴─────┴─────┴─────┴─────┘
12 new symbols generated

Step 5: Evaluate new grid for wins
→ If wins found, repeat from Step 1
→ If no wins, tumble sequence ends
```

## 10.2 Tumble Algorithm

```
TUMBLE ALGORITHM
════════════════

function processTumble(grid, winningPositions):
    
    // Step 1: Mark positions to remove
    for each position in winningPositions:
        grid[position.row][position.col] = EMPTY
    
    // Step 2: Drop symbols down (per column)
    for col = 0 to 5:
        dropColumn(grid, col)
    
    // Step 3: Fill empty spaces with new symbols
    newSymbols = []
    for col = 0 to 5:
        for row = 0 to 4:
            if grid[row][col] == EMPTY:
                newSymbol = generateRandomSymbol()
                grid[row][col] = newSymbol
                newSymbols.push({row, col, symbol: newSymbol})
    
    return {
        grid: grid,
        newSymbols: newSymbols
    }


function dropColumn(grid, col):
    // Collect non-empty symbols
    symbols = []
    for row = 4 down to 0:  // Bottom to top
        if grid[row][col] != EMPTY:
            symbols.push(grid[row][col])
    
    // Place at bottom of column
    for row = 4 down to 0:
        if symbols.length > 0:
            grid[row][col] = symbols.shift()
        else:
            grid[row][col] = EMPTY
```

## 10.3 Tumble Animation Sequence

```
TUMBLE ANIMATION TIMING
═══════════════════════

0ms    - Win evaluation complete
       - Winning symbols highlighted

300ms  - Begin remove animation
       - Winning symbols shrink/fade/explode
       - Particle effects trigger

600ms  - Remove animation complete
       - Symbols now invisible

650ms  - Begin drop animation
       - Remaining symbols start falling
       - Stagger per column (50ms offset)
       - Use gravity-like easing

900ms  - Symbols reach new positions
       - Small bounce on landing

950ms  - New symbols appear above grid
       - Begin dropping in
       - Same gravity easing

1200ms - New symbols land
       - Bounce effect
       - Land sound plays

1300ms - Grid settled
       - Begin win evaluation
       - Repeat if wins found
```

## 10.4 Pre-calculating Tumbles

**Critical**: All tumbles are calculated before animation starts.

```
WHY PRE-CALCULATE?
══════════════════

Problem with real-time calculation:
- Animation starts
- Remove symbols
- Generate new random symbols
- Check for wins
- Player could predict or influence?
- Can't show "potential win" info
- Hard to sync animation with audio

Solution - Pre-calculate entire sequence:

function generateFullSpinResult(bet):
    
    grid = generateInitialGrid()
    allTumbles = []
    totalWin = 0
    tumbleIndex = 0
    
    while true:
        wins = evaluateWins(grid)
        
        if wins.length == 0:
            break
        
        multipliers = generateMultipliers(tumbleIndex)
        
        tumbleResult = {
            tumbleIndex: tumbleIndex,
            wins: wins,
            multipliers: multipliers,
            gridBefore: copyGrid(grid),
            removedPositions: getWinningPositions(wins)
        }
        
        // Apply tumble
        tumbleResult.newSymbols = processTumble(grid, tumbleResult.removedPositions)
        tumbleResult.gridAfter = copyGrid(grid)
        
        // Calculate win with multipliers
        tumbleWin = calculateTumbleWin(wins, multipliers, bet)
        totalWin += tumbleWin
        tumbleResult.tumbleWin = tumbleWin
        
        allTumbles.push(tumbleResult)
        tumbleIndex++
        
        // Safety limit (prevent infinite loops)
        if tumbleIndex > 100:
            break
    
    return {
        initialGrid: initialGridCopy,
        tumbles: allTumbles,
        totalWin: totalWin,
        tumbleCount: tumbleIndex
    }
```

---

# Part 11: Multiplier System

## 11.1 Multiplier Mechanics

Multipliers are random value symbols that boost wins:

```
MULTIPLIER BEHAVIOR
═══════════════════

Base Game:
- Multipliers can appear during any tumble
- Multiple multipliers can appear same tumble
- Values: 2x, 3x, 4x, 5x, 6x, 8x, 10x, 12x, 15x, 20x, 25x, 50x, 100x, 250x, 500x
- Probability: ~5% chance per tumble position
- Effect: Sum of all multipliers × tumble win

Free Spins:
- Higher appearance rate (~15%)
- Multipliers ACCUMULATE across all spins
- Don't reset between tumbles or spins
- Creates potential for massive wins
```

## 11.2 Multiplier Probability Distribution

Multipliers should be weighted toward lower values:

```
MULTIPLIER WEIGHTS
══════════════════

Value    Weight    Probability
2x       100       35.7%
3x       50        17.9%
4x       30        10.7%
5x       25        8.9%
6x       20        7.1%
8x       15        5.4%
10x      10        3.6%
12x      8         2.9%
15x      6         2.1%
20x      5         1.8%
25x      4         1.4%
50x      3         1.1%
100x     2         0.7%
250x     1         0.4%
500x     1         0.4%
─────────────────────────
Total    280       100%
```

## 11.3 Multiplier Generation Algorithm

```
MULTIPLIER GENERATION
═════════════════════

function generateMultipliers(tumbleIndex, isFreeSpin):
    
    multipliers = []
    
    // Determine chance based on mode
    baseChance = isFreeSpin ? 0.15 : 0.05
    
    // Check each grid position
    for row = 0 to 4:
        for col = 0 to 5:
            
            if random() < baseChance:
                value = selectWeightedMultiplier()
                
                multipliers.push({
                    position: {row, col},
                    value: value,
                    tumbleIndex: tumbleIndex
                })
    
    // Cap multipliers per tumble (prevent crazy scenarios)
    if multipliers.length > 5:
        multipliers = multipliers.slice(0, 5)
    
    return multipliers


function selectWeightedMultiplier():
    weights = [
        {value: 2, weight: 100},
        {value: 3, weight: 50},
        {value: 4, weight: 30},
        // ... etc
    ]
    
    totalWeight = sum of all weights
    random = random() * totalWeight
    
    cumulative = 0
    for each entry in weights:
        cumulative += entry.weight
        if random < cumulative:
            return entry.value
    
    return 2  // Fallback
```

## 11.4 Multiplier Visual Representation

```
MULTIPLIER DISPLAY
══════════════════

Visual Design:
- Circular badge with glowing border
- Value displayed prominently (e.g., "5x")
- Zeus's lightning bolt or golden glow effect
- Floats above grid position briefly
- Animates to multiplier accumulator (in free spins)

Animation Sequence:
1. Multiplier appears with flash (0ms)
2. Scale up with bounce (0-200ms)
3. Value pulses/glows (200-500ms)
4. Float toward counter (500-800ms)
5. Counter increases with impact (800ms)
6. Multiplier fades out (800-1000ms)

Sound:
- Distinct "ding" sound on appear
- Higher pitch for higher values
- Impact sound when added to counter
```

## 11.5 Accumulated Multiplier Display (Free Spins)

```
FREE SPINS MULTIPLIER TRACKER
═════════════════════════════

┌────────────────────────────┐
│  TOTAL MULTIPLIER          │
│                            │
│     ⚡ 47x ⚡               │
│                            │
│  (Started at 1x)           │
└────────────────────────────┘

Updates:
- Every time multiplier lands
- Animate the number change
- Flash effect on update
- Sound escalates with value

Implementation:
- Prominent position (top of screen)
- Always visible during free spins
- Shows running total
- Resets to 1x at start of feature
```

---

# Part 12: Free Spins Bonus Feature

## 12.1 Trigger Mechanics

```
FREE SPINS TRIGGER
══════════════════

Requirement: 4+ Scatter symbols anywhere on grid

Scatter Count → Spins Awarded:
4 Scatters → 15 Free Spins
5 Scatters → 15 Free Spins (+ 3x bet win)
6 Scatters → 20 Free Spins (+ 5x bet win)

Retrigger (during free spins):
4 Scatters → +5 Spins
5 Scatters → +5 Spins
6 Scatters → +8 Spins
```

## 12.2 Free Spins Differences from Base Game

```
FEATURE DIFFERENCES
═══════════════════

Base Game:
├── Multipliers: Sum per tumble, reset each spin
├── Background: Standard theme
├── Music: Normal tempo
└── Bet: Deducted from balance

Free Spins:
├── Multipliers: ACCUMULATE across all spins
├── Background: Enhanced/alternative theme
├── Music: Intensified version
├── Bet: No deduction (free!)
├── Counter: Shows remaining spins
└── Multiplier Display: Shows accumulated total
```

## 12.3 Free Spins Flow

```
FREE SPINS SEQUENCE
═══════════════════

1. TRIGGER ANIMATION
   ├── Scatters highlighted dramatically
   ├── Zeus celebrates
   ├── "FREE SPINS!" banner appears
   ├── Number of spins awarded shown
   └── Transition to free spins mode

2. SCENE TRANSITION
   ├── Background morphs/transitions
   ├── Music crossfades to feature music
   ├── UI updates (spin counter appears)
   └── Multiplier counter appears (starts at 1x)

3. FREE SPIN EXECUTION (for each spin)
   ├── Auto-spin (no player input needed)
   ├── Normal spin animation
   ├── Win evaluation
   ├── Tumble sequence (multipliers accumulate!)
   ├── Update spin counter
   └── Brief pause between spins

4. RETRIGGER (if scatters land)
   ├── Retrigger animation
   ├── "+X Free Spins!" displayed
   ├── Counter increases
   └── Continue spinning

5. FEATURE END
   ├── Final spin completes
   ├── Total win summary
   ├── Big celebration if big win
   ├── Scene transition back
   └── Return to base game
```

## 12.4 Free Spins State Management

```
FREE SPINS STATE
════════════════

FreeSpinsState:
├── isActive: boolean
├── spinsRemaining: number
├── spinsAwarded: number (original amount)
├── spinsUsed: number
├── accumulatedMultiplier: number (starts at 1)
├── totalWinDuringFeature: number
├── triggeredFromBuy: boolean
└── retriggerCount: number
```

## 12.5 Bonus Buy Feature (Optional)

Allow players to purchase direct entry to free spins:

```
BONUS BUY
═════════

Cost: 100x current bet
Result: Immediate free spins trigger

Example:
- Bet: $1.00
- Buy cost: $100.00
- Receive: 15 Free Spins

Implementation Notes:
- Show confirmation dialog
- Clearly display cost
- May be restricted in some jurisdictions
- Alternative: "Feature Chance" (enhanced scatter odds)
```

---

# Part 13: User Interface Design

## 13.1 UI Component Overview

```
UI LAYOUT (1920×1080 reference)
═══════════════════════════════

┌──────────────────────────────────────────────────────────────┐
│  [☰]                    OLYMPUS FORTUNE                [⚙️] │ ← Top Bar
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                                                              │
│                    ┌──────────────────┐                     │
│                    │                  │                     │
│                    │                  │                     │
│                    │   GAME GRID      │                     │
│                    │   (6×5 symbols)  │                     │
│                    │                  │                     │
│                    │                  │                     │
│                    └──────────────────┘                     │
│                                                              │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  BALANCE          WIN              BET                       │
│  $1,000.00        $0.00           $1.00                     │
│                                                              │
│           [-]  BET  [+]      [ 🔄 SPIN 🔄 ]    [AUTO]       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                           ↑
                      Bottom Panel
```

## 13.2 Component Specifications

### Spin Button

```
SPIN BUTTON SPECIFICATIONS
══════════════════════════

States:
├── IDLE: Green/gold, glowing, ready to press
├── HOVER: Brighter glow, slight scale up
├── PRESSED: Darker, pressed inward
├── DISABLED: Grayed out, during spin
└── STOP: Changes to "STOP" during spin (optional turbo)

Visual:
- Size: ~200×200 pixels
- Circular or rounded rectangle
- Prominent, easy to tap on mobile
- Clear iconography (play arrow or "SPIN" text)

Behavior:
- Click/tap triggers spin
- Disabled during active spin
- Re-enabled when spin complete
- Keyboard: Spacebar also triggers
```

### Balance Display

```
BALANCE DISPLAY
═══════════════

Shows:
- Current player balance
- Currency symbol
- Properly formatted (commas, decimals)

Updates:
- Immediate on bet deduction
- Animated roll-up on win
- Flash effect on change

Format Examples:
- $1,234.56
- €999.00
- 10,000.00 (no currency)
```

### Win Display

```
WIN DISPLAY
═══════════

Shows:
- Win amount for current spin
- Animated counting up
- Prominent when winning

States:
- Hidden/zero when no win
- Visible and counting during win
- Final value displayed after count
- Clears when new spin starts

Animation:
- Numbers roll up from 0
- Speed proportional to win size
- Sound accompanies counting
- Final amount flashes/pulses
```

### Bet Selector

```
BET SELECTOR
════════════

Options:
1. Buttons: [-] current bet [+]
2. Dropdown: Click to see all bet levels
3. Quick select: Preset buttons (MIN, 1x, 5x, MAX)

Bet Levels (example):
$0.20, $0.40, $0.60, $0.80, $1.00,
$2.00, $4.00, $6.00, $8.00, $10.00,
$20.00, $40.00, $60.00, $80.00, $100.00

Constraints:
- Cannot exceed balance
- Cannot change during spin
- Minimum and maximum enforced
```

## 13.3 Mobile UI Considerations

```
MOBILE ADAPTATIONS
══════════════════

Portrait Mode (9:16):
┌────────────────────┐
│                    │
│   BALANCE / WIN    │
│                    │
│ ┌────────────────┐ │
│ │                │ │
│ │   GAME GRID   │ │
│ │   (scaled)    │ │
│ │                │ │
│ └────────────────┘ │
│                    │
│  BET: $1.00 [-][+] │
│                    │
│    [  SPIN  ]      │
│                    │
└────────────────────┘

Touch Considerations:
- Minimum touch target: 44×44 pixels
- Adequate spacing between buttons
- No hover states (use active/pressed)
- Consider swipe gestures (bet changes)
- Full-screen capability
```

## 13.4 Info/Paytable Panel

```
PAYTABLE PANEL
══════════════

Sections:
1. Symbol Payouts
   - Each symbol with payout values
   - Visual symbol + payout table

2. Game Rules
   - How scatter pays work
   - Tumble feature explanation
   - Multiplier mechanics

3. Free Spins Rules
   - Trigger requirements
   - Multiplier accumulation
   - Retrigger rules

4. Game Info
   - RTP percentage
   - Volatility level
   - Max win potential

Implementation:
- Scrollable panel
- Multiple pages/tabs
- Close button
- Accessible from menu
```

---

# Part 14: Animation System

## 14.1 Animation Architecture

```
ANIMATION SYSTEM DESIGN
═══════════════════════

AnimationController
├── Manages animation queue
├── Coordinates timing between systems
├── Handles interrupts/skips
└── Reports completion events

Animation Types:
├── Symbol Animations (in SymbolAnimations.ts)
│   ├── spin()
│   ├── stop()
│   ├── win()
│   ├── remove()
│   └── land()
│
├── Win Animations (in WinAnimations.ts)
│   ├── highlightWin()
│   ├── showWinAmount()
│   ├── bigWinCelebration()
│   └── multiplierReveal()
│
└── Transition Animations (in TransitionAnimations.ts)
    ├── toFreeSpins()
    ├── fromFreeSpins()
    └── sceneChange()
```

## 14.2 GSAP Integration

Use GSAP for all tweening:

```
GSAP USAGE PATTERNS
═══════════════════

Simple Tween:
gsap.to(sprite, {
    x: 100,
    y: 200,
    duration: 0.5,
    ease: "power2.out"
});

Timeline (sequenced animations):
const tl = gsap.timeline();
tl.to(sprite1, { alpha: 0, duration: 0.3 })
  .to(sprite2, { scale: 1.5, duration: 0.2 }, "-=0.1")  // overlap
  .to(sprite3, { y: "+=50", duration: 0.4 });

Staggered (multiple targets):
gsap.to(symbols, {
    y: "+=100",
    duration: 0.3,
    stagger: 0.05,  // 50ms between each
    ease: "bounce.out"
});

From (animate FROM values):
gsap.from(sprite, {
    alpha: 0,
    scale: 0,
    duration: 0.5
});
```

## 14.3 Key Animation Sequences

### Symbol Win Animation

```
SYMBOL WIN ANIMATION
════════════════════

Timeline:
0ms   - Symbol at normal state
50ms  - Begin scale up (1.0 → 1.15)
150ms - Scale peaks, begin pulse
150ms - Add glow filter
300ms - Scale down (1.15 → 1.0)
300ms - Glow intensifies
500ms - Scale up again (pulse)
      - Continue pulsing until wins shown

Properties animated:
- scale: 1.0 → 1.15 → 1.0 (pulsing)
- glow: 0 → 1 (filter intensity)
- brightness: 1.0 → 1.3 → 1.0
```

### Symbol Remove Animation (Tumble)

```
SYMBOL REMOVE ANIMATION
═══════════════════════

Options (choose one per game style):

Option A - Shrink & Fade:
0ms   - Start (scale 1.0, alpha 1.0)
150ms - Scale to 0.5
300ms - Scale to 0, alpha to 0
       - Trigger particle burst
       - Return to pool

Option B - Explode:
0ms   - Start
100ms - Flash white
150ms - Break into fragments (particle system)
250ms - Fragments fly outward
300ms - Fragments fade
       - Return to pool

Option C - Dissolve:
0ms   - Start
      - Apply dissolve shader
300ms - Dissolve complete
       - Return to pool
```

### Big Win Celebration

```
BIG WIN SEQUENCE
════════════════

Triggers at: 15x+ bet win

Timeline:
0ms    - Darken background (overlay)
200ms  - "BIG WIN!" text flies in
500ms  - Win amount counter starts
500ms  - Coin particles explode
1000ms - Zeus animation triggers
2000ms - Counter reaches final value
3000ms - Counter pulses at final value
4000ms - Begin fade out
4500ms - Return to normal

Escalation (higher wins):
- MEGA WIN (30x+): Larger text, more particles
- EPIC WIN (60x+): Screen shake, lightning
- LEGENDARY (100x+): All effects maxed, longer duration
```

## 14.4 Animation Best Practices

```
ANIMATION GUIDELINES
════════════════════

Performance:
- Use transform properties (x, y, scale, rotation)
- Avoid animating width/height
- Use opacity for fades
- Limit simultaneous animations

Feel:
- Use appropriate easing (not linear)
- Add slight delays for "weight"
- Overlap animations for fluidity
- Match sound to visual timing

Responsiveness:
- Provide skip option for long animations
- Don't block user interaction unnecessarily
- Keep essential info visible
```

---

# Part 15: Audio Design & Implementation

## 15.1 Audio Categories

```
AUDIO CATEGORIES
════════════════

1. BACKGROUND MUSIC
   ├── Main theme (base game)
   ├── Free spins theme (intensified)
   ├── Big win theme (celebration)
   └── Ambient layer (subtle, atmospheric)

2. UI SOUNDS
   ├── Button click
   ├── Button hover
   ├── Menu open/close
   ├── Bet change
   └── Error/invalid action

3. GAMEPLAY SOUNDS
   ├── Spin start
   ├── Reel spinning (loop)
   ├── Reel stop (per column)
   ├── Symbol land
   └── Anticipation (near-miss)

4. WIN SOUNDS
   ├── Small win
   ├── Medium win
   ├── Big win
   ├── Mega win
   ├── Win counter tick
   └── Win counter end

5. FEATURE SOUNDS
   ├── Scatter land
   ├── Free spins trigger
   ├── Multiplier appear
   ├── Multiplier collect
   ├── Tumble start
   └── Tumble symbols remove
```

## 15.2 Howler.js Implementation

```
AUDIO MANAGER DESIGN
════════════════════

AudioManager responsibilities:
├── Load all audio files
├── Manage volume levels
├── Handle mute state
├── Play sound effects
├── Control background music
├── Manage audio sprites
└── Handle mobile autoplay restrictions

Sound Sprite Approach:
- Combine multiple SFX into single file
- Define start/end times for each sound
- Reduces HTTP requests
- Better mobile compatibility

Example sprite definition:
{
  src: ['audio/sfx_sprite.mp3', 'audio/sfx_sprite.ogg'],
  sprite: {
    spin_start: [0, 500],
    reel_stop: [500, 200],
    small_win: [700, 1000],
    big_win: [1700, 3000],
    // ... etc
  }
}
```

## 15.3 Dynamic Audio Behavior

```
DYNAMIC AUDIO
═════════════

Win Sound Scaling:
- Win amount determines which sound plays
- Counter sound pitch increases with value
- Big wins override other sounds

Anticipation Audio:
- When 3+ scatters visible, play building tension
- Slow motion effect for final reel
- Either resolves in triumph or fades

Music Layering:
- Base layer always plays
- Intensity layer fades in during wins
- Feature layer crossfades for free spins
- Victory layer for big wins
```

## 15.4 Mobile Audio Handling

```
MOBILE AUDIO CONSIDERATIONS
═══════════════════════════

Autoplay Restrictions:
- Most mobile browsers block autoplay
- Audio must be triggered by user interaction
- First touch on game unlocks audio context

Implementation:
1. Attempt to play on load (might fail)
2. Listen for first user interaction
3. Resume/start audio context
4. Play sounds normally after

Howler handles most of this, but:
- Provide clear mute/unmute button
- Don't assume audio is playing
- Test on actual mobile devices
```

---

# Part 16: Particle Effects & Visual Polish

## 16.1 Particle System Overview

```
PARTICLE EFFECTS
════════════════

Core Effects:
1. Coin Explosion - Wins
2. Sparkles - Ambient grid shine
3. Lightning - Zeus/feature moments
4. Symbol Fragments - Tumble removal
5. Magic Dust - Multiplier trails

Implementation Options:
A. PixiJS Particles (pixi-particles)
   - Purpose-built for PixiJS
   - Good performance
   - Easy configuration

B. Custom Implementation
   - Full control
   - Can be more optimized
   - More work to build
```

## 16.2 Coin Explosion Effect

```
COIN EXPLOSION
══════════════

Trigger: Win celebration

Parameters:
- Origin: Center of grid
- Particle count: 50-200 (scales with win)
- Particle: Coin sprite (16×16 or 32×32)
- Lifetime: 1-2 seconds
- Velocity: Radial outward, randomized
- Gravity: Slight downward pull
- Rotation: Random spin
- Alpha: 1 → 0 over lifetime
- Scale: 1 → 0.5 over lifetime

Spawn pattern:
- Burst (all at once)
- Vary initial velocity for spread
- Add slight upward bias for "fountain" feel
```

## 16.3 Ambient Sparkles

```
AMBIENT SPARKLES
════════════════

Trigger: Always active in background

Parameters:
- Area: Full grid area
- Spawn rate: 2-3 per second
- Particle: Small star/sparkle (4×4 to 8×8)
- Lifetime: 1 second
- Animation: Fade in, twinkle, fade out
- Position: Random within area
- Scale: Small oscillation
- Color: Golden/white with variation

Purpose:
- Adds life to static moments
- Enhances premium feel
- Subtle, not distracting
```

## 16.4 Zeus Lightning Effect

```
LIGHTNING EFFECT
════════════════

Trigger: Big wins, free spins trigger, feature moments

Implementation Options:

A. Animated Sprite Sheet
   - Pre-rendered lightning animation
   - Play as sprite animation
   - Simple, guaranteed look

B. Procedural Generation
   - Generate jagged line points
   - Draw with bright glow
   - More dynamic, more complex

Visual Properties:
- Color: Bright white core, blue glow
- Duration: 200-400ms
- Branch count: 2-4 for complexity
- Screen flash on impact
- Sound sync essential
```

## 16.5 Performance Considerations

```
PARTICLE PERFORMANCE
════════════════════

Guidelines:
- Limit active particles (max ~500 at once)
- Use object pooling for particles
- Batch render when possible
- Reduce during low-performance detection
- Lower particle counts on mobile

Optimization Techniques:
- Use simple sprites (small textures)
- Avoid per-particle filters
- Update in batches
- Remove off-screen particles
- Disable when not visible
```

---

# Part 17: Responsive Design & Mobile Support

## 17.1 Scaling Strategy

```
RESPONSIVE SCALING
══════════════════

Design Resolution: 1920×1080 (16:9)

Scaling Approach:
1. Calculate available space
2. Maintain aspect ratio
3. Scale entire game uniformly
4. Center in available area
5. Handle both larger and smaller screens

Scale Calculation:
scaleX = containerWidth / designWidth
scaleY = containerHeight / designHeight
finalScale = Math.min(scaleX, scaleY)

This ensures game always fits without cropping.
```

## 17.2 Orientation Handling

```
ORIENTATION SUPPORT
═══════════════════

Landscape (preferred):
- Full game view
- All UI elements visible
- Optimal experience

Portrait (mobile):
- Rearrange UI elements
- Grid may be smaller
- Stack UI vertically
- Or: Force landscape with rotate prompt

Implementation:
- Detect orientation via screen.orientation or aspect ratio
- Apply appropriate layout
- Re-layout on orientation change
- Consider separate portrait UI design
```

## 17.3 Touch Input

```
TOUCH INPUT HANDLING
════════════════════

Key Differences from Mouse:
- No hover state
- Multi-touch possible
- Touch targets must be larger (44×44 min)
- Tap vs. hold differentiation

Touch Events:
- touchstart: Equivalent to mousedown
- touchend: Equivalent to click
- touchmove: Track drag
- touchcancel: Handle interruption

PixiJS Interaction:
- Enable interactive on sprites
- Use pointertap for cross-platform
- Test on actual devices
```

## 17.4 Mobile Optimization

```
MOBILE OPTIMIZATION
═══════════════════

Performance:
- Reduce particle counts
- Lower resolution textures (optional)
- Simpler shaders/effects
- Test on mid-range devices

Battery:
- Allow frame rate reduction when idle
- Pause effects when backgrounded
- Efficient animation updates

Network:
- Compress assets appropriately
- Lazy load non-essential assets
- Cache aggressively
- Consider offline capability
```

---

# Part 18: Performance Optimization

## 18.1 Target Metrics

```
PERFORMANCE TARGETS
═══════════════════

Frame Rate:
- Target: 60 FPS constant
- Minimum: 30 FPS (during heavy effects)

Load Time:
- Target: <3 seconds on 4G
- First paint: <1 second

Memory:
- Target: <150MB heap usage
- Watch for memory leaks

Bundle Size:
- JavaScript: <500KB (gzipped)
- Total assets: <5MB (excluding audio)
```

## 18.2 Optimization Techniques

```
PERFORMANCE TECHNIQUES
══════════════════════

Rendering:
├── Use sprite sheets (texture atlases)
├── Enable WebGL (PixiJS default)
├── Batch similar renders
├── Cull off-screen objects
└── Use appropriate texture sizes

Memory:
├── Object pooling (symbols, particles)
├── Dispose unused textures
├── Clear references for GC
├── Monitor with DevTools
└── Avoid creating objects in loops

JavaScript:
├── Avoid heavy computation during animation
├── Use requestAnimationFrame properly
├── Debounce resize handlers
├── Cache DOM references
└── Minimize array allocations
```

## 18.3 Asset Optimization

```
ASSET OPTIMIZATION
══════════════════

Images:
- Use WebP with PNG fallback
- Compress appropriately (80-90% quality)
- Use sprite sheets
- Match texture size to display size
- Power-of-two dimensions for WebGL

Audio:
- Use MP3 + OGG for compatibility
- Compress to appropriate bitrate (128-192kbps)
- Use audio sprites
- Lazy load non-essential audio

Fonts:
- Subset fonts to needed characters
- Use WOFF2 format
- Preload critical fonts
- Consider system font fallbacks
```

## 18.4 Monitoring & Debugging

```
PERFORMANCE MONITORING
══════════════════════

Development:
- Browser DevTools Performance tab
- Memory profiling
- FPS counter overlay (dev mode)
- PixiJS dev tools

Production:
- Consider performance monitoring service
- Track load times
- Monitor error rates
- User-reported issues

Key Metrics to Watch:
- Frame time consistency
- Memory growth over time
- Asset load failures
- JavaScript errors
```

---

# Part 19: Testing & Quality Assurance

## 19.1 Testing Strategy

```
TESTING PYRAMID
═══════════════

           /\
          /  \        E2E Tests
         /    \       (Full game flows)
        /──────\
       /        \     Integration Tests
      /          \    (Component interaction)
     /────────────\
    /              \  Unit Tests
   /                \ (Math model, utilities)
  /──────────────────\
```

## 19.2 Unit Testing Focus

```
CRITICAL UNIT TESTS
═══════════════════

Math Model:
├── Symbol weight distribution
├── Win calculation accuracy
├── Multiplier generation distribution
├── Free spins trigger rate
├── RTP verification (simulation)
└── Edge cases (max wins, empty grids)

Win Calculator:
├── Correct symbol counting
├── Correct payout lookup
├── Multiple win handling
├── Scatter detection
└── Boundary conditions (8 symbols, 12 symbols)

State Machine:
├── Valid transitions only
├── State persistence
├── Event emission
└── Error handling
```

## 19.3 RTP Simulation Testing

```
RTP SIMULATION TEST
═══════════════════

Purpose: Verify game returns target RTP

Process:
1. Run 10,000,000+ simulated spins
2. Track total wagered and total returned
3. Calculate actual RTP
4. Compare to target (96.50%)
5. Assert within tolerance (±0.5%)

Implementation:
- Run math model only (no graphics)
- Use fixed bet amount
- Include all features (tumbles, free spins)
- Log distribution data
- Run as part of CI/CD

Expected Results:
- RTP: 96.00% - 97.00%
- Free spins trigger: ~1 in 150 spins
- Average tumbles per spin: ~1.5
```

## 19.4 Manual Testing Checklist

```
MANUAL QA CHECKLIST
═══════════════════

Functionality:
□ Spin button works
□ Bet adjustment works
□ Balance updates correctly
□ Wins calculate correctly
□ Tumbles work properly
□ Free spins trigger correctly
□ Free spins play correctly
□ Big win displays correctly
□ Sound toggles work
□ Info panel displays correctly

Edge Cases:
□ Spin with exact balance
□ Spin with insufficient balance
□ Very large wins
□ Many consecutive tumbles
□ Free spins retrigger
□ Maximum multiplier accumulation
□ Rapid spin attempts

Cross-Platform:
□ Chrome desktop
□ Firefox desktop
□ Safari desktop
□ Chrome mobile (Android)
□ Safari mobile (iOS)
□ Tablet (both orientations)

Performance:
□ Smooth 60fps during play
□ No memory leaks (extended play)
□ Reasonable load time
□ No audio glitches
```

---

# Part 20: Development Phases & Milestones

## 20.1 Phase Overview

```
DEVELOPMENT PHASES
══════════════════

Phase 1: Foundation (Week 1-2)
├── Project setup
├── Core architecture
├── Asset pipeline
└── Basic rendering

Phase 2: Core Mechanics (Week 3-4)
├── Grid system
├── Symbol management
├── Math model
├── Win evaluation
└── Basic spin

Phase 3: Features (Week 5-6)
├── Tumble system
├── Multipliers
├── Free spins
└── State management

Phase 4: Polish (Week 7-8)
├── Animations
├── Particle effects
├── Audio integration
└── UI refinement

Phase 5: QA & Launch (Week 9-10)
├── Testing
├── Bug fixes
├── Performance optimization
└── Deployment

Total: ~10 weeks for production quality
```

## 20.2 Detailed Milestones

### Milestone 1: Playable Prototype

```
MILESTONE 1 CHECKLIST
═════════════════════

Deliverable: Basic playable slot

□ Project initialized with all dependencies
□ PixiJS rendering working
□ Grid displays 30 placeholder symbols
□ Spin button triggers spin
□ Basic reel animation (texture swap)
□ Symbols land and display
□ Basic win detection (console log)
□ Balance deduction on spin
```

### Milestone 2: Core Gameplay

```
MILESTONE 2 CHECKLIST
═════════════════════

Deliverable: Complete base game loop

□ Full math model implemented
□ Proper symbol weights/probabilities
□ Win calculation with paytable
□ Win highlighting
□ Tumble mechanic working
□ Multiple tumbles chain correctly
□ Basic win amount display
□ RTP verified via simulation
```

### Milestone 3: Features Complete

```
MILESTONE 3 CHECKLIST
═════════════════════

Deliverable: All features functional

□ Multiplier system implemented
□ Multipliers appear during tumbles
□ Free spins trigger on 4+ scatters
□ Free spins mode works correctly
□ Multiplier accumulation in free spins
□ Free spins retrigger works
□ All win thresholds implemented
□ Basic big win celebration
```

### Milestone 4: Polished Product

```
MILESTONE 4 CHECKLIST
═════════════════════

Deliverable: Production-quality game

□ All animations smooth and polished
□ Particle effects implemented
□ All sounds integrated
□ Music layers working
□ UI fully functional and styled
□ Info/paytable complete
□ Mobile responsive
□ Performance optimized
□ All bugs fixed
□ Cross-browser tested
```

---

# Part 21: Asset Requirements & Specifications

## 21.1 Symbol Art Requirements

```
SYMBOL ASSETS
═════════════

Format: PNG with transparency
Resolution: 200×200 pixels (minimum)
Style: Rich, detailed, consistent theme

Required Symbols (10 total):
├── ZEUS: Zeus face/bust, premium feel
├── CROWN: Golden crown, ornate
├── RING: Golden ring with gem
├── HOURGLASS: Ornate hourglass
├── GOBLET: Golden chalice
├── RED_GEM: Faceted red gemstone
├── PURPLE_GEM: Faceted purple gemstone
├── GREEN_GEM: Faceted green gemstone
├── BLUE_GEM: Faceted blue gemstone
└── SCATTER: Lightning bolt or special symbol

Per-Symbol Variations:
├── Normal state
├── Blurred state (for spin)
└── Win state (brighter/glow) - optional

Sprite Sheet:
- Combine all symbols into single atlas
- Include 2px padding between sprites
- Power-of-two final dimensions
```

## 21.2 UI Assets

```
UI ASSETS
═════════

Buttons:
├── spin_button_normal.png (200×200)
├── spin_button_hover.png
├── spin_button_pressed.png
├── spin_button_disabled.png
├── auto_spin_button.png
├── bet_increase.png (60×60)
├── bet_decrease.png (60×60)
├── menu_button.png (50×50)
└── settings_button.png (50×50)

Panels:
├── balance_panel.png (9-slice scalable)
├── win_panel.png (9-slice scalable)
├── bet_panel.png
├── info_panel_bg.png
└── popup_bg.png

Fonts:
├── Primary: Bold, readable (numbers, wins)
├── Secondary: Decorative (titles)
└── Fallback: System fonts

Use bitmap fonts for performance on win counters
```

## 21.3 Background Assets

```
BACKGROUND ASSETS
═════════════════

Required:
├── main_background.jpg (1920×1080)
│   - Olympus theme, clouds, columns
│   - Slightly dark to not compete with symbols
│
├── freespins_background.jpg (1920×1080)
│   - Enhanced version, more dramatic
│   - Darker or different color scheme
│
└── grid_frame.png
    - Ornate frame around grid area
    - Greek column/gold theme

Optional:
├── Parallax layers for depth
├── Animated background elements
└── Ambient effects (clouds moving)
```

## 21.4 Audio Assets

```
AUDIO ASSETS
════════════

Music (looping):
├── main_theme.mp3 (2-3 minutes)
├── freespins_theme.mp3 (2-3 minutes)
└── bigwin_theme.mp3 (30 seconds)

Format: MP3 (192kbps) + OGG fallback
Style: Orchestral, epic, Greek-inspired

Sound Effects:
├── spin_start.mp3 (~500ms)
├── reel_tick.mp3 (~50ms, rapid fire)
├── reel_stop.mp3 (~200ms, per column)
├── win_small.mp3 (~1 second)
├── win_medium.mp3 (~2 seconds)
├── win_big.mp3 (~3 seconds)
├── tumble_remove.mp3 (~300ms)
├── tumble_drop.mp3 (~300ms)
├── multiplier_appear.mp3 (~500ms)
├── scatter_land.mp3 (~500ms)
├── freespins_trigger.mp3 (~2 seconds)
├── button_click.mp3 (~100ms)
└── counter_tick.mp3 (~50ms)

Consider: Audio sprite to combine SFX
```

## 21.5 Spine Animation Assets (Optional)

```
SPINE ASSETS
════════════

Zeus Character:
├── zeus.json (skeleton data)
├── zeus.atlas (texture atlas)
└── zeus.png (texture)

Animations:
├── idle (looping, subtle)
├── anticipation (watching reels)
├── small_win (nod, smile)
├── big_win (celebrate, lightning)
├── freespins_trigger (dramatic)
└── freespins_idle (looping, enhanced)

Placement: Above/beside grid
Size: ~400×600 pixels character area
```

---

# Part 22: Common Pitfalls & Solutions

## 22.1 Architecture Pitfalls

```
PITFALL: Calculating outcomes during animation
───────────────────────────────────────────────
Problem: RNG runs as reels spin, results unknown until landed
Result: Choppy animation, sync issues, potential manipulation

Solution: Pre-calculate ENTIRE spin result before any animation
- Generate all tumbles, all wins, all multipliers upfront
- Animation purely visualizes predetermined result
- Smooth, synchronized, fair


PITFALL: Tight coupling between components
───────────────────────────────────────────────
Problem: Grid directly calls UIManager, UIManager calls AudioManager
Result: Spaghetti code, hard to test, hard to modify

Solution: Use event-driven architecture
- Components emit events
- Other components subscribe to events
- No direct references between unrelated systems


PITFALL: God class Game controller
───────────────────────────────────────────────
Problem: One class does everything
Result: Unmaintainable, untestable, error-prone

Solution: Single responsibility per class
- MathModel: only math
- Grid: only symbol rendering
- AnimationController: only animations
- Game: orchestrates, doesn't implement
```

## 22.2 Math Model Pitfalls

```
PITFALL: Incorrect RTP due to feature contribution
───────────────────────────────────────────────
Problem: Base game RTP + feature RTP doesn't add up
Result: Game returns too much or too little

Solution: 
- Simulate with ALL features enabled
- Track RTP contribution per feature
- Adjust weights to hit target
- Re-simulate after any change


PITFALL: Infinite tumble loops
───────────────────────────────────────────────
Problem: Theoretical infinite wins (rare but possible)
Result: Game hangs, memory issues, or exploitation

Solution:
- Cap maximum tumbles per spin (e.g., 100)
- Cap maximum win per spin (e.g., 10,000x)
- Log and monitor unusual patterns


PITFALL: Floating point errors in win calculation
───────────────────────────────────────────────
Problem: 0.1 + 0.2 !== 0.3 in JavaScript
Result: Win amounts slightly off, looks unprofessional

Solution:
- Calculate in cents/smallest unit (integers)
- Convert to display format only for UI
- Use toFixed() for display
```

## 22.3 Animation Pitfalls

```
PITFALL: Animation timing not matching audio
───────────────────────────────────────────────
Problem: Win sound plays before/after visual
Result: Feels cheap and unsatisfying

Solution:
- Define timing constants in one place
- Use timeline with precise delay values
- Play sound at exact animation moment
- Test extensively


PITFALL: Animations blocking game flow
───────────────────────────────────────────────
Problem: Must wait for long animation to complete
Result: Frustrating for players

Solution:
- Allow skip for long celebrations
- Queue necessary operations to run after
- Distinguish skippable from essential animations


PITFALL: Memory leaks from animations
───────────────────────────────────────────────
Problem: GSAP tweens not killed, references held
Result: Memory grows, performance degrades

Solution:
- Kill tweens when objects removed
- Use timeline.kill() on cleanup
- Clear references in destroy methods
- Profile memory during extended play
```

## 22.4 Mobile Pitfalls

```
PITFALL: Touch events firing multiple times
───────────────────────────────────────────────
Problem: Both touchend and click fire
Result: Double spin attempts, bugs

Solution:
- Use pointer events (unified)
- Or explicitly handle touch/mouse separately
- Prevent default on touch handlers


PITFALL: Audio not playing on mobile
───────────────────────────────────────────────
Problem: Autoplay blocked by browser
Result: Silent game, bad experience

Solution:
- Handle first interaction to unlock audio
- Show clear mute/unmute button
- Gracefully handle audio failure
- Use Howler.js (handles most issues)


PITFALL: Performance issues on mobile
───────────────────────────────────────────────
Problem: Desktop-optimized effects lag on mobile
Result: Choppy, unplayable

Solution:
- Detect mobile/performance capability
- Reduce particle counts
- Simplify effects
- Test on actual mid-range devices
```

## 22.5 General Pitfalls

```
PITFALL: Not testing in production build
───────────────────────────────────────────────
Problem: Dev build works, production build breaks
Result: Launch day disasters

Solution:
- Test production build regularly
- Check for minification issues
- Verify asset paths work
- Use preview mode frequently


PITFALL: Hardcoded values everywhere
───────────────────────────────────────────────
Problem: Magic numbers scattered in code
Result: Impossible to tune, inconsistent

Solution:
- All values in config files
- Named constants with clear meaning
- Single source of truth
- Easy to adjust and balance


PITFALL: No error boundaries
───────────────────────────────────────────────
Problem: One error crashes entire game
Result: White screen, angry players

Solution:
- Try/catch critical sections
- Graceful fallbacks
- Error logging/reporting
- Recovery mechanisms where possible
```

---

# Final Notes for LLM Assistants

## How to Use This Document

1. **Read First**: Before writing any code, read the relevant section completely
2. **Understand the Why**: Each decision has a reason - understand it before implementing
3. **Follow the Phases**: Build in order, test each phase before moving on
4. **Reference Architecture**: Keep the big picture in mind while coding details
5. **Test Continuously**: Especially the math model - run simulations frequently

## Key Success Factors

1. **Math Model Accuracy**: The game lives or dies by correct RTP
2. **Animation Polish**: Players judge quality by feel in the first few seconds
3. **Sound Design**: Often underestimated, hugely impactful on experience
4. **Mobile Performance**: Most players are on mobile devices
5. **Clear Code**: Future you (or another dev) will thank you

## When Stuck

1. Re-read the relevant section of this document
2. Check the architecture - is component in right place?
3. Verify data flow matches the documented pattern
4. Test in isolation - unit test the problematic part
5. Simplify - get basics working before adding complexity

---

**Document Complete**

This specification should provide everything needed to build a professional-quality slot game. Follow the phases, test thoroughly, and pay attention to both the technical details and the player experience.

Good luck! 🎰⚡
