export enum SoundId {
  // Background music
  MUSIC_MAIN = 'music_main',
  MUSIC_FREE_SPINS = 'music_free_spins',
  MUSIC_BIG_WIN = 'music_big_win',

  // Spin sounds
  SPIN_START = 'spin_start',
  REEL_SPIN = 'reel_spin',
  REEL_STOP = 'reel_stop',

  // Win sounds
  WIN_SMALL = 'win_small',
  WIN_MEDIUM = 'win_medium',
  WIN_BIG = 'win_big',
  WIN_MEGA = 'win_mega',
  WIN_EPIC = 'win_epic',
  WIN_LEGENDARY = 'win_legendary',
  WIN_COUNTER = 'win_counter',
  WIN_COUNTER_END = 'win_counter_end',

  // Feature sounds
  TUMBLE_REMOVE = 'tumble_remove',
  TUMBLE_DROP = 'tumble_drop',
  MULTIPLIER_APPEAR = 'multiplier_appear',
  MULTIPLIER_COLLECT = 'multiplier_collect',
  SCATTER_LAND = 'scatter_land',
  FREE_SPINS_TRIGGER = 'free_spins_trigger',
  FREE_SPIN_START = 'free_spin_start',
  RETRIGGER = 'retrigger',

  // UI sounds
  BUTTON_CLICK = 'button_click',
  BUTTON_HOVER = 'button_hover',
  BET_CHANGE = 'bet_change',
  ERROR = 'error',

  // Ambient
  THUNDER = 'thunder',
  LIGHTNING = 'lightning',
  COIN_DROP = 'coin_drop',
}

export interface AudioDefinition {
  id: SoundId;
  volume: number;
  loop: boolean;
  category: 'music' | 'sfx' | 'ui' | 'ambient';
}

export const AudioConfig: Record<SoundId, AudioDefinition> = {
  // Music (will be synthesized or loaded)
  [SoundId.MUSIC_MAIN]: {
    id: SoundId.MUSIC_MAIN,
    volume: 0.3,
    loop: true,
    category: 'music',
  },
  [SoundId.MUSIC_FREE_SPINS]: {
    id: SoundId.MUSIC_FREE_SPINS,
    volume: 0.4,
    loop: true,
    category: 'music',
  },
  [SoundId.MUSIC_BIG_WIN]: {
    id: SoundId.MUSIC_BIG_WIN,
    volume: 0.5,
    loop: false,
    category: 'music',
  },

  // Spin sounds
  [SoundId.SPIN_START]: {
    id: SoundId.SPIN_START,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },
  [SoundId.REEL_SPIN]: {
    id: SoundId.REEL_SPIN,
    volume: 0.3,
    loop: true,
    category: 'sfx',
  },
  [SoundId.REEL_STOP]: {
    id: SoundId.REEL_STOP,
    volume: 0.6,
    loop: false,
    category: 'sfx',
  },

  // Win sounds
  [SoundId.WIN_SMALL]: {
    id: SoundId.WIN_SMALL,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_MEDIUM]: {
    id: SoundId.WIN_MEDIUM,
    volume: 0.6,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_BIG]: {
    id: SoundId.WIN_BIG,
    volume: 0.7,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_MEGA]: {
    id: SoundId.WIN_MEGA,
    volume: 0.8,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_EPIC]: {
    id: SoundId.WIN_EPIC,
    volume: 0.9,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_LEGENDARY]: {
    id: SoundId.WIN_LEGENDARY,
    volume: 1.0,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_COUNTER]: {
    id: SoundId.WIN_COUNTER,
    volume: 0.3,
    loop: false,
    category: 'sfx',
  },
  [SoundId.WIN_COUNTER_END]: {
    id: SoundId.WIN_COUNTER_END,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },

  // Feature sounds
  [SoundId.TUMBLE_REMOVE]: {
    id: SoundId.TUMBLE_REMOVE,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },
  [SoundId.TUMBLE_DROP]: {
    id: SoundId.TUMBLE_DROP,
    volume: 0.4,
    loop: false,
    category: 'sfx',
  },
  [SoundId.MULTIPLIER_APPEAR]: {
    id: SoundId.MULTIPLIER_APPEAR,
    volume: 0.6,
    loop: false,
    category: 'sfx',
  },
  [SoundId.MULTIPLIER_COLLECT]: {
    id: SoundId.MULTIPLIER_COLLECT,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },
  [SoundId.SCATTER_LAND]: {
    id: SoundId.SCATTER_LAND,
    volume: 0.7,
    loop: false,
    category: 'sfx',
  },
  [SoundId.FREE_SPINS_TRIGGER]: {
    id: SoundId.FREE_SPINS_TRIGGER,
    volume: 0.8,
    loop: false,
    category: 'sfx',
  },
  [SoundId.FREE_SPIN_START]: {
    id: SoundId.FREE_SPIN_START,
    volume: 0.5,
    loop: false,
    category: 'sfx',
  },
  [SoundId.RETRIGGER]: {
    id: SoundId.RETRIGGER,
    volume: 0.8,
    loop: false,
    category: 'sfx',
  },

  // UI sounds
  [SoundId.BUTTON_CLICK]: {
    id: SoundId.BUTTON_CLICK,
    volume: 0.4,
    loop: false,
    category: 'ui',
  },
  [SoundId.BUTTON_HOVER]: {
    id: SoundId.BUTTON_HOVER,
    volume: 0.2,
    loop: false,
    category: 'ui',
  },
  [SoundId.BET_CHANGE]: {
    id: SoundId.BET_CHANGE,
    volume: 0.3,
    loop: false,
    category: 'ui',
  },
  [SoundId.ERROR]: {
    id: SoundId.ERROR,
    volume: 0.5,
    loop: false,
    category: 'ui',
  },

  // Ambient
  [SoundId.THUNDER]: {
    id: SoundId.THUNDER,
    volume: 0.6,
    loop: false,
    category: 'ambient',
  },
  [SoundId.LIGHTNING]: {
    id: SoundId.LIGHTNING,
    volume: 0.5,
    loop: false,
    category: 'ambient',
  },
  [SoundId.COIN_DROP]: {
    id: SoundId.COIN_DROP,
    volume: 0.4,
    loop: false,
    category: 'sfx',
  },
};

export const AudioSettings = {
  MASTER_VOLUME: 1.0,
  MUSIC_VOLUME: 0.5,
  SFX_VOLUME: 0.8,
  UI_VOLUME: 0.6,
  MUTED: false,
};
