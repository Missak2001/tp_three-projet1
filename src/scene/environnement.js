import * as THREE from 'three'

export class Environnement {
  constructor(scene) {
    this.scene = scene

    const bgColor = 0x88aacc
    this.scene.background = new THREE.Color(bgColor)
    this.scene.fog = new THREE.Fog(bgColor, 30, 120)

    this._createLights()
    this._createGround()
  }

  _createLights() {
    const hemi = new THREE.HemisphereLight(0xddeeee, 0x445566, 0.8)
    this.scene.add(hemi)

    const dir = new THREE.DirectionalLight(0xffffff, 1.2)
    dir.position.set(20, 40, 10)
    dir.castShadow = true
    dir.shadow.mapSize.set(2048, 2048)
    this.scene.add(dir)
  }

  _createGround() {
    const geo = new THREE.PlaneGeometry(120, 120)
    const mat = new THREE.MeshStandardMaterial({ color: 0x446633 })
    const ground = new THREE.Mesh(geo, mat)

    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true

    this.scene.add(ground)
  }
}
