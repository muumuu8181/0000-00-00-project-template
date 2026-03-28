import { Engine } from '../core/Engine';
import { GameObject } from '../ecs/GameObject';
import { MeshRenderer } from '../components/MeshRenderer';
import { RigidBody } from '../components/RigidBody';
import { SpriteRenderer } from '../components/SpriteRenderer';
import { Transform } from '../components/Transform';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export const setupDemoScene = (engine: Engine) => {
  // Floor
  const floor = new GameObject("Floor");
  floor.transform.setPosition(0, -2, 0);
  floor.transform.setScale(10, 0.5, 10);

  const floorMesh = floor.addComponent(MeshRenderer);
  // MeshRenderer uses BoxGeometry(1,1,1) by default, scaled by transform.
  // Material update
  if (floorMesh.mesh.material instanceof THREE.MeshBasicMaterial) {
      floorMesh.mesh.material.color.setHex(0x444444);
  }

  const floorBody = floor.addComponent(RigidBody);
  // Update shape to match scale
  floorBody.body.type = CANNON.Body.STATIC;
  floorBody.body.mass = 0;
  floorBody.body.shapes = [new CANNON.Box(new CANNON.Vec3(5, 0.25, 5))]; // Half-extents
  floorBody.body.updateMassProperties();

  engine.addGameObject(floor);

  // Cube
  const cube = new GameObject("Cube");
  cube.transform.setPosition(0, 5, 0);

  const cubeMesh = cube.addComponent(MeshRenderer);
  if (cubeMesh.mesh.material instanceof THREE.MeshBasicMaterial) {
      cubeMesh.mesh.material.color.setHex(0xff0000);
  }

  const cubeBody = cube.addComponent(RigidBody);
  // Default box shape is 0.5 half-extent = 1 size. Matches default mesh.
  cubeBody.body.mass = 1;
  cubeBody.body.updateMassProperties();

  engine.addGameObject(cube);

  // Sprite
  const spriteObj = new GameObject("Sprite");
  spriteObj.transform.setPosition(2, 2, 0);
  spriteObj.addComponent(SpriteRenderer);
  engine.addGameObject(spriteObj);

  // Lights
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(5, 10, 7);
  engine.renderer.scene.add(light);

  const ambientLight = new THREE.AmbientLight(0x404040);
  engine.renderer.scene.add(ambientLight);
};
