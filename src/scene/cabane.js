// src/scene/cabane.js
import * as THREE from 'three'

export class Cabane {
  constructor(scene, decorName = 'Forêt') {
    this.scene = scene
    this.position = new THREE.Vector3(35, 0, -30)

    this.bodyMat = new THREE.MeshStandardMaterial()
    this.roofMat = new THREE.MeshStandardMaterial()

    this.setTheme(decorName)
    this._createMeshes()
  }

  setTheme(name) {
    let bodyColor = 0x8b5a2b
    let roofColor = 0x3b2b1a

    switch (name) {
      case 'Neige':
        bodyColor = 0xe5e7eb
        roofColor = 0x9ca3af
        break
      case 'Désert':
        bodyColor = 0xca8a04
        roofColor = 0x854d0e
        break
      case 'Nuit':
        bodyColor = 0x4b5563
        roofColor = 0x1f2937
        break
      case 'Forêt':
      default:
        bodyColor = 0x8b5a2b
        roofColor = 0x3b2b1a
        break
    }

    this.bodyMat.color.setHex(bodyColor)
    this.roofMat.color.setHex(roofColor)
    this.bodyMat.roughness = 0.9
    this.roofMat.roughness = 0.7
  }

  _createMeshes() {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3, 4),
      this.bodyMat
    )
    body.castShadow = true
    body.receiveShadow = true
    body.position.set(this.position.x, 1.5, this.position.z)

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 2, 4),
      this.roofMat
    )
    roof.castShadow = true
    roof.receiveShadow = true
    roof.position.set(this.position.x, 4, this.position.z)
    roof.rotation.y = Math.PI / 4

    this.scene.add(body)
    this.scene.add(roof)
  }
}
