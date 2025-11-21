// src/scene/scene.js
import * as THREE from 'three'
import { Environnement } from './environnement.js'
import { Arbres } from './arbres.js'
import { Cabane } from './cabane.js'
import { Joueur } from './joueur.js'
import { Collectibles } from './collectibles.js'
import { Cibles } from './cibles.js'
import { Projectiles } from './projectiles.js'

export class Scene {
  constructor() {
    // scène three.js
    this.scene = new THREE.Scene()

    // ordre de création des éléments
    this.env = new Environnement(this.scene)
    this.arbres = new Arbres(this.scene)
    this.cabane = new Cabane(this.scene)
    this.joueur = new Joueur(this.scene)
    this.collectibles = new Collectibles(this.scene, this.cabane.position)
    this.cibles = new Cibles(this.scene, this.joueur.position, this.cabane.position)
    this.projectiles = new Projectiles(this.scene)
  }

  // ---------- API utilisée par application.js ----------

  // position du joueur
  getPlayerPosition() {
    return this.joueur.position
  }

  setPlayerPosition(pos) {
    this.joueur.position.copy(pos)
  }

  getPlayerRadius() {
    return this.joueur.radius
  }

  // arbres (pour les collisions)
  getTreeColliders() {
    return this.arbres.getColliders()
  }

  // cabane
  getCabinPosition() {
    return this.cabane.position.clone()
  }

  getDistanceToCabin() {
    return this.joueur.position.distanceTo(this.cabane.position)
  }

  // objets à ramasser
  getCollectibles() {
    return this.collectibles.getAll()
  }

  collectObject(obj) {
    this.collectibles.collect(obj)
  }

  // cibles
  getTargets() {
    return this.cibles.targets
  }

  killTarget(target) {
    this.cibles.kill(target)
  }

  // projectiles
  spawnProjectile(origin, direction) {
    this.projectiles.spawn(origin, direction)
  }

  updateProjectiles(delta) {
    // renvoie le nombre de cibles tuées
    return this.projectiles.update(delta, this.cibles)
  }

  updateTargets(delta) {
    // renvoie true si le joueur est touché
    return this.cibles.update(delta)
  }

  // reset pour recommencer une partie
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
