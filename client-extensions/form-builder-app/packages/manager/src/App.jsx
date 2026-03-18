import React, { useState, useEffect } from 'react'
import { FORM_TEMPLATES, CATEGORY_COLORS, uid } from '@maha-form-builder/shared/data.js'
import Builder from '@maha-form-builder/shared/Builder.jsx'
import Viewer from '@maha-form-builder/shared/Viewer.jsx'
import { listForms, createForm, updateForm, isAdminUser, seedForms } from '@maha-form-builder/shared/api.js'

// ── Loading screen ───────────────────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-gray-500">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-sm font-medium">Loading AapleSarkar Forms…</p>
    </div>
  )
}

// ── Error screen ─────────────────────────────────────────────────────────────

function ErrorScreen({ error, onRetry }) {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="text-5xl">⚠️</div>
      <h2 className="text-lg font-semibold text-gray-800">Unable to load forms</h2>
      <p className="text-sm text-gray-500 max-w-sm">{error}</p>
      <p className="text-xs text-gray-400">
        Check that the <strong>FormDefinition</strong> Liferay Object is published
        and that your account has API access.
      </p>
      <button
        onClick={onRetry}
        className="mt-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition"
      >
        Retry
      </button>
    </div>
  )
}

// ── FormCard ─────────────────────────────────────────────────────────────────

function FormCard({ form, isAdmin, onEdit, onView }) {
  const color = CATEGORY_COLORS[form.category] || 'bg-gray-100 text-gray-700'
  const [catBg, catText] = color.split(' ')

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${catBg} ${catText}`}>
            {form.category || 'General'}
          </span>
          {form.steps?.length > 0 && (
            <span className="text-xs text-gray-400">{form.steps.length} steps</span>
          )}
        </div>
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1">{form.name}</h3>
        {form.nameMr && (
          <p className="text-xs text-gray-500 mb-2">{form.nameMr}</p>
        )}
        {form.description && (
          <p className="text-xs text-gray-400 line-clamp-2">{form.description}</p>
        )}
      </div>

      <div className={`px-5 py-3 border-t border-gray-50 flex gap-2 ${isAdmin ? 'justify-between' : 'justify-end'}`}>
        {isAdmin && (
          <button
            onClick={() => onEdit(form)}
            className="flex items-center gap-1.5 text-xs font-medium text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition"
          >
            ✏️ Edit Form
          </button>
        )}
        <button
          onClick={() => onView(form)}
          className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition"
        >
          {isAdmin ? '👁 Preview' : '📝 Apply Now'}
        </button>
      </div>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

function Dashboard({ isAdmin, forms, onEdit, onView, onCreate }) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')

  const categories = ['All', ...Array.from(new Set(forms.map(f => f.category).filter(Boolean)))]

  const filtered = forms.filter(f => {
    const matchCat = filterCat === 'All' || f.category === filterCat
    const q = search.toLowerCase()
    const matchSearch = !q || f.name?.toLowerCase().includes(q) || f.nameMr?.includes(q)
    return matchCat && matchSearch
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-blue-800 shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 rounded-lg p-2">
              <span className="text-white text-xl">📋</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-tight">AapleSarkar Forms</h1>
              <p className="text-blue-200 text-xs">Maharashtra Revenue Department</p>
            </div>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isAdmin ? 'bg-amber-400 text-amber-900' : 'bg-green-400 text-green-900'
            }`}>
            {isAdmin ? '🔐 Admin' : '👤 Citizen'}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {isAdmin ? 'Form Management' : 'Available Services'}
            </h2>
            <p className="text-gray-500 text-sm mt-0.5">
              {isAdmin
                ? `${forms.length} forms · Click Edit to modify or Create New`
                : 'Select a service to start your application'}
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={onCreate}
              className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow transition"
            >
              <span className="text-base">＋</span> Create New Form
            </button>
          )}
        </div>

        {/* Search + category filter */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 mb-6 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search forms…"
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition ${filterCat === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Form cards */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">🔎</div>
            <p className="text-lg font-medium">No forms found</p>
            <p className="text-sm">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(form => (
              <FormCard
                key={form.id}
                form={form}
                isAdmin={isAdmin}
                onEdit={onEdit}
                onView={onView}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

// ── CreateFormModal ───────────────────────────────────────────────────────────

function CreateFormModal({ onConfirm, onCancel, saving }) {
  const [name, setName] = useState('')
  const [nameMr, setNameMr] = useState('')
  const [category, setCategory] = useState('Caste Certificate')

  const CATS = [
    'Caste Certificate', 'Residence Certificate', 'Income Certificate',
    'Solvency Certificate', 'Agriculture Certificate', 'NCL Certificate', 'Other',
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || saving) return
    onConfirm({
      id: uid(),
      name: name.trim(),
      nameMr: nameMr.trim(),
      category,
      steps: [{ id: uid(), title: 'Step 1', titleMr: 'चरण १', fields: [] }],
    })
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Create New Form</h2>
          <p className="text-gray-500 text-sm mt-0.5">Start with a blank canvas</p>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Form Name (English) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Income Certificate"
              autoFocus
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Form Name (Marathi)</label>
            <input
              type="text"
              value={nameMr}
              onChange={e => setNameMr(e.target.value)}
              placeholder="उदा. उत्पन्न प्रमाणपत्र"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl text-sm hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || saving}
              className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {saving ? 'Creating…' : 'Create Form'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── App (root) ────────────────────────────────────────────────────────────────

export default function App() {
  const [ready, setReady] = useState(false)
  const [initError, setInitError] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [forms, setForms] = useState([])
  const [page, setPage] = useState('dashboard')  // dashboard | builder | viewer
  const [activeForm, setActiveForm] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [savingNew, setSavingNew] = useState(false)

  // ── Bootstrap: fetch role + forms from Liferay ──────────────────────────
  const bootstrap = async () => {
    setReady(false)
    setInitError(null)
    try {
      const [adminStatus, fetched] = await Promise.all([
        isAdminUser(),
        listForms(),
      ])
      setIsAdmin(adminStatus)

      if (fetched.length === 0) {
        // First run — seed the 14 built-in form templates into Liferay Objects
        const seeded = await seedForms(FORM_TEMPLATES)
        setForms(seeded)
      } else {
        setForms(fetched)
      }
    } catch (err) {
      setInitError(err.message)
    } finally {
      setReady(true)
    }
  }

  useEffect(() => { bootstrap() }, [])

  // ── Save / update a form via Liferay Objects API ─────────────────────────
  const handleSaveForm = async (updatedForm) => {
    try {
      let saved
      if (updatedForm._liferayId) {
        saved = await updateForm(updatedForm._liferayId, updatedForm)
      } else {
        saved = await createForm(updatedForm)
      }
      setForms(prev => {
        const idx = prev.findIndex(f => f.id === saved.id)
        return idx >= 0
          ? prev.map(f => f.id === saved.id ? saved : f)
          : [...prev, saved]
      })
      setActiveForm(saved)   // keep _liferayId in sync for future saves
    } catch (err) {
      alert('Failed to save form: ' + err.message)
    }
  }

  // ── Create new form: save to Liferay, then open in Builder ──────────────
  const handleCreateConfirm = async (newForm) => {
    setSavingNew(true)
    try {
      const saved = await createForm(newForm)
      setForms(prev => [...prev, saved])
      setShowCreate(false)
      setActiveForm(saved)
      setPage('builder')
    } catch (err) {
      alert('Failed to create form: ' + err.message)
    } finally {
      setSavingNew(false)
    }
  }

  // ── Navigation ───────────────────────────────────────────────────────────
  const handleEdit = (form) => { setActiveForm(form); setPage('builder') }
  const handleView = (form) => { setActiveForm(form); setPage('viewer') }
  const handleBack = () => { setActiveForm(null); setPage('dashboard') }

  // ── Render ───────────────────────────────────────────────────────────────
  if (!ready) return <LoadingScreen />

  if (initError) return <ErrorScreen error={initError} onRetry={bootstrap} />

  if (page === 'builder' && activeForm) {
    return (
      <Builder
        form={activeForm}
        onSave={handleSaveForm}
        onBack={handleBack}
      />
    )
  }

  if (page === 'viewer' && activeForm) {
    return <Viewer form={activeForm} onBack={handleBack} />
  }

  return (
    <>
      <Dashboard
        isAdmin={isAdmin}
        forms={forms}
        onEdit={handleEdit}
        onView={handleView}
        onCreate={() => setShowCreate(true)}
      />
      {showCreate && (
        <CreateFormModal
          saving={savingNew}
          onConfirm={handleCreateConfirm}
          onCancel={() => setShowCreate(false)}
        />
      )}
    </>
  )
}
