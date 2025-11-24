// src/scene/voiture.js
import * as THREE from 'three'

export class Voiture {
  constructor(scene, position = new THREE.Vector3(0, 0, 0)) {
    this.scene = scene
    this.isDestroyed = false
    this.maxHealth = 5
    this.health = this.maxHealth

    this.mesh = new THREE.Group()
    this.mesh.position.copy(position)

    const corps = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 1.0, 1.8),
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.4,
        metalness: 0.3,
      })
    )
    corps.castShadow = true
    corps.position.set(0, 0.75, 0)

    const toit = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.7, 1.4),
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.4,
        metalness: 0.3,
      })
    )
    toit.castShadow = true
    toit.position.set(0, 1.3, 0)

    this.mesh.add(corps, toit)
    this.scene.add(this.mesh)

    this.radius = 2.0
  }

  get position() {
    return this.mesh.position
  }

  setPosition(pos) {
    this.mesh.position.copy(pos)
  }

  setRotationY(a) {
    this.mesh.rotation.y = a
  }

  damage(amount) {
    if (this.isDestroyed) return
    this.health -= amount
    if (this.health <= 0) {
      this.health = 0
      this.destroy()
    }
  }

  destroy() {
    if (this.isDestroyed) return
    this.isDestroyed = true
    this.scene.remove(this.mesh)
  }
}
