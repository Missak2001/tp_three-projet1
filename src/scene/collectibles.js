import * as THREE from 'three'
import { randRange } from '../tools.js'

export class Collectibles {
  constructor(scene, cabinPos) {
    this.scene = scene
    this.cabinPos = cabinPos
    this.items = []

    this.spawn()
  }

  spawn() {
    const mat = new THREE.MeshStandardMaterial({ color: 0xd9b382 })

    for (let i = 0; i < 8; i++) {
      let x, z
      do {
        x = randRange(-45, 45)
        z = randRange(-45, 45)
      } while (Math.hypot(x, z) < 10)

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.4, 0.8, 8),
        mat
      )
      mesh.position.set(x, 0.4, z)
      mesh.castShadow = true

      this.scene.add(mesh)
      this.items.push({ mesh, collected: false })
    }
  }

  getAll() {
    return this.items
  }

  collect(item) {
    this.scene.remove(item.mesh)
    item.collected = true
  }

  reset() {
    for (const i of this.items) this.scene.remove(i.mesh)
    this.items = []
    this.spawn()
  }
}
