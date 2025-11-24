// src/scene/collectibles.js
import * as THREE from 'three'
import { randRange } from '../tools.js'

export class Collectibles {
  constructor(scene, cabinPosition) {
    this.scene = scene
    this.cabinPosition = cabinPosition
    this.items = []

    this._createCollectibles()
  }

  _createCollectibles() {
    const material = new THREE.MeshStandardMaterial({
      color: 0xd9b382,
      roughness: 0.8,
    })

    const center = new THREE.Vector3(0, 0, 0)
    const cab = this.cabinPosition

    const count = 8
    for (let i = 0; i < count; i++) {
      let x, z
      let tries = 0
      do {
        x = randRange(-45, 45)
        z = randRange(-45, 45)
        const dPlayer = Math.hypot(x - center.x, z - center.z)
        const dCab = Math.hypot(x - cab.x, z - cab.z)
        if (dPlayer > 8 && dCab > 8) break
        tries++
      } while (tries < 20)

      const geo = new THREE.CylinderGeometry(0.2, 0.4, 0.8, 8)
      const mesh = new THREE.Mesh(geo, material)
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.position.set(x, 0.4, z)
      this.scene.add(mesh)

      this.items.push({
        mesh,
        collected: false,
      })
    }
  }

  getAll() {
    return this.items
  }

  collect(obj) {
    if (obj.collected) return
    this.scene.remove(obj.mesh)
    obj.collected = true
  }

  reset() {
    for (const c of this.items) {
      this.scene.remove(c.mesh)
    }
    this.items = []
    this._createCollectibles()
  }
}
