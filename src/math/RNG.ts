/**
 * Random Number Generator using xorshift128+ algorithm
 * Provides high-quality pseudo-random numbers suitable for gaming
 */
export class RNG {
  private state0: number;
  private state1: number;

  constructor(seed?: number) {
    // Initialize with seed or use current time
    const initialSeed = seed ?? Date.now();
    this.state0 = this.splitmix64(initialSeed);
    this.state1 = this.splitmix64(this.state0);
  }

  /**
   * SplitMix64 for seeding
   */
  private splitmix64(seed: number): number {
    seed = (seed + 0x9e3779b97f4a7c15) | 0;
    let z = seed;
    z = Math.imul(z ^ (z >>> 30), 0xbf58476d1ce4e5b9);
    z = Math.imul(z ^ (z >>> 27), 0x94d049bb133111eb);
    return (z ^ (z >>> 31)) >>> 0;
  }

  /**
   * xorshift128+ algorithm
   * Returns a random 32-bit unsigned integer
   */
  private next(): number {
    let s1 = this.state0;
    const s0 = this.state1;
    this.state0 = s0;
    s1 ^= s1 << 23;
    s1 ^= s1 >>> 17;
    s1 ^= s0;
    s1 ^= s0 >>> 26;
    this.state1 = s1;
    return (this.state0 + this.state1) >>> 0;
  }

  /**
   * Returns a random float between 0 (inclusive) and 1 (exclusive)
   */
  public random(): number {
    return this.next() / 4294967296;
  }

  /**
   * Returns a random integer between min (inclusive) and max (inclusive)
   */
  public randomInt(min: number, max: number): number {
    return Math.floor(this.random() * (max - min + 1)) + min;
  }

  /**
   * Returns a random float between min (inclusive) and max (exclusive)
   */
  public randomFloat(min: number, max: number): number {
    return this.random() * (max - min) + min;
  }

  /**
   * Returns true with the given probability (0-1)
   */
  public chance(probability: number): boolean {
    return this.random() < probability;
  }

  /**
   * Selects a random item from an array
   */
  public pick<T>(array: T[]): T {
    return array[this.randomInt(0, array.length - 1)];
  }

  /**
   * Shuffles an array in place using Fisher-Yates algorithm
   */
  public shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * Weighted random selection
   * Returns the index of the selected item based on weights
   */
  public weightedSelect(weights: number[]): number {
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    let random = this.random() * totalWeight;

    for (let i = 0; i < weights.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return i;
      }
    }

    // Fallback (should not happen with valid weights)
    return weights.length - 1;
  }

  /**
   * Weighted random selection with items
   * Returns the selected item based on weights
   */
  public weightedPick<T extends { weight: number }>(items: T[]): T {
    const weights = items.map((item) => item.weight);
    const index = this.weightedSelect(weights);
    return items[index];
  }

  /**
   * Reset RNG with a new seed
   */
  public setSeed(seed: number): void {
    this.state0 = this.splitmix64(seed);
    this.state1 = this.splitmix64(this.state0);
  }

  /**
   * Get current state (for saving/restoring)
   */
  public getState(): { state0: number; state1: number } {
    return { state0: this.state0, state1: this.state1 };
  }

  /**
   * Set state (for restoring)
   */
  public setState(state: { state0: number; state1: number }): void {
    this.state0 = state.state0;
    this.state1 = state.state1;
  }
}

// Default RNG instance
export const rng = new RNG();
