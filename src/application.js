// src/application.js
import * as THREE from 'three'
import { Scene } from './scene/scene.js'
import { Camera } from './camera.js'
import { UI } from './UI.js'
import { Overlay } from './Overlay.js'

export class Application {
  constructor() {
    // ---------- RENDERER ----------
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    document.body.appendChild(this.renderer.domElement)

    // ---------- SCÈNE & CAMÉRA ----------
    this.scene = new Scene()
    this.camera = new Camera()

    // ---------- OVERLAY (Start / Game Over) ----------
    this.overlay = new Overlay()

    // ---------- UI ----------
    this.ui = new UI(() => this.restartGame())

    // ---------- ÉTAT DU JEU ----------
    this.gameStarted = false
    this.gameOver = false
    this.reachedCabin = false

    // VIE DU JOUEUR
    this.maxHealth = 3
    this.health = this.maxHealth
    this.ui.setHealth(this.health, this.maxHealth)

    // cooldown de dégâts (invulnérabilité après un hit)
    this.damageCooldown = 1000 // ms
    this.lastDamageTime = 0

    // collectibles
    this.collectedCount = 0
    this.totalCollectibles = this.scene.getCollectibles().length
    this.ui.setCollected(this.collectedCount, this.totalCollectibles)

    // cibles
    this.targetsKilled = 0
    this.ui.setTargetsKilled(this.targetsKilled)

    this.ui.setStatus(
      'Clique sur "Start" pour commencer. ZQSD/Flèches pour bouger, clic ou espace pour tirer.'
    )

    // ---------- INPUT ----------
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
    }
    this._initKeyboard()
    this._initMouse()

    // mouvement plus doux
    this.playerVelocity = new THREE.Vector3()

    // cooldown de tir (ms)
    this.lastShotTime = 0
    this.shotCooldown = 250

    // horloge
    this.clock = new THREE.Clock()

    // resize
    window.addEventListener('resize', () => this.onResize())

    // écran de démarrage
    this.overlay.show(
      'Forest Hunt',
      'Ramasse tous les objets, tire sur les ennemis, évite-les, puis trouve la cabane.',
      'Start',
      () => this.startGameFromOverlay()
    )

    // boucle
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
      }

      if (e.code === 'Space') {
        this.fireProjectile()
      }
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

    this.health = this.maxHealth
    this.ui.setHealth(this.health, this.maxHealth)
    this.lastDamageTime = 0

    this.collectedCount = 0
    this.totalCollectibles = this.scene.getCollectibles().length
    this.ui.setCollected(this.collectedCount, this.totalCollectibles)

    this.targetsKilled = 0
    this.ui.setTargetsKilled(this.targetsKilled)

    this.playerVelocity.set(0, 0, 0)

    this.ui.setStatus(
      'Ramasse tous les objets, tire sur les ennemis, évite-les, puis va à la cabane.'
    )
  }

  // ---------- RENDER & UPDATE ----------

  onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.camera.onResize()
  }

  _updatePlayer(delta) {
    if (!this.gameStarted || this.gameOver) return

    const speed = this.ui.getSpeed()
    const acc = speed * 4
    const friction = 6

    const dir = new THREE.Vector2(0, 0)
    if (this.keys.forward) dir.y -= 1
    if (this.keys.backward) dir.y += 1
    if (this.keys.left) dir.x -= 1
    if (this.keys.right) dir.x += 1

    if (dir.length() > 0) dir.normalize()

    // accélération
    this.playerVelocity.x += dir.x * acc * delta
    this.playerVelocity.z += dir.y * acc * delta

    // friction
    this.playerVelocity.x -= this.playerVelocity.x * friction * delta
    this.playerVelocity.z -= this.playerVelocity.z * friction * delta

    const pos = this.scene.getPlayerPosition().clone()
    pos.x += this.playerVelocity.x * delta
    pos.z += this.playerVelocity.z * delta

    const limit = 55
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit)
    pos.z = THREE.MathUtils.clamp(pos.z, -limit, limit)

    // collisions arbres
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
    if (!this.gameStarted || this.gameOver || this.reachedCabin) return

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

  _applyDamage(amount) {
    this.health -= amount
    if (this.health < 0) this.health = 0
    this.ui.setHealth(this.health, this.maxHealth)

    if (this.health <= 0) {
      // mort
      this.gameOver = true
      this.gameStarted = false
      this.playerVelocity.set(0, 0, 0)

      this.ui.setStatus(
        `❌ Tu es mort ! Objets: ${this.collectedCount}/${this.totalCollectibles}, Cibles détruites: ${this.targetsKilled}`
      )

      this.overlay.show(
        'GAME OVER',
        'Tu as été touché trop de fois. Clique pour recommencer.',
        'Recommencer',
        () => {
          this.overlay.hide()
          this.restartGame()
        }
      )
    } else {
      // touché mais encore en vie
      this.ui.setStatus(
        `⚠️ Tu as été touché ! Vie: ${this.health}/${this.maxHealth}`
      )
    }
  }

  render() {
    const delta = this.clock.getDelta()
    const now = performance.now()

    if (this.gameStarted && !this.gameOver && !this.reachedCabin) {
      this._updatePlayer(delta)
      this._checkCollectiblePickup()

      // projectiles -> cibles
      const killedNow = this.scene.updateProjectiles(delta)
      if (killedNow > 0) {
        this.targetsKilled += killedNow
        this.ui.setTargetsKilled(this.targetsKilled)
      }

      // cibles -> joueur
      const playerHit = this.scene.updateTargets(delta)

      // ✅ on applique des dégâts seulement s’il n’est PAS en cooldown
      if (playerHit && now - this.lastDamageTime > this.damageCooldown) {
        this.lastDamageTime = now
        this._applyDamage(1)
      }
    }

    // caméra suit joueur
    const playerPos = this.scene.getPlayerPosition()
    this.camera.follow(playerPos)

    // distance cabane
    const dCabin = this.scene.getDistanceToCabin()
    this.ui.setDistance(dCabin)

    const allCollected = this.collectedCount >= this.totalCollectibles

    if (!this.gameOver) {
      if (!this.gameStarted) {
        this.ui.setStatus(
          'Clique sur "Start" pour commencer. ZQSD/Flèches pour bouger, clic ou espace pour tirer.'
        )
      } else if (!this.reachedCabin) {
        if (!allCollected) {
          this.ui.setStatus(
            `Ramasse tous les objets (${this.collectedCount}/${this.totalCollectibles}). Cibles détruites: ${this.targetsKilled}. Vie: ${this.health}/${this.maxHealth}`
          )
        } else if (dCabin > 3) {
          this.ui.setStatus(
            `Tous les objets sont ramassés. Va à la cabane ! (Cibles détruites: ${this.targetsKilled}, Vie: ${this.health}/${this.maxHealth})`
          )
        } else if (dCabin <= 3 && allCollected) {
          this.reachedCabin = true
          this.gameStarted = false
          this.ui.setStatus(
            `✅ Bravo ! Tu as tout ramassé, détruit ${this.targetsKilled} ennemis et atteint la cabane avec ${this.health}/${this.maxHealth} PV`
          )
        }
      }
    }

    this.renderer.render(this.scene.scene, this.camera.camera)
  }
}
