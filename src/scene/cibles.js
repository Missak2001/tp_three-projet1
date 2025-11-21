// src/scene/cibles.js
import * as THREE from 'three'
import { randRange } from '../tools.js'

export class Cibles {
  constructor(scene, joueurPos, cabinPos) {
    this.scene = scene
    this.joueurPos = joueurPos
    this.cabinPos = cabinPos

    this.targets = []
    this.lastSpawn = performance.now()

    this.bounds = {
      xMin: -55,
      xMax: 55,
      zMin: -55,
      zMax: 55,
    }

    this.spawnInitial()
  }

  // ---------- Création d'un humain ennemi ----------

  _createHumanoid(colorCorps = 0xb91c1c) {
    const group = new THREE.Group()

    // Corps
    const corps = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 1.2, 0.4),
      new THREE.MeshStandardMaterial({ color: colorCorps, roughness: 0.6 })
    )
    corps.castShadow = true
    corps.position.set(0, 1.2, 0)

    // Tête
    const tete = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffc9a4, roughness: 0.8 })
    )
    tete.castShadow = true
    tete.position.set(0, 2.1, 0)

    // Jambes
    const jambeGeo = new THREE.BoxGeometry(0.25, 0.9, 0.25)
    const jambeMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.9,
    })
    const jambeG = new THREE.Mesh(jambeGeo, jambeMat)
    jambeG.castShadow = true
    jambeG.position.set(-0.2, 0.45, 0)
    const jambeD = new THREE.Mesh(jambeGeo, jambeMat)
    jambeD.castShadow = true
    jambeD.position.set(0.2, 0.45, 0)

    // Bras
    const brasGeo = new THREE.BoxGeometry(0.2, 0.9, 0.2)
    const brasMat = new THREE.MeshStandardMaterial({
      color: 0xffc9a4,
      roughness: 0.8,
    })
    const brasG = new THREE.Mesh(brasGeo, brasMat)
    brasG.castShadow = true
    brasG.position.set(-0.6, 1.35, 0)
    const brasD = new THREE.Mesh(brasGeo, brasMat)
    brasD.castShadow = true
    brasD.position.set(0.6, 1.35, 0)

    group.add(corps, tete, jambeG, jambeD, brasG, brasD)

    return group
  }

  // ---------- Spawn ----------

  spawnInitial() {
    for (let i = 0; i < 15; i++) this.spawnOne()
  }

  spawnOne() {
    let x, z
    let tries = 0
    do {
      x = randRange(-50, 50)
      z = randRange(-50, 50)
      const dPlayer = Math.hypot(x - this.joueurPos.x, z - this.joueurPos.z)
      const dCabin = Math.hypot(x - this.cabinPos.x, z - this.cabinPos.z)
      if (dPlayer > 10 && dCabin > 10) break
      tries++
    } while (tries < 20)

    const group = this._createHumanoid(0xb91c1c) // rouge = ennemi

    // placer le groupe (centre au niveau du sol)
    group.position.set(x, 0, z)
    group.castShadow = true

    this.scene.add(group)

    this.targets.push({
      mesh: group,                // racine pour tous les calculs
      alive: true,
      speed: randRange(3, 5),
      radius: 0.7,                // rayon de collision
      velocity: new THREE.Vector3(),
    })
  }

  // ---------- Update : poursuite + spawn infini + collision joueur ----------

  update(delta) {
    const playerPos = this.joueurPos
    let hitPlayer = false

    // spawn continu
    const now = performance.now()
    const alive = this.targets.filter((t) => t.alive).length
    const maxAlive = 40
    if (alive < maxAlive && now - this.lastSpawn > 400) {
      if (Math.random() < 0.6) this.spawnOne()
      this.lastSpawn = now
    }

    for (const t of this.targets) {
      if (!t.alive) continue

      const pos = t.mesh.position

      // direction vers le joueur (XZ)
      const dir = new THREE.Vector3(
        playerPos.x - pos.x,
        0,
        playerPos.z - pos.z
      )
      if (dir.lengthSq() > 0.0001) dir.normalize()

      // déplacement
      pos.addScaledVector(dir, t.speed * delta)

      // clamp dans la carte
      pos.x = THREE.MathUtils.clamp(
        pos.x,
        this.bounds.xMin,
        this.bounds.xMax
      )
      pos.z = THREE.MathUtils.clamp(
        pos.z,
        this.bounds.zMin,
        this.bounds.zMax
      )

      // collision avec le joueur
      const d = pos.distanceTo(playerPos)
      if (d < t.radius + 0.7 * 0.8) {
        hitPlayer = true
      }
    }

    return hitPlayer
  }

  // ---------- Projectiles tuent les cibles ----------

  kill(target) {
    if (!target.alive) return
    this.scene.remove(target.mesh)
    target.alive = false
  }

  // ---------- Reset ----------

  reset() {
    for (const t of this.targets) {
      if (t.alive) this.scene.remove(t.mesh)
    }
    this.targets = []
    this.spawnInitial()
    this.lastSpawn = performance.now()
  }
}
