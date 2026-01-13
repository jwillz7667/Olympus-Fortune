import gsap from 'gsap';
import { Symbol } from '../components/Symbol';
import { GameConfig } from '../config/GameConfig';

export class SymbolAnimations {
  /**
   * Play spin blur effect on symbol
   */
  public static spin(symbol: Symbol): gsap.core.Tween {
    symbol.setState('spinning');
    return gsap.to(symbol, {
      alpha: 0.7,
      duration: GameConfig.TIMING.SPIN_START_DURATION / 1000,
    });
  }

  /**
   * Stop spinning and show symbol
   */
  public static stop(symbol: Symbol): gsap.core.Timeline {
    const timeline = gsap.timeline();

    timeline
      .to(symbol, {
        alpha: 1,
        duration: 0.1,
      })
      .fromTo(
        symbol.scale,
        { x: 1.1, y: 0.9 },
        {
          x: 1,
          y: 1,
          duration: GameConfig.TIMING.REEL_BOUNCE_DURATION / 1000,
          ease: 'back.out(2)',
        }
      );

    timeline.eventCallback('onComplete', () => {
      symbol.setState('idle');
    });

    return timeline;
  }

  /**
   * Landing animation for new symbols dropping in
   */
  public static land(symbol: Symbol, targetY: number, delay = 0): gsap.core.Tween {
    symbol.setState('landing');

    return gsap.to(symbol, {
      y: targetY,
      duration: GameConfig.TIMING.TUMBLE_DROP_DURATION / 1000,
      delay,
      ease: 'bounce.out',
      onComplete: () => {
        symbol.setState('idle');
      },
    });
  }

  /**
   * Win highlight animation - pulse and glow
   */
  public static win(symbol: Symbol): gsap.core.Timeline {
    symbol.setState('winning');
    symbol.setWinning(true);

    const timeline = gsap.timeline({ repeat: -1, yoyo: true });

    timeline
      .to(symbol.scale, {
        x: 1.1,
        y: 1.1,
        duration: GameConfig.TIMING.WIN_PULSE_DURATION / 1000,
        ease: 'sine.inOut',
      })
      .to(
        symbol,
        {
          rotation: 0.05,
          duration: GameConfig.TIMING.WIN_PULSE_DURATION / 1000 / 2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: 1,
        },
        0
      );

    return timeline;
  }

  /**
   * Stop win animation
   */
  public static stopWin(symbol: Symbol): void {
    gsap.killTweensOf(symbol);
    gsap.killTweensOf(symbol.scale);
    symbol.scale.set(1);
    symbol.rotation = 0;
    symbol.setWinning(false);
    symbol.setState('idle');
  }

  /**
   * Remove animation - shrink and fade
   */
  public static remove(symbol: Symbol): gsap.core.Timeline {
    symbol.setState('removing');

    const timeline = gsap.timeline();

    timeline
      .to(symbol.scale, {
        x: 0,
        y: 0,
        duration: GameConfig.TIMING.TUMBLE_REMOVE_DURATION / 1000,
        ease: 'back.in(2)',
      })
      .to(
        symbol,
        {
          alpha: 0,
          duration: GameConfig.TIMING.TUMBLE_REMOVE_DURATION / 1000,
        },
        0
      );

    return timeline;
  }

  /**
   * Explode animation - burst outward
   */
  public static explode(symbol: Symbol): gsap.core.Timeline {
    symbol.setState('removing');

    const timeline = gsap.timeline();

    timeline
      .to(symbol.scale, {
        x: 1.3,
        y: 1.3,
        duration: 0.1,
        ease: 'power2.out',
      })
      .to(symbol.scale, {
        x: 0,
        y: 0,
        duration: 0.2,
        ease: 'power2.in',
      })
      .to(
        symbol,
        {
          alpha: 0,
          duration: 0.2,
        },
        0.1
      );

    return timeline;
  }

  /**
   * Drop animation for cascading
   */
  public static drop(
    symbol: Symbol,
    fromY: number,
    toY: number,
    delay = 0
  ): gsap.core.Tween {
    symbol.y = fromY;

    return gsap.to(symbol, {
      y: toY,
      duration: GameConfig.TIMING.TUMBLE_DROP_DURATION / 1000,
      delay,
      ease: 'bounce.out',
    });
  }

  /**
   * Scatter highlight animation
   */
  public static scatterLand(symbol: Symbol): gsap.core.Timeline {
    const timeline = gsap.timeline();

    timeline
      .to(symbol.scale, {
        x: 1.3,
        y: 1.3,
        duration: 0.2,
        ease: 'back.out(3)',
      })
      .to(symbol.scale, {
        x: 1,
        y: 1,
        duration: 0.3,
        ease: 'elastic.out(1, 0.5)',
      });

    return timeline;
  }

  /**
   * Multiplier attach animation
   */
  public static attachMultiplier(symbol: Symbol): gsap.core.Timeline {
    const timeline = gsap.timeline();

    timeline.fromTo(
      symbol.scale,
      { x: 1.2, y: 1.2 },
      {
        x: 1,
        y: 1,
        duration: 0.3,
        ease: 'elastic.out(1, 0.5)',
      }
    );

    return timeline;
  }

  /**
   * Batch win animation for multiple symbols
   */
  public static batchWin(symbols: Symbol[]): gsap.core.Timeline {
    const timeline = gsap.timeline();

    symbols.forEach((symbol, index) => {
      const delay = index * 0.05;
      timeline.add(this.win(symbol), delay);
    });

    return timeline;
  }

  /**
   * Batch remove animation for multiple symbols
   */
  public static batchRemove(symbols: Symbol[]): gsap.core.Timeline {
    const timeline = gsap.timeline();

    symbols.forEach((symbol) => {
      timeline.add(this.remove(symbol), 0);
    });

    return timeline;
  }

  /**
   * Reset symbol to default state
   */
  public static reset(symbol: Symbol): void {
    gsap.killTweensOf(symbol);
    gsap.killTweensOf(symbol.scale);
    symbol.reset();
  }

  /**
   * Batch reset all symbols
   */
  public static batchReset(symbols: Symbol[]): void {
    symbols.forEach((symbol) => this.reset(symbol));
  }
}
