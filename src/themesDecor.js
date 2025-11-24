// src/themesDecor.js

export const DECORS = {
  Forêt: {
    groundColor: '#6b8e23',
    fogColor: '#88aa88',
    fogNear: 10,
    fogFar: 80,
    lightColor: 0xffffff,
    lightIntensity: 1.2,
    skyColor: '#87CEEB',
    ambient: 0x889977,
  },
  Neige: {
    groundColor: '#ffffff',
    fogColor: '#e0f0ff',
    fogNear: 5,
    fogFar: 60,
    lightColor: 0xdfefff,
    lightIntensity: 1.5,
    skyColor: '#e8f8ff',
    ambient: 0xbbcccc,
  },
  Désert: {
    groundColor: '#d2b48c',
    fogColor: '#f8e6c2',
    fogNear: 10,
    fogFar: 100,
    lightColor: 0xffe4b5,
    lightIntensity: 1.8,
    skyColor: '#ffdd99',
    ambient: 0xeeddaa,
  },
  Nuit: {
    groundColor: '#1a1a1a',
    fogColor: '#000000',
    fogNear: 5,
    fogFar: 40,
    lightColor: 0x8899ff,
    lightIntensity: 0.6,
    skyColor: '#0a0a1a',
    ambient: 0x333366,
  },
}

export const DECOR_NAMES = Object.keys(DECORS)
export const DEFAULT_DECOR = 'Forêt'
