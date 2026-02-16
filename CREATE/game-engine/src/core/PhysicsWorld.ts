import * as CANNON from 'cannon-es';

export class PhysicsWorld {
  public world: CANNON.World;

  constructor() {
    this.world = new CANNON.World();
    this.world.gravity.set(0, -9.82, 0); // Default gravity
    this.world.broadphase = new CANNON.NaiveBroadphase();
    (this.world.solver as CANNON.GSSolver).iterations = 10;
  }

  public step(deltaTime: number) {
    this.world.step(1 / 60, deltaTime, 3);
  }
}
