import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';

interface Particle {
  sprite: PIXI.Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotationSpeed: number;
}

export class ParticleManager extends PIXI.Container {
  private particles: Particle[] = [];
  private particlePool: PIXI.Graphics[] = [];
  private maxParticles: number;

  constructor() {
    super();
    this.maxParticles = GameConfig.PERFORMANCE.MAX_PARTICLES;
    this.initializePool();
  }

  private initializePool(): void {
    for (let i = 0; i < GameConfig.POOL.PARTICLE_POOL_SIZE; i++) {
      const particle = this.createParticleGraphics();
      particle.visible = false;
      this.addChild(particle);
      this.particlePool.push(particle);
    }
  }

  private createParticleGraphics(): PIXI.Graphics {
    const g = new PIXI.Graphics();
    g.circle(0, 0, 8);
    g.fill({ color: 0xffd700 });
    return g;
  }

  private acquireParticle(): PIXI.Graphics | null {
    if (this.particles.length >= this.maxParticles) {
      return null;
    }

    let particle = this.particlePool.pop();
    if (!particle) {
      particle = this.createParticleGraphics();
      this.addChild(particle);
    }

    particle.visible = true;
    particle.alpha = 1;
    particle.scale.set(1);
    return particle;
  }

  private releaseParticle(particle: Particle): void {
    particle.sprite.visible = false;
    this.particlePool.push(particle.sprite);

    const index = this.particles.indexOf(particle);
    if (index > -1) {
      this.particles.splice(index, 1);
    }
  }

  /**
   * Create coin explosion effect
   */
  public coinExplosion(x: number, y: number, count = 50): void {
    for (let i = 0; i < count; i++) {
      const sprite = this.acquireParticle();
      if (!sprite) break;

      sprite.x = x;
      sprite.y = y;
      sprite.tint = Math.random() > 0.5 ? 0xffd700 : 0xffaa00;

      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;

      const particle: Particle = {
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 5,
        life: 1,
        maxLife: 1 + Math.random() * 0.5,
        gravity: 0.3,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
      };

      this.particles.push(particle);
    }
  }

  /**
   * Create sparkle effect at position
   */
  public sparkle(x: number, y: number, count = 10): void {
    for (let i = 0; i < count; i++) {
      const sprite = this.acquireParticle();
      if (!sprite) break;

      const offsetX = (Math.random() - 0.5) * 60;
      const offsetY = (Math.random() - 0.5) * 60;

      sprite.x = x + offsetX;
      sprite.y = y + offsetY;
      sprite.tint = 0xffffff;
      sprite.scale.set(0.3 + Math.random() * 0.3);

      const particle: Particle = {
        sprite,
        vx: 0,
        vy: -1 - Math.random(),
        life: 0.5 + Math.random() * 0.5,
        maxLife: 0.5 + Math.random() * 0.5,
        gravity: 0,
        rotationSpeed: 0,
      };

      this.particles.push(particle);
    }
  }

  /**
   * Create win celebration effect
   */
  public winCelebration(centerX: number, centerY: number): void {
    // Burst of coins from center
    this.coinExplosion(centerX, centerY, 100);

    // Sparkles around
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const distance = 200;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      setTimeout(() => this.sparkle(x, y, 5), i * 50);
    }
  }

  /**
   * Create lightning effect
   */
  public lightning(startX: number, startY: number, endX: number, endY: number): void {
    const points = this.generateLightningPoints(startX, startY, endX, endY, 5);

    for (let i = 0; i < points.length - 1; i++) {
      const sprite = this.acquireParticle();
      if (!sprite) break;

      sprite.x = points[i].x;
      sprite.y = points[i].y;
      sprite.tint = 0x88ccff;
      sprite.scale.set(0.5);

      const particle: Particle = {
        sprite,
        vx: 0,
        vy: 0,
        life: 0.2,
        maxLife: 0.2,
        gravity: 0,
        rotationSpeed: 0,
      };

      this.particles.push(particle);
    }
  }

  private generateLightningPoints(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    segments: number
  ): Array<{ x: number; y: number }> {
    const points: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 50;
      const y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 30;
      points.push({ x, y });
    }

    points.push({ x: x2, y: y2 });
    return points;
  }

  /**
   * Create symbol removal effect
   */
  public symbolRemove(x: number, y: number, color: number): void {
    for (let i = 0; i < 15; i++) {
      const sprite = this.acquireParticle();
      if (!sprite) break;

      sprite.x = x;
      sprite.y = y;
      sprite.tint = color;
      sprite.scale.set(0.4 + Math.random() * 0.3);

      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;

      const particle: Particle = {
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.3 + Math.random() * 0.2,
        maxLife: 0.3 + Math.random() * 0.2,
        gravity: 0.1,
        rotationSpeed: (Math.random() - 0.5) * 0.5,
      };

      this.particles.push(particle);
    }
  }

  /**
   * Update all particles (call each frame)
   */
  public update(deltaTime: number): void {
    const dt = deltaTime / 60; // Normalize to 60fps

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      // Update position
      particle.sprite.x += particle.vx;
      particle.sprite.y += particle.vy;

      // Apply gravity
      particle.vy += particle.gravity;

      // Apply rotation
      particle.sprite.rotation += particle.rotationSpeed;

      // Update life
      particle.life -= dt;

      // Update alpha based on life
      const lifeRatio = particle.life / particle.maxLife;
      particle.sprite.alpha = lifeRatio;

      // Remove dead particles
      if (particle.life <= 0) {
        this.releaseParticle(particle);
      }
    }
  }

  /**
   * Clear all particles
   */
  public clear(): void {
    for (const particle of [...this.particles]) {
      this.releaseParticle(particle);
    }
  }

  public getActiveCount(): number {
    return this.particles.length;
  }

  public destroy(): void {
    this.clear();
    super.destroy({ children: true });
  }
}
