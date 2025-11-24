// src/UI.js
import GUI from 'lil-gui'
import { DECOR_NAMES, DEFAULT_DECOR } from './themesDecor.js'

export class UI {
  constructor(onRestart) {
    this.params = {
      vitesse: 8,
      decor: DEFAULT_DECOR,

      objets: '0 / 0',
      cibles: '0',
      distanceCabane: 0,

      vieJoueur: '3 / 3',
      vieVoiture: '-',

      message: 'Chargement du jeu...',
      redemarrer: () => {
        if (onRestart) onRestart()
      },
    }

    const gui = new GUI()
    gui.title('Controls')

    const gameplay = gui.addFolder('Gameplay')
    gameplay.add(this.params, 'vitesse', 2, 20, 0.5).name('Vitesse')
    gameplay.add(this.params, 'decor', DECOR_NAMES).name('Décor')
    gameplay.add(this.params, 'redemarrer').name('Recommencer')

    const stats = gui.addFolder('Stats')
    stats.add(this.params, 'objets').name('Objets').listen()
    stats.add(this.params, 'cibles').name('Cibles détruites').listen()
    stats.add(this.params, 'distanceCabane').name('Dist. cabane').listen()
    stats.add(this.params, 'vieJoueur').name('Vie joueur').listen()
    stats.add(this.params, 'vieVoiture').name('Vie voiture').listen()

    const info = gui.addFolder('Info')
    info.add(this.params, 'message').name('Message').listen()

    this.gui = gui
  }

  getSpeed() {
    return this.params.vitesse
  }

  getDecor() {
    return this.params.decor
  }

  setCollected(current, total) {
    this.params.objets = `${current} / ${total}`
  }

  setTargetsKilled(count) {
    this.params.cibles = String(count)
  }

  setDistance(d) {
    this.params.distanceCabane = d.toFixed(1)
  }

  setPlayerHealth(current, max) {
    this.params.vieJoueur = `${current} / ${max}`
  }

  setCarHealth(current, max) {
    this.params.vieVoiture = `${current} / ${max}`
  }

  setStatus(text) {
    this.params.message = text
  }
}
