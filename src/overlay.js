// src/Overlay.js

export class Overlay {
  constructor() {
    const overlay = document.createElement('div')
    overlay.style.position = 'fixed'
    overlay.style.inset = '0'
    overlay.style.display = 'flex'
    overlay.style.flexDirection = 'column'
    overlay.style.alignItems = 'center'
    overlay.style.justifyContent = 'center'
    overlay.style.background = 'rgba(0,0,0,0.6)'
    overlay.style.color = '#ffffff'
    overlay.style.zIndex = '1000'
    overlay.style.fontFamily = 'system-ui, sans-serif'
    overlay.style.textAlign = 'center'
    overlay.style.gap = '12px'

    const title = document.createElement('div')
    title.style.fontSize = '32px'
    title.style.fontWeight = 'bold'

    const subtitle = document.createElement('div')
    subtitle.style.fontSize = '18px'
    subtitle.style.maxWidth = '480px'

    const button = document.createElement('button')
    button.style.padding = '10px 24px'
    button.style.fontSize = '18px'
    button.style.borderRadius = '999px'
    button.style.border = 'none'
    button.style.cursor = 'pointer'
    button.style.background = '#4ade80'
    button.style.color = '#111827'
    button.style.fontWeight = '600'
    button.onmouseenter = () => (button.style.background = '#22c55e')
    button.onmouseleave = () => (button.style.background = '#4ade80')

    overlay.appendChild(title)
    overlay.appendChild(subtitle)
    overlay.appendChild(button)

    document.body.appendChild(overlay)

    overlay.style.display = 'none'

    this.root = overlay
    this.titleEl = title
    this.subtitleEl = subtitle
    this.buttonEl = button
  }

  show(title, subtitle, buttonText, onClick) {
    this.titleEl.textContent = title
    this.subtitleEl.textContent = subtitle
    this.buttonEl.textContent = buttonText
    this.buttonEl.onclick = () => {
      if (onClick) onClick()
    }
    this.root.style.display = 'flex'
  }

  hide() {
    this.root.style.display = 'none'
    this.buttonEl.onclick = null
  }
}
