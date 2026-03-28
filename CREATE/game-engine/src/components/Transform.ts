import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';
import * as THREE from 'three';

export class Transform extends Component {
  public position: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public rotation: THREE.Euler = new THREE.Euler(0, 0, 0);
  public scale: THREE.Vector3 = new THREE.Vector3(1, 1, 1);
  public quaternion: THREE.Quaternion = new THREE.Quaternion();

  constructor(gameObject: GameObject) {
    super(gameObject);
  }

  public setPosition(x: number, y: number, z: number) {
    this.position.set(x, y, z);
  }

  public setRotation(x: number, y: number, z: number) {
    this.rotation.set(x, y, z);
    this.quaternion.setFromEuler(this.rotation);
  }

  public setScale(x: number, y: number, z: number) {
    this.scale.set(x, y, z);
  }
}
