import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';
import * as CANNON from 'cannon-es';
import { Engine } from '../core/Engine';

export class RigidBody extends Component {
  public body: CANNON.Body;

  constructor(gameObject: GameObject) {
    super(gameObject);
    this.body = new CANNON.Body({
      mass: 1, // Dynamic by default
      shape: new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5)) // Default shape
    });

    // Set initial position from transform
    const transform = this.gameObject.transform;
    this.body.position.set(transform.position.x, transform.position.y, transform.position.z);
    this.body.quaternion.set(transform.quaternion.x, transform.quaternion.y, transform.quaternion.z, transform.quaternion.w);
  }

  public start() {
    // Add to physics world
    const engine = Engine.getInstance();
    if (engine && engine.physicsWorld) {
      engine.physicsWorld.world.addBody(this.body);
    }
  }

  public update(deltaTime: number) {
    // Sync Transform from Physics Body
    const transform = this.gameObject.transform;
    transform.position.set(this.body.position.x, this.body.position.y, this.body.position.z);
    transform.quaternion.set(this.body.quaternion.x, this.body.quaternion.y, this.body.quaternion.z, this.body.quaternion.w);
    // Also update Euler for convenience if needed
    transform.rotation.setFromQuaternion(transform.quaternion);
  }

  public destroy() {
    const engine = Engine.getInstance();
    if (engine && engine.physicsWorld) {
      engine.physicsWorld.world.removeBody(this.body);
    }
  }
}
