// src/Camera.js
import * as THREE from 'three'

export class Camera {
  constructor() {
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    )

    // offset par rapport au joueur (derrière et au-dessus)
    this.offset = new THREE.Vector3(0, 8, 12)
  }

  follow(targetPosition) {
    const desired = targetPosition.clone().add(this.offset)
    // interpolation douce
    this.camera.position.lerp(desired, 0.1)
    this.camera.lookAt(targetPosition)
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
  }
}
