import { GameObject } from './GameObject';

export abstract class Component {
  public gameObject: GameObject;

  constructor(gameObject: GameObject) {
    this.gameObject = gameObject;
  }

  public start(): void {}
  public update(deltaTime: number): void {}
  public destroy(): void {}
}
