import { Howl, Howler } from 'howler';
import { SoundId, AudioConfig, AudioSettings } from '../config/AudioConfig';
import { eventBus } from '../core/EventEmitter';
import { GameEvent } from '../types/EventTypes';

// Simple synthesized sounds using Web Audio API
class SynthSound {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  public playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.3): void {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

      gainNode.gain.setValueAtTime(volume * AudioSettings.MASTER_VOLUME, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Silently fail if audio context not available
    }
  }

  public playNoise(duration: number, volume = 0.1): void {
    try {
      const ctx = this.getContext();
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = ctx.createBufferSource();
      const gainNode = ctx.createGain();

      source.buffer = buffer;
      gainNode.gain.setValueAtTime(volume * AudioSettings.MASTER_VOLUME, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.start();
    } catch {
      // Silently fail
    }
  }
}

export class AudioManager {
  private static instance: AudioManager;
  private sounds: Map<SoundId, Howl> = new Map();
  private synth: SynthSound;
  private isMuted = false;
  private isInitialized = false;
  private currentMusic: Howl | null = null;

  private constructor() {
    this.synth = new SynthSound();
    this.setupEventListeners();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private setupEventListeners(): void {
    eventBus.on(GameEvent.AUDIO_MUTE_TOGGLE, () => {
      this.toggleMute();
    });
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // Set global Howler settings
    Howler.volume(AudioSettings.MASTER_VOLUME);

    // For this demo, we'll use synthesized sounds
    // In production, you would load actual audio files
    this.isInitialized = true;

    console.log('AudioManager initialized (using synthesized sounds)');
  }

  public play(soundId: SoundId): void {
    if (this.isMuted) return;

    const config = AudioConfig[soundId];
    if (!config) return;

    // Use synthesized sounds based on sound type
    switch (soundId) {
      case SoundId.BUTTON_CLICK:
        this.synth.playTone(800, 0.1, 'square', config.volume * 0.5);
        break;

      case SoundId.SPIN_START:
        this.synth.playTone(200, 0.3, 'sawtooth', config.volume);
        this.synth.playTone(300, 0.2, 'sawtooth', config.volume * 0.5);
        break;

      case SoundId.REEL_STOP:
        this.synth.playTone(150, 0.1, 'square', config.volume);
        this.synth.playNoise(0.05, config.volume * 0.3);
        break;

      case SoundId.WIN_SMALL:
        this.playWinSound(400, 0.3, config.volume);
        break;

      case SoundId.WIN_MEDIUM:
        this.playWinSound(500, 0.5, config.volume);
        break;

      case SoundId.WIN_BIG:
        this.playWinSound(600, 0.8, config.volume);
        break;

      case SoundId.WIN_MEGA:
        this.playWinSound(700, 1.2, config.volume);
        break;

      case SoundId.WIN_COUNTER:
        this.synth.playTone(1000 + Math.random() * 200, 0.05, 'sine', config.volume * 0.3);
        break;

      case SoundId.TUMBLE_REMOVE:
        this.synth.playTone(600, 0.15, 'triangle', config.volume);
        this.synth.playTone(400, 0.1, 'triangle', config.volume * 0.5);
        break;

      case SoundId.TUMBLE_DROP:
        this.synth.playTone(200, 0.2, 'sine', config.volume);
        break;

      case SoundId.MULTIPLIER_APPEAR:
        this.synth.playTone(800, 0.1, 'sine', config.volume);
        this.synth.playTone(1000, 0.1, 'sine', config.volume);
        this.synth.playTone(1200, 0.15, 'sine', config.volume);
        break;

      case SoundId.SCATTER_LAND:
        this.synth.playTone(600, 0.2, 'sine', config.volume);
        this.synth.playTone(800, 0.2, 'sine', config.volume);
        this.synth.playTone(1000, 0.3, 'sine', config.volume);
        break;

      case SoundId.FREE_SPINS_TRIGGER:
        this.playFreeSpinsSound(config.volume);
        break;

      case SoundId.THUNDER:
        this.synth.playNoise(0.5, config.volume);
        this.synth.playTone(60, 0.4, 'sawtooth', config.volume);
        break;

      case SoundId.COIN_DROP:
        this.synth.playTone(1200, 0.1, 'sine', config.volume);
        this.synth.playTone(1000, 0.1, 'sine', config.volume * 0.7);
        break;

      case SoundId.BET_CHANGE:
        this.synth.playTone(600, 0.05, 'sine', config.volume);
        break;

      case SoundId.ERROR:
        this.synth.playTone(200, 0.2, 'square', config.volume);
        break;
    }
  }

  private playWinSound(baseFreq: number, duration: number, volume: number): void {
    const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.synth.playTone(freq, duration / 4, 'sine', volume * (1 - index * 0.2));
      }, index * 100);
    });
  }

  private playFreeSpinsSound(volume: number): void {
    const notes = [400, 500, 600, 800, 1000, 1200];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.synth.playTone(freq, 0.3, 'sine', volume);
      }, index * 150);
    });
  }

  public playMusic(soundId: SoundId): void {
    if (this.isMuted) return;

    // Stop current music
    this.stopMusic();

    // For demo, we just log that music would play
    console.log(`Playing music: ${soundId}`);

    // In production, you would load and play actual music files:
    // const sound = this.sounds.get(soundId);
    // if (sound) {
    //   this.currentMusic = sound;
    //   sound.play();
    // }
  }

  public stopMusic(): void {
    if (this.currentMusic) {
      this.currentMusic.stop();
      this.currentMusic = null;
    }
  }

  public stop(soundId: SoundId): void {
    const sound = this.sounds.get(soundId);
    if (sound) {
      sound.stop();
    }
  }

  public stopAll(): void {
    Howler.stop();
  }

  public mute(): void {
    this.isMuted = true;
    Howler.mute(true);
  }

  public unmute(): void {
    this.isMuted = false;
    Howler.mute(false);
  }

  public toggleMute(): void {
    if (this.isMuted) {
      this.unmute();
    } else {
      this.mute();
    }
  }

  public isSoundMuted(): boolean {
    return this.isMuted;
  }

  public setMasterVolume(volume: number): void {
    AudioSettings.MASTER_VOLUME = Math.max(0, Math.min(1, volume));
    Howler.volume(AudioSettings.MASTER_VOLUME);
  }

  public getMasterVolume(): number {
    return AudioSettings.MASTER_VOLUME;
  }

  // Unlock audio on first user interaction (mobile requirement)
  public unlock(): void {
    const unlock = () => {
      Howler.ctx?.resume();
      document.removeEventListener('touchstart', unlock);
      document.removeEventListener('click', unlock);
    };

    document.addEventListener('touchstart', unlock, { once: true });
    document.addEventListener('click', unlock, { once: true });
  }

  public destroy(): void {
    this.stopAll();
    this.sounds.forEach((sound) => sound.unload());
    this.sounds.clear();
  }
}
