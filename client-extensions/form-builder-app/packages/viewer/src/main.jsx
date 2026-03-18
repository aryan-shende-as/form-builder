import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import Viewer from '@maha-form-builder/shared/Viewer'
import { getFormById } from '@maha-form-builder/shared/api.js'
import '@maha-form-builder/shared/index.css'

class MahaFormViewer extends HTMLElement {
    _root = null

    static get observedAttributes() {
        return ['form-id']
    }

    connectedCallback() {
        if (!this.querySelector('.app-container')) {
            const container = document.createElement('div')
            container.className = 'app-container'
            this.appendChild(container)
            this._root = createRoot(container)
        }
        const formId = this.getAttribute('form-id')
        this._root.render(<ViewerWrapper formId={formId} />)
    }

    attributeChangedCallback(name, oldVal, newVal) {
        if (name === 'form-id' && oldVal !== newVal && this._root) {
            this._root.render(<ViewerWrapper formId={newVal} />)
        }
    }

    disconnectedCallback() {
        this._root?.unmount()
    }
}

function ViewerWrapper({ formId }) {
    const [form, setForm] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!formId) {
            setLoading(false)
            return
        }
        setLoading(true)
        getFormById(formId)
            .then(res => {
                if (!res) throw new Error('Form not found')
                setForm(res)
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
    }, [formId])

    if (loading) return <div className="p-8 text-center text-gray-500">Loading form...</div>

    if (error) return (
        <div className="p-8 text-center text-red-500 bg-red-50 rounded-xl border border-red-200 m-4">
            <p className="font-bold">Error Loading Form</p>
            <p className="text-sm">{error}</p>
        </div>
    )

    if (!form) return <div className="p-8 text-center text-gray-400 italic">Please provide a valid Form ID.</div>

    return <Viewer form={form} onBack={() => window.history.back()} />
}

if (!customElements.get('maha-form-viewer')) {
    customElements.define('maha-form-viewer', MahaFormViewer)
}
