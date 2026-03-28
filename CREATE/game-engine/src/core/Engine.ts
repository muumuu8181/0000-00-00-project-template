import { PhysicsWorld } from './PhysicsWorld';
import { Renderer } from './Renderer';
import { Input } from './Input';
import { GameObject } from '../ecs/GameObject';

export class Engine {
  private static instance: Engine;
  public physicsWorld: PhysicsWorld;
  public renderer: Renderer;
  public input: Input;
  public gameObjects: GameObject[] = [];
  public isRunning: boolean = false;
  private lastTime: number = 0;

  private constructor(canvas: HTMLCanvasElement) {
    this.input = Input.getInstance();
    this.physicsWorld = new PhysicsWorld();
    this.renderer = new Renderer(canvas);
  }

  public static initialize(canvas: HTMLCanvasElement): Engine {
    if (!Engine.instance) {
      Engine.instance = new Engine(canvas);
    }
    return Engine.instance;
  }

  public static getInstance(): Engine {
    if (!Engine.instance) {
      throw new Error("Engine not initialized. Call initialize first.");
    }
    return Engine.instance;
  }

  public addGameObject(go: GameObject): void {
    this.gameObjects.push(go);
    if (go.start) go.start();
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  public stop(): void {
    this.isRunning = false;
  }

  private loop = (): void => {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1); // Cap dt
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.loop);
  };

  private update(deltaTime: number): void {
    if (this.physicsWorld && this.physicsWorld.step) {
      this.physicsWorld.step(deltaTime);
    }

    for (const go of this.gameObjects) {
      if (go.update) go.update(deltaTime);
    }
  }

  private render(): void {
    if (this.renderer && this.renderer.render) {
      this.renderer.render();
    }
  }
}
