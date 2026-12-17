import * as THREE from "three";
import { getPlayerBounds } from "./room";

const EYE_HEIGHT = 1.7;
const MOVE_SPEED = 4.2;
const LOOK_SENSITIVITY = 0.0022;

export class FirstPersonControls {
  readonly object = new THREE.Object3D();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly dom: HTMLElement;
  private readonly euler = new THREE.Euler(0, 0, 0, "YXZ");
  private readonly keys = new Set<string>();
  private locked = false;

  constructor(camera: THREE.PerspectiveCamera, dom: HTMLElement) {
    this.camera = camera;
    this.dom = dom;
    this.object.position.set(0, EYE_HEIGHT, 2.5);
    this.object.add(this.camera);
    this.camera.position.set(0, 0, 0);

    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
  }

  get isLocked() {
    return this.locked;
  }

  requestLock() {
    this.dom.requestPointerLock();
  }

  dispose() {
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
  }

  update(dt: number) {
    if (!this.locked) return;

    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const wish = new THREE.Vector3();
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) wish.add(forward);
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) wish.sub(forward);
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) wish.add(right);
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) wish.sub(right);

    if (wish.lengthSq() > 0) {
      wish.normalize().multiplyScalar(MOVE_SPEED * dt);
      this.object.position.add(wish);
    }

    const b = getPlayerBounds();
    this.object.position.x = THREE.MathUtils.clamp(
      this.object.position.x,
      b.minX,
      b.maxX,
    );
    this.object.position.z = THREE.MathUtils.clamp(
      this.object.position.z,
      b.minZ,
      b.maxZ,
    );
    this.object.position.y = EYE_HEIGHT;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.locked) return;
    this.euler.setFromQuaternion(this.camera.quaternion);
    this.euler.y -= e.movementX * LOOK_SENSITIVITY;
    this.euler.x -= e.movementY * LOOK_SENSITIVITY;
    this.euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.euler.x));
    this.camera.quaternion.setFromEuler(this.euler);
  };

  private onPointerLockChange = () => {
    this.locked = document.pointerLockElement === this.dom;
  };
}
