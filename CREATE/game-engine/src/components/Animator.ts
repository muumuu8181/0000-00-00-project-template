import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';
import { SpriteRenderer } from './SpriteRenderer';
import * as THREE from 'three';

export class Animator extends Component {
  private spriteRenderer: SpriteRenderer | undefined;
  private currentFrame: number = 0;
  private frameTime: number = 0;
  private durationPerFrame: number = 0.1;
  private totalFrames: number = 1;
  private rows: number = 1;
  private cols: number = 1;
  private isPlaying: boolean = false;

  constructor(gameObject: GameObject) {
    super(gameObject);
  }

  public start() {
    this.spriteRenderer = this.gameObject.getComponent(SpriteRenderer);
  }

  public setupSpriteSheet(cols: number, rows: number, duration: number) {
    this.cols = cols;
    this.rows = rows;
    this.totalFrames = cols * rows;
    this.durationPerFrame = duration;

    if (this.spriteRenderer && this.spriteRenderer.sprite.material.map) {
      const texture = this.spriteRenderer.sprite.material.map;
      texture.repeat.set(1 / cols, 1 / rows);
      // Ensure texture wrapping is correct
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    }
  }

  public play() {
    this.isPlaying = true;
  }

  public stop() {
    this.isPlaying = false;
  }

  public update(deltaTime: number) {
    if (!this.isPlaying) return;

    // Lazily get component if not found in start (e.g. added later)
    if (!this.spriteRenderer) {
        this.spriteRenderer = this.gameObject.getComponent(SpriteRenderer);
        if (!this.spriteRenderer) return;
    }

    this.frameTime += deltaTime;
    if (this.frameTime >= this.durationPerFrame) {
      this.frameTime = 0;
      this.currentFrame = (this.currentFrame + 1) % this.totalFrames;
      this.updateFrame();
    }
  }

  private updateFrame() {
    if (!this.spriteRenderer || !this.spriteRenderer.sprite.material.map) return;

    const col = this.currentFrame % this.cols;
    const row = Math.floor(this.currentFrame / this.cols);

    const texture = this.spriteRenderer.sprite.material.map;
    texture.offset.x = col / this.cols;
    texture.offset.y = 1 - (row + 1) / this.rows;
  }
}
