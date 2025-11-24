// src/scene/environnement.js
import * as THREE from 'three'
import { DECORS, DEFAULT_DECOR } from '../themesDecor.js'

export class Environnement {
  constructor(scene, decorName = DEFAULT_DECOR) {
    this.scene = scene

    const geometry = new THREE.PlaneGeometry(200, 200)
    const material = new THREE.MeshStandardMaterial({
      color: 0x6b8e23,
      roughness: 1,
      metalness: 0,
    })
    this.ground = new THREE.Mesh(geometry, material)
    this.ground.rotation.x = -Math.PI / 2
    this.ground.receiveShadow = true
    scene.add(this.ground)

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.2)
    this.dirLight.castShadow = true
    this.dirLight.position.set(20, 50, 20)
    this.dirLight.shadow.mapSize.set(2048, 2048)
    scene.add(this.dirLight)

    this.ambient = new THREE.AmbientLight(0x777777)
    scene.add(this.ambient)

    this.setTheme(decorName)
  }

  setTheme(name) {
    const conf = DECORS[name] || DECORS[DEFAULT_DECOR]

    this.ground.material.color.set(conf.groundColor)
    this.dirLight.color.set(conf.lightColor)
    this.dirLight.intensity = conf.lightIntensity
    this.ambient.color.set(conf.ambient)

    if (!this.scene.fog) {
      this.scene.fog = new THREE.Fog(conf.fogColor, conf.fogNear, conf.fogFar)
    } else {
      this.scene.fog.color.set(conf.fogColor)
      this.scene.fog.near = conf.fogNear
      this.scene.fog.far = conf.fogFar
    }

    this.scene.background = new THREE.Color(conf.skyColor)
  }
}
