// src/scene/joueur.js
import * as THREE from 'three'

export class Joueur {
  constructor(scene) {
    this.scene = scene

    // groupe racine du personnage
    this.mesh = new THREE.Group()

    // ---------- Corps ----------
    const corpsGeo = new THREE.BoxGeometry(0.8, 1.2, 0.4)
    const corpsMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8, // bleu
      roughness: 0.6,
    })
    const corps = new THREE.Mesh(corpsGeo, corpsMat)
    corps.castShadow = true
    corps.position.set(0, 1.2, 0) // milieu du torse à 1.2m

    // ---------- Tête ----------
    const teteGeo = new THREE.SphereGeometry(0.35, 16, 16)
    const teteMat = new THREE.MeshStandardMaterial({
      color: 0xffe0bd,
      roughness: 0.8,
    })
    const tete = new THREE.Mesh(teteGeo, teteMat)
    tete.castShadow = true
    tete.position.set(0, 2.1, 0)

    // ---------- Jambes ----------
    const jambeGeo = new THREE.BoxGeometry(0.25, 0.9, 0.25)
    const jambeMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.9,
    })

    const jambeG = new THREE.Mesh(jambeGeo, jambeMat)
    jambeG.castShadow = true
    jambeG.position.set(-0.2, 0.45, 0)

    const jambeD = new THREE.Mesh(jambeGeo, jambeMat)
    jambeD.castShadow = true
    jambeD.position.set(0.2, 0.45, 0)

    // ---------- Bras ----------
    const brasGeo = new THREE.BoxGeometry(0.2, 0.9, 0.2)
    const brasMat = new THREE.MeshStandardMaterial({
      color: 0xffe0bd,
      roughness: 0.8,
    })

    const brasG = new THREE.Mesh(brasGeo, brasMat)
    brasG.castShadow = true
    brasG.position.set(-0.6, 1.35, 0)

    const brasD = new THREE.Mesh(brasGeo, brasMat)
    brasD.castShadow = true
    brasD.position.set(0.6, 1.35, 0)

    // assemblage
    this.mesh.add(corps, tete, jambeG, jambeD, brasG, brasD)

    // position globale (centre du bonhomme)
    this.mesh.position.set(0, 0, 0)

    this.scene.add(this.mesh)

    // rayon pour les collisions
    this.radius = 0.7
  }

  // permet à Scene de faire this.joueur.position
  get position() {
    return this.mesh.position
  }

  reset() {
    this.mesh.position.set(0, 0, 0)
  }
}
