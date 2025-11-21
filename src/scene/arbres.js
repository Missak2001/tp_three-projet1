import * as THREE from 'three'
import { randRange } from '../tools.js'

export class Arbres {
  constructor(scene) {
    this.scene = scene
    this.colliders = []
    this.createTrees()
  }

  createTrees() {
    const troncMat = new THREE.MeshStandardMaterial({ color: 0x5b3b1a })
    const feuillageMat = new THREE.MeshStandardMaterial({ color: 0x1c5f2c })

    for (let i = 0; i < 60; i++) {
      const x = randRange(-50, 50)
      const z = randRange(-50, 50)

      // éviter que des arbres spawn trop près du joueur
      if (Math.hypot(x, z) < 10) continue

      // --- Tronc ---
      const tronc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.5, 3, 8),
        troncMat
      )
      tronc.position.set(x, 1.5, z)
      tronc.castShadow = true
      this.scene.add(tronc)

      // --- Feuilles ---
      const feuilles = new THREE.Mesh(
        new THREE.SphereGeometry(2, 12, 12),
        feuillageMat
      )
      feuilles.position.set(x, 4, z)
      feuilles.castShadow = true
      this.scene.add(feuilles)

      // --- Collider ---
      this.colliders.push({
        position: new THREE.Vector3(x, 0, z),
        radius: 1.4
      })
    }
  }

  getColliders() {
    return this.colliders
  }
}
