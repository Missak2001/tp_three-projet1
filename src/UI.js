// src/UI.js
import GUI from 'lil-gui'

export class UI {
  constructor(onRestart) {
    this.params = {
      vitesse: 8,
      objets: '0 / 0',
      cibles: '0',
      distanceCabane: 0,
      vie: '3 / 3',
      message: 'Chargement du jeu...',
      redemarrer: () => {
        if (onRestart) onRestart()
      },
    }

    const gui = new GUI()
    gui.title('Controls')

    const dossierGameplay = gui.addFolder('Gameplay')
    dossierGameplay.add(this.params, 'vitesse', 2, 20, 0.5).name('Vitesse')
    dossierGameplay
      .add(this.params, 'redemarrer')
      .name('Recommencer la partie')

    const dossierStats = gui.addFolder('Stats')
    dossierStats
      .add(this.params, 'objets')
      .name('Objets ramassés')
      .listen()
    dossierStats
      .add(this.params, 'cibles')
      .name('Cibles détruites')
      .listen()
    dossierStats
      .add(this.params, 'distanceCabane')
      .name('Dist. cabane')
      .listen()
    dossierStats.add(this.params, 'vie').name('Vie').listen()

    const dossierInfo = gui.addFolder('Info')
    dossierInfo.add(this.params, 'message').name('Message').listen()

    this.gui = gui
  }

  getSpeed() {
    return this.params.vitesse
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

  setHealth(current, max) {
    this.params.vie = `${current} / ${max}`
  }

  setStatus(text) {
    this.params.message = text
  }
}
