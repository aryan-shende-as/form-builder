import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@maha-form-builder/shared/index.css'

class MahaFormManager extends HTMLElement {
  _root = null

  connectedCallback() {
    if (!this.querySelector('.app-container')) {
      const container = document.createElement('div')
      container.className = 'app-container'
      this.appendChild(container)
      this._root = createRoot(container)
    }
    this._root.render(<App />)
  }

  disconnectedCallback() {
    this._root?.unmount()
    this._root = null
  }
}

if (!customElements.get('maha-form-manager')) {
  customElements.define('maha-form-manager', MahaFormManager)
}
