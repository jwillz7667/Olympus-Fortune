export const GameConfig = {
  // Canvas dimensions (design resolution)
  DESIGN_WIDTH: 1920,
  DESIGN_HEIGHT: 1080,

  // Grid configuration
  GRID: {
    COLS: 6,
    ROWS: 5,
    SYMBOL_WIDTH: 140,
    SYMBOL_HEIGHT: 140,
    SPACING: 8,
    START_X: 0, // Calculated dynamically based on center
    START_Y: 0, // Calculated dynamically based on center
  },

  // Timing constants (milliseconds)
  TIMING: {
    // Spin timing
    SPIN_START_DURATION: 200,
    SPIN_FULL_DURATION: 800,
    REEL_STOP_INTERVAL: 150,
    REEL_BOUNCE_DURATION: 200,
    SPIN_SETTLE_DURATION: 200,

    // Win timing
    WIN_HIGHLIGHT_DURATION: 500,
    WIN_PULSE_DURATION: 300,
    WIN_COUNTER_DURATION: 2000,

    // Tumble timing
    TUMBLE_REMOVE_DURATION: 300,
    TUMBLE_DROP_DURATION: 350,
    TUMBLE_DROP_STAGGER: 50,
    TUMBLE_SETTLE_DURATION: 100,

    // Big win timing
    BIG_WIN_MIN_DURATION: 3000,
    BIG_WIN_MAX_DURATION: 8000,

    // Free spins
    FREE_SPINS_INTRO_DURATION: 2000,
    FREE_SPINS_OUTRO_DURATION: 2000,
    FREE_SPIN_DELAY: 500,
  },

  // Betting configuration
  BETTING: {
    DEFAULT_BET: 100, // In cents (1.00)
    MIN_BET: 20, // 0.20
    MAX_BET: 10000, // 100.00
    BET_LEVELS: [20, 40, 60, 80, 100, 200, 400, 600, 800, 1000, 2000, 4000, 6000, 8000, 10000] as number[],
    DEFAULT_BALANCE: 100000, // 1000.00
  },

  // Object pooling
  POOL: {
    SYMBOL_POOL_SIZE: 60,
    PARTICLE_POOL_SIZE: 200,
    MULTIPLIER_POOL_SIZE: 20,
  },

  // Performance
  PERFORMANCE: {
    TARGET_FPS: 60,
    MAX_PARTICLES: 500,
    ENABLE_PARTICLE_REDUCTION_ON_MOBILE: true,
    MOBILE_PARTICLE_MULTIPLIER: 0.5,
  },

  // Free spins configuration
  FREE_SPINS: {
    TRIGGER_COUNT: 4, // Scatters needed to trigger
    SPINS_AWARDED: {
      4: 15,
      5: 15,
      6: 20,
    },
    RETRIGGER_SPINS: {
      4: 5,
      5: 5,
      6: 8,
    },
    SCATTER_WIN_MULTIPLIER: {
      4: 0,
      5: 3,
      6: 5,
    },
  },

  // Max limits for safety
  LIMITS: {
    MAX_TUMBLES_PER_SPIN: 100,
    MAX_WIN_MULTIPLIER: 10000,
    MAX_MULTIPLIERS_PER_TUMBLE: 5,
  },

  // UI layout positions (relative to design resolution)
  UI: {
    BALANCE_PANEL: { x: 100, y: 980 },
    WIN_PANEL: { x: 960, y: 980 },
    BET_PANEL: { x: 500, y: 980 },
    SPIN_BUTTON: { x: 1700, y: 900 },
    AUTO_BUTTON: { x: 1820, y: 900 },
    MENU_BUTTON: { x: 50, y: 50 },
    SETTINGS_BUTTON: { x: 1870, y: 50 },
    FREE_SPINS_COUNTER: { x: 960, y: 100 },
    MULTIPLIER_DISPLAY: { x: 1700, y: 200 },
  },

  // Colors
  COLORS: {
    PRIMARY_GOLD: 0xFFD700,
    SECONDARY_GOLD: 0xFFAA00,
    BACKGROUND_DARK: 0x1A1A2E,
    BACKGROUND_MID: 0x16213E,
    WIN_GLOW: 0xFFFFAA,
    SCATTER_GLOW: 0x00FFFF,
    TEXT_WHITE: 0xFFFFFF,
    TEXT_SHADOW: 0x000000,
    BUTTON_GREEN: 0x4CAF50,
    BUTTON_RED: 0xF44336,
    PANEL_BG: 0x0A0A1A,
  },
} as const;

export type GameConfigType = typeof GameConfig;
