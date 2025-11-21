import * as THREE from 'three'

export class Cabane {
  constructor(scene) {
    this.scene = scene
    this.position = new THREE.Vector3(35, 0, -30)
    this.createCabane()
  }

  createCabane() {
    const corps = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3, 4),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
    )
    corps.position.set(this.position.x, 1.5, this.position.z)
    corps.castShadow = true

    const toit = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 2, 4),
      new THREE.MeshStandardMaterial({ color: 0x3b2b1a })
    )
    toit.position.set(this.position.x, 4, this.position.z)
    toit.rotation.y = Math.PI / 4

    this.scene.add(corps)
    this.scene.add(toit)
  }
}
