// src/scene/scene.js
import * as THREE from 'three'
import { Environnement } from './environnement.js'
import { Arbres } from './arbres.js'
import { Cabane } from './cabane.js'
import { Joueur } from './joueur.js'
import { Collectibles } from './collectibles.js'
import { Cibles } from './cibles.js'
import { Projectiles } from './projectiles.js'
import { Voiture } from './voiture.js'
import { DEFAULT_DECOR } from '../themesDecor.js'

export class Scene {
  constructor() {
    this.scene = new THREE.Scene()

    this.currentDecor = DEFAULT_DECOR
    this.env = new Environnement(this.scene, this.currentDecor)
    this.arbres = new Arbres(this.scene, this.currentDecor)
    this.cabane = new Cabane(this.scene, this.currentDecor)

    this.joueur = new Joueur(this.scene)
    this.collectibles = new Collectibles(this.scene, this.cabane.position)
    this.cibles = new Cibles(this.scene, this.joueur.position, this.cabane.position)
    this.projectiles = new Projectiles(this.scene)

    // plusieurs voitures
    this.voitures = [
      new Voiture(this.scene, new THREE.Vector3(-40, 0, 20)),
      new Voiture(this.scene, new THREE.Vector3(30, 0, -5)),
      new Voiture(this.scene, new THREE.Vector3(-25, 0, -35)),
    ]
  }

  setDecor(name) {
    if (!name || name === this.currentDecor) return
    this.currentDecor = name
    this.env.setTheme(name)
    this.arbres.setTheme(name)
    this.cabane.setTheme(name)
  }

  // Joueur
  getPlayerPosition() {
    return this.joueur.position
  }

  setPlayerPosition(pos) {
    this.joueur.position.copy(pos)
  }

  getPlayerRadius() {
    return this.joueur.radius
  }

  setPlayerVisible(v) {
    this.joueur.setVisible(v)
  }

  // Arbres
  getTreeColliders() {
    return this.arbres.getColliders()
  }

  // Cabane
  getCabinPosition() {
    return this.cabane.position.clone()
  }

  getDistanceToCabin() {
    return this.joueur.position.distanceTo(this.cabane.position)
  }

  // Voitures
  getCars() {
    return this.voitures
  }

  getCarRadius() {
    return 2.0
  }

  getClosestCar(playerPos) {
    let best = null
    let bestD = Infinity
    for (const car of this.voitures) {
      if (car.isDestroyed) continue
      const d = playerPos.distanceTo(car.position)
      if (d < bestD) {
        bestD = d
        best = car
      }
    }
    return { car: best, dist: bestD }
  }

  getDistanceToCar() {
    const { car, dist } = this.getClosestCar(this.joueur.position)
    return car ? dist : Infinity
  }

  // Collectibles
  getCollectibles() {
    return this.collectibles.getAll()
  }

  collectObject(obj) {
    this.collectibles.collect(obj)
  }

  // Cibles
  getTargets() {
    return this.cibles.targets
  }

  killTarget(t) {
    this.cibles.kill(t)
  }

  // Projectiles
  spawnProjectile(origin, dir) {
    this.projectiles.spawn(origin, dir)
  }

  updateProjectiles(delta) {
    return this.projectiles.update(delta, this.cibles)
  }

  updateTargets(delta) {
    return this.cibles.update(delta)
  }

  // Reset
  resetPlayer() {
    this.joueur.reset()
  }

  resetCollectibles() {
    this.collectibles.reset()
  }

  resetTargets() {
    this.cibles.reset()
  }

  resetProjectiles() {
    this.projectiles.reset()
  }
}
