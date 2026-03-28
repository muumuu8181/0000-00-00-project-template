import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';
import * as THREE from 'three';
import { Engine } from '../core/Engine';

export class MeshRenderer extends Component {
  public mesh: THREE.Mesh;

  constructor(gameObject: GameObject) {
    super(gameObject);
    // Default mesh
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    this.mesh = new THREE.Mesh(geometry, material);
  }

  public start() {
    const engine = Engine.getInstance();
    if (engine && engine.renderer) {
      engine.renderer.scene.add(this.mesh);
    }
    // Set initial transform
    this.updateTransform();
  }

  public update(deltaTime: number) {
    this.updateTransform();
  }

  private updateTransform() {
    const transform = this.gameObject.transform;
    this.mesh.position.copy(transform.position);
    this.mesh.quaternion.copy(transform.quaternion);
    this.mesh.scale.copy(transform.scale);
  }

  public destroy() {
    const engine = Engine.getInstance();
    if (engine && engine.renderer) {
      engine.renderer.scene.remove(this.mesh);
    }
    // Dispose geometry/material
    this.mesh.geometry.dispose();
    if (Array.isArray(this.mesh.material)) {
      this.mesh.material.forEach(m => m.dispose());
    } else {
      (this.mesh.material as THREE.Material).dispose();
    }
  }
}
