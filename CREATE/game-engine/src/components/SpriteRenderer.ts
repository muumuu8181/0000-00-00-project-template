import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';
import * as THREE from 'three';
import { Engine } from '../core/Engine';

export class SpriteRenderer extends Component {
  public sprite: THREE.Sprite;

  constructor(gameObject: GameObject) {
    super(gameObject);
    // Using a placeholder URL for the default sprite
    const map = new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/sprite0.png');
    const material = new THREE.SpriteMaterial({ map: map });
    this.sprite = new THREE.Sprite(material);
    this.sprite.scale.set(1, 1, 1);
  }

  public start() {
    const engine = Engine.getInstance();
    if (engine && engine.renderer) {
      engine.renderer.scene.add(this.sprite);
    }
    this.updateTransform();
  }

  public update(deltaTime: number) {
    this.updateTransform();
  }

  private updateTransform() {
    const transform = this.gameObject.transform;
    this.sprite.position.copy(transform.position);
    this.sprite.scale.copy(transform.scale);
  }

  public destroy() {
    const engine = Engine.getInstance();
    if (engine && engine.renderer) {
      engine.renderer.scene.remove(this.sprite);
    }
    this.sprite.material.dispose();
  }
}
