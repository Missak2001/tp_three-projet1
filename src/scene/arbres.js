// src/scene/arbres.js
import * as THREE from 'three'
import { randRange } from '../tools.js'

export class Arbres {
  constructor(scene, decorName = 'Forêt') {
    this.scene = scene
    this.colliders = []

    this.trunkMat = new THREE.MeshStandardMaterial()
    this.leavesMat = new THREE.MeshStandardMaterial()

    this.setTheme(decorName)
    this._createTrees()
  }

  setTheme(name) {
    let trunkColor = 0x5b3b1a
    let leavesColor = 0x1c5f2c

    switch (name) {
      case 'Neige':
        trunkColor = 0x5b3b1a
        leavesColor = 0xe5f6ff
        break
      case 'Désert':
        trunkColor = 0xc4a484
        leavesColor = 0xeab308
        break
      case 'Nuit':
        trunkColor = 0x374151
        leavesColor = 0x0f766e
        break
      case 'Forêt':
      default:
        trunkColor = 0x5b3b1a
        leavesColor = 0x1c5f2c
        break
    }

    this.trunkMat.color.setHex(trunkColor)
    this.trunkMat.roughness = 1
    this.leavesMat.color.setHex(leavesColor)
    this.leavesMat.roughness = 0.8
  }

  _createTrees() {
    for (let i = 0; i < 60; i++) {
      const x = randRange(-50, 50)
      const z = randRange(-50, 50)
      if (Math.hypot(x, z) < 10) continue

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.5, 3, 8),
        this.trunkMat
      )
      trunk.position.set(x, 1.5, z)
      trunk.castShadow = true
      this.scene.add(trunk)

      const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(2, 12, 12),
        this.leavesMat
      )
      leaves.position.set(x, 4, z)
      leaves.castShadow = true
      this.scene.add(leaves)

      this.colliders.push({
        position: new THREE.Vector3(x, 0, z),
        radius: 1.4,
      })
    }
  }

  getColliders() {
    return this.colliders
  }
}
