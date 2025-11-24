// src/scene/projectiles.js
import * as THREE from 'three'

export class Projectiles {
  constructor(scene) {
    this.scene = scene
    this.list = []
  }

  spawn(origin, direction) {
    const radius = 0.2
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffee55,
        emissive: 0x332200,
        roughness: 0.3,
        metalness: 0.2,
      })
    )
    mesh.castShadow = true
    mesh.position.copy(origin)

    const speed = 25
    const vel = direction.clone().multiplyScalar(speed)

    this.scene.add(mesh)
    this.list.push({
      mesh,
      vel,
      radius,
      createdAt: performance.now(),
    })
  }

  update(delta, cibles) {
    const now = performance.now()
    const maxLifetime = 2500
    let kills = 0

    const toRemove = new Set()

    for (const p of this.list) {
      p.mesh.position.addScaledVector(p.vel, delta)

      const lifetime = now - p.createdAt
      const { x, z } = p.mesh.position

      if (
        lifetime > maxLifetime ||
        x < -60 ||
        x > 60 ||
        z < -60 ||
        z > 60
      ) {
        toRemove.add(p)
        continue
      }

      for (const t of cibles.targets) {
        if (!t.alive) continue
        const px = p.mesh.position.x
        const pz = p.mesh.position.z
        const tx = t.mesh.position.x
        const tz = t.mesh.position.z

        const dx = px - tx
        const dz = pz - tz
        const dist = Math.hypot(dx, dz)
        const hitRadius = p.radius + (t.radius || 0.7)

        if (dist < hitRadius) {
          cibles.kill(t)
          kills++
          toRemove.add(p)
          break
        }
      }
    }

    this.list = this.list.filter((p) => {
      if (toRemove.has(p)) {
        this.scene.remove(p.mesh)
        return false
      }
      return true
    })

    return kills
  }

  reset() {
    for (const p of this.list) {
      this.scene.remove(p.mesh)
    }
    this.list = []
  }
}
