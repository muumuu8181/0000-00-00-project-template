import { Component } from './Component';
import { Transform } from '../components/Transform';

export class GameObject {
  public name: string;
  public components: Component[] = [];
  public transform: Transform;

  constructor(name: string = "GameObject") {
    this.name = name;
    this.transform = new Transform(this);
    this.components.push(this.transform);
  }

  public addComponent<T extends Component>(ComponentClass: new (go: GameObject) => T): T {
    const component = new ComponentClass(this);
    this.components.push(component);
    // Note: We don't call start() here automatically because the object might not be in the scene yet.
    // Ideally, start() is called by the Engine when the object is added.
    return component;
  }

  public getComponent<T extends Component>(ComponentClass: new (go: GameObject) => T): T | undefined {
    return this.components.find(c => c instanceof ComponentClass) as T | undefined;
  }

  public start(): void {
    this.components.forEach(c => {
      if (c.start) c.start();
    });
  }

  public update(deltaTime: number): void {
    this.components.forEach(c => {
      if (c.update) c.update(deltaTime);
    });
  }

  public destroy(): void {
    this.components.forEach(c => {
      if (c.destroy) c.destroy();
    });
    this.components = [];
  }
}
