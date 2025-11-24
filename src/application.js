// src/application.js
import * as THREE from 'three'
import { Scene } from './scene/scene.js'
import { Camera } from './camera.js'
import { UI } from './UI.js'
import { Overlay } from './Overlay.js'

export class Application {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    document.body.appendChild(this.renderer.domElement)

    this.scene = new Scene()
    this.camera = new Camera()
    this.overlay = new Overlay()
    this.ui = new UI(() => this.restartGame())

    this.currentDecor = this.ui.getDecor()
    this.scene.setDecor(this.currentDecor)

    this.gameStarted = false
    this.gameOver = false
    this.reachedCabin = false
    this.reachedCar = false

    // Vie joueur
    this.maxHealth = 3
    this.health = this.maxHealth
    this.ui.setPlayerHealth(this.health, this.maxHealth)

    // dégâts cooldown
    this.damageCooldown = 1000
    this.lastDamageTime = 0

    this.collectedCount = 0
    this.totalCollectibles = this.scene.getCollectibles().length
    this.ui.setCollected(this.collectedCount, this.totalCollectibles)

    this.targetsKilled = 0
    this.ui.setTargetsKilled(this.targetsKilled)

    this.ui.setStatus(
      'Clique sur "Start". ZQSD/flèches pour bouger, clic ou espace pour tirer, E pour monter dans une voiture.'
    )

    this.keys = { forward: false, backward: false, left: false, right: false }

    // Voiture
    this.inCar = false
    this.currentCar = null
    this.carSpeed = 0
    this.carAngle = 0
    this.carMaxSpeed = 25
    this.carAccel = 40
    this.carFriction = 8
    this.carTurnSpeed = 2.5

    this.playerVelocity = new THREE.Vector3()
    this.lastShotTime = 0
    this.shotCooldown = 250

    this.clock = new THREE.Clock()
    window.addEventListener('resize', () => this.onResize())

    this._initKeyboard()
    this._initMouse()

    this.overlay.show(
      'Forest Hunt',
      'Ramasse tous les objets, évite les ennemis et échappe-toi par la cabane',
      'Start',
      () => this.startGameFromOverlay()
    )

    this.render = this.render.bind(this)
    this.renderer.setAnimationLoop(this.render)
  }

  // ---------- INPUT ----------
  _initKeyboard() {
    window.addEventListener('keydown', (e) => {
      switch (e.key.toLowerCase()) {
        case 'z':
        case 'w':
        case 'arrowup':
          this.keys.forward = true
          break
        case 's':
        case 'arrowdown':
          this.keys.backward = true
          break
        case 'q':
        case 'a':
        case 'arrowleft':
          this.keys.left = true
          break
        case 'd':
        case 'arrowright':
          this.keys.right = true
          break
        case 'e':
          this._tryEnterCar()
          break
      }
      if (e.code === 'Space') this.fireProjectile()
    })

    window.addEventListener('keyup', (e) => {
      switch (e.key.toLowerCase()) {
        case 'z':
        case 'w':
        case 'arrowup':
          this.keys.forward = false
          break
        case 's':
        case 'arrowdown':
          this.keys.backward = false
          break
        case 'q':
        case 'a':
        case 'arrowleft':
          this.keys.left = false
          break
        case 'd':
        case 'arrowright':
          this.keys.right = false
          break
      }
    })
  }

  _initMouse() {
    window.addEventListener('click', () => this.fireProjectile())
  }

  // ---------- START / RESTART ----------
  startGameFromOverlay() {
    this.restartGame()
    this.overlay.hide()
  }

  restartGame() {
    this.scene.resetPlayer()
    this.scene.resetCollectibles()
    this.scene.resetTargets()
    this.scene.resetProjectiles()

    this.gameStarted = true
    this.gameOver = false
    this.reachedCabin = false
    this.reachedCar = false

    this.health = this.maxHealth
    this.ui.setPlayerHealth(this.health, this.maxHealth)
    this.ui.setCarHealth(0, 0)
    this.lastDamageTime = 0

    this.collectedCount = 0
    this.totalCollectibles = this.scene.getCollectibles().length
    this.ui.setCollected(this.collectedCount, this.totalCollectibles)

    this.targetsKilled = 0
    this.ui.setTargetsKilled(this.targetsKilled)

    this.playerVelocity.set(0, 0, 0)

    this.inCar = false
    this.currentCar = null
    this.carSpeed = 0
    this.carAngle = 0
    this.scene.setPlayerVisible(true)

    this.ui.setStatus(
      'Ramasse tous les objets, tire sur les ennemis, évite-les, puis va à la cabane ou monte dans une voiture (E).'
    )
  }

  // ---------- MOUVEMENT ----------
  _updatePlayer(delta) {
    if (!this.gameStarted || this.gameOver) return

    if (this.inCar && this.currentCar && !this.currentCar.isDestroyed) {
      this._updateCar(delta)
    } else {
      this._updateWalk(delta)
    }
  }

  _updateWalk(delta) {
    const speed = this.ui.getSpeed()
    const acc = speed * 4
    const friction = 6

    const dir = new THREE.Vector2(0, 0)
    if (this.keys.forward) dir.y -= 1
    if (this.keys.backward) dir.y += 1
    if (this.keys.left) dir.x -= 1
    if (this.keys.right) dir.x += 1
    if (dir.length() > 0) dir.normalize()

    this.playerVelocity.x += dir.x * acc * delta
    this.playerVelocity.z += dir.y * acc * delta

    this.playerVelocity.x -= this.playerVelocity.x * friction * delta
    this.playerVelocity.z -= this.playerVelocity.z * friction * delta

    const pos = this.scene.getPlayerPosition().clone()
    pos.x += this.playerVelocity.x * delta
    pos.z += this.playerVelocity.z * delta

    const limit = 55
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit)
    pos.z = THREE.MathUtils.clamp(pos.z, -limit, limit)

    const playerRadius = this.scene.getPlayerRadius()
    const colliders = this.scene.getTreeColliders()

    for (const c of colliders) {
      const dx = pos.x - c.position.x
      const dz = pos.z - c.position.z
      const dist = Math.hypot(dx, dz)
      const minDist = playerRadius + c.radius
      if (dist > 0 && dist < minDist) {
        const factor = minDist / dist
        pos.x = c.position.x + dx * factor
        pos.z = c.position.z + dz * factor
      }
    }

    this.scene.setPlayerPosition(pos)
  }

  _updateCar(delta) {
    let speed = this.carSpeed

    if (this.keys.forward) speed += this.carAccel * delta
    if (this.keys.backward) speed -= this.carAccel * delta

    speed -= speed * this.carFriction * delta
    speed = THREE.MathUtils.clamp(speed, -this.carMaxSpeed, this.carMaxSpeed)
    this.carSpeed = speed

    if (Math.abs(speed) > 0.1) {
      const direction = speed >= 0 ? 1 : -1
      if (this.keys.left) this.carAngle += this.carTurnSpeed * delta * direction
      if (this.keys.right) this.carAngle -= this.carTurnSpeed * delta * direction
    }

    const car = this.currentCar
    if (!car) return

    const pos = car.position.clone()
    const dirX = Math.sin(this.carAngle)
    const dirZ = Math.cos(this.carAngle)

    pos.x += dirX * speed * delta
    pos.z += dirZ * speed * delta

    const limit = 55
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit)
    pos.z = THREE.MathUtils.clamp(pos.z, -limit, limit)

    const carRadius = this.scene.getCarRadius()
    const colliders = this.scene.getTreeColliders()
    for (const c of colliders) {
      const dx = pos.x - c.position.x
      const dz = pos.z - c.position.z
      const dist = Math.hypot(dx, dz)
      const minDist = carRadius + c.radius
      if (dist > 0 && dist < minDist) {
        const factor = minDist / dist
        pos.x = c.position.x + dx * factor
        pos.z = c.position.z + dz * factor
      }
    }

    car.setPosition(pos)
    car.setRotationY(this.carAngle)

    // on "colle" aussi le joueur à la voiture
    this.scene.setPlayerPosition(pos.clone())
  }

  _tryEnterCar() {
    if (!this.gameStarted || this.gameOver || this.inCar) return

    const p = this.scene.getPlayerPosition()
    const { car, dist } = this.scene.getClosestCar(p)
    if (!car || car.isDestroyed || dist > 3) return

    this.inCar = true
    this.currentCar = car
    this.scene.setPlayerVisible(false)
    this.scene.setPlayerPosition(car.position.clone())
    this.carSpeed = 0
    this.carAngle = 0

    this.ui.setCarHealth(car.health, car.maxHealth)
    this.ui.setStatus(
      '🚗 Tu conduis une voiture ! Z/S pour avancer/reculer, Q/D pour tourner. Les ennemis peuvent l’abîmer.'
    )
  }

  // ---------- AUTRES LOGIQUES ----------
  onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.camera.onResize()
  }

  _checkCollectiblePickup() {
    if (!this.gameStarted || this.gameOver) return

    const playerPos = this.scene.getPlayerPosition()
    const collectibles = this.scene.getCollectibles()
    const pickupRadius = 1.2

    for (const c of collectibles) {
      if (c.collected) continue
      const p = c.mesh.position
      const d = Math.hypot(p.x - playerPos.x, p.z - playerPos.z)
      if (d < pickupRadius) {
        this.scene.collectObject(c)
        this.collectedCount += 1
        this.ui.setCollected(this.collectedCount, this.totalCollectibles)
      }
    }
  }

  fireProjectile() {
    if (!this.gameStarted || this.gameOver || this.reachedCabin || this.reachedCar) return

    const now = performance.now()
    if (now - this.lastShotTime < this.shotCooldown) return
    this.lastShotTime = now

    const origin = this.scene.getPlayerPosition().clone()
    origin.y += 1.5

    const dir = new THREE.Vector3()
    this.camera.camera.getWorldDirection(dir)
    dir.y = 0
    if (dir.lengthSq() === 0) dir.set(0, 0, -1)
    dir.normalize()

    this.scene.spawnProjectile(origin, dir)
  }

  _applyPlayerDamage(amount) {
    this.health -= amount
    if (this.health < 0) this.health = 0
    this.ui.setPlayerHealth(this.health, this.maxHealth)

    if (this.health <= 0) {
      this.gameOver = true
      this.gameStarted = false
      this.playerVelocity.set(0, 0, 0)
      this.carSpeed = 0

      this.ui.setStatus(
        `❌ Tu es mort ! Objets: ${this.collectedCount}/${this.totalCollectibles}, Cibles détruites: ${this.targetsKilled}`
      )

      this.overlay.show(
        'GAME OVER',
        'Tu es mort. Fallait être plus réactif !!!',
        'Recommencer',
        () => {
          this.overlay.hide()
          this.restartGame()
        }
      )
    } else {
      this.ui.setStatus(
        `⚠️ Tu as été touché ! Vie: ${this.health}/${this.maxHealth}`
      )
    }
  }

  _applyCarDamage(amount) {
    if (!this.currentCar || this.currentCar.isDestroyed) return

    this.currentCar.damage(amount)
    this.ui.setCarHealth(this.currentCar.health, this.currentCar.maxHealth)

    if (this.currentCar.isDestroyed) {
      this.inCar = false
      this.currentCar = null
      this.carSpeed = 0
      this.scene.setPlayerVisible(true)
      this.ui.setStatus(
        '💥 Ta voiture est détruite ! Sors et cours !'
      )
    } else {
      this.ui.setStatus(
        `⚠️ Ta voiture a pris des dégâts ! Vie voiture: ${this.currentCar.health}/${this.currentCar.maxHealth}`
      )
    }
  }

  _checkCarCrushEnemies() {
    if (!this.inCar || !this.currentCar) return

    const carPos = this.currentCar.position
    const carRadius = this.scene.getCarRadius()
    const targets = this.scene.getTargets()

    let killedNow = 0
    for (const t of targets) {
      if (!t.alive) continue
      const tx = t.mesh.position.x
      const tz = t.mesh.position.z
      const dx = carPos.x - tx
      const dz = carPos.z - tz
      const dist = Math.hypot(dx, dz)
      const hitRadius = carRadius + (t.radius || 0.7) * 0.7
      if (dist < hitRadius) {
        this.scene.killTarget(t)
        killedNow++
      }
    }

    if (killedNow > 0) {
      this.targetsKilled += killedNow
      this.ui.setTargetsKilled(this.targetsKilled)
      this.ui.setStatus(
        `🚗 Tu as écrasé ${killedNow} ennemi(s) ! Total: ${this.targetsKilled}`
      )
    }
  }

  // ---------- RENDER ----------
  render() {
    const delta = this.clock.getDelta()
    const now = performance.now()

    const decorFromUI = this.ui.getDecor()
    if (decorFromUI !== this.currentDecor) {
      this.currentDecor = decorFromUI
      this.scene.setDecor(decorFromUI)
    }

    if (
      this.gameStarted &&
      !this.gameOver &&
      !this.reachedCabin &&
      !this.reachedCar
    ) {
      this._updatePlayer(delta)
      this._checkCollectiblePickup()

      const killedByShots = this.scene.updateProjectiles(delta)
      if (killedByShots > 0) {
        this.targetsKilled += killedByShots
        this.ui.setTargetsKilled(this.targetsKilled)
      }

      const playerHit = this.scene.updateTargets(delta)
      if (playerHit && now - this.lastDamageTime > this.damageCooldown) {
        this.lastDamageTime = now
        if (this.inCar && this.currentCar && !this.currentCar.isDestroyed) {
          this._applyCarDamage(1)
        } else {
          this._applyPlayerDamage(1)
        }
      }

      this._checkCarCrushEnemies()
    }

    const followPos =
      this.inCar && this.currentCar && !this.currentCar.isDestroyed
        ? this.currentCar.position
        : this.scene.getPlayerPosition()

    this.camera.follow(followPos)

    const dCabin = this.scene.getDistanceToCabin()
    const dCar = this.scene.getDistanceToCar()
    this.ui.setDistance(dCabin)

    const allCollected = this.collectedCount >= this.totalCollectibles

    if (!this.gameOver) {
      if (!this.gameStarted) {
        this.ui.setStatus(
          'Clique sur "Start". ZQSD/flèches pour bouger, clic/espace pour tirer, E pour monter dans une voiture.'
        )
      } else if (!this.reachedCabin && !this.reachedCar) {
        if (!allCollected) {
          this.ui.setStatus(
            `Ramasse tous les objets (${this.collectedCount}/${this.totalCollectibles}). Cibles détruites: ${this.targetsKilled}. Vie: ${this.health}/${this.maxHealth}`
          )
        } else {
          if (dCabin > 3 && dCar > 3) {
            this.ui.setStatus(
              `Tous les objets sont ramassés. Va à la cabane OU à une voiture pour t'échapper ! Vie: ${this.health}/${this.maxHealth}`
            )
          } else if (dCar <= 3) {
            this.reachedCar = true
            this.gameStarted = false
            this.ui.setStatus(
              `🚗 Bravo ! Tu t'es échappé en voiture avec ${this.health}/${this.maxHealth} PV, après avoir détruit ${this.targetsKilled} ennemis.`
            )
          } else if (dCabin <= 3) {
            this.reachedCabin = true
            this.gameStarted = false
            this.ui.setStatus(
              `✅ Bravo ! Tu as atteint la cabane avec ${this.health}/${this.maxHealth} PV, après avoir détruit ${this.targetsKilled} ennemis.`
            )
          }
        }
      }
    }

    this.renderer.render(this.scene.scene, this.camera.camera)
  }
}
