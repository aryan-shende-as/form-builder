// ─────────────────────────────────────────────────────────
// FORM BUILDER — drag-drop interface for admin
// ─────────────────────────────────────────────────────────
import { useState, useRef } from 'react'
import { FIELD_TYPE_DEFS, uid } from './data.js'

const CATEGORY_ORDER = ['Basic','Validated','Choice','Layout','Gov Fields','Advanced']

const TYPE_BADGE = {
  text:'bg-blue-100 text-blue-700', marathi_name:'bg-purple-100 text-purple-700',
  number:'bg-gray-100 text-gray-700', textarea:'bg-gray-100 text-gray-700',
  date:'bg-sky-100 text-sky-700', mobile:'bg-green-100 text-green-700',
  email:'bg-green-100 text-green-700', aadhar:'bg-orange-100 text-orange-700',
  pincode:'bg-orange-100 text-orange-700', select:'bg-teal-100 text-teal-700',
  radio:'bg-teal-100 text-teal-700', checkbox:'bg-teal-100 text-teal-700',
  section_header:'bg-gray-800 text-white', salutation:'bg-indigo-100 text-indigo-700',
  gender:'bg-indigo-100 text-indigo-700', occupation:'bg-indigo-100 text-indigo-700',
  religion:'bg-indigo-100 text-indigo-700', nationality:'bg-indigo-100 text-indigo-700',
  district:'bg-red-100 text-red-700', caste:'bg-red-100 text-red-700',
  category_auto:'bg-yellow-100 text-yellow-700', file_upload:'bg-pink-100 text-pink-700',
}
const typeDef = (type) => FIELD_TYPE_DEFS.find(d => d.type === type) || { icon:'?', label: type }

// ── Default field skeleton for new fields dropped from palette ──
function makeField(type, label) {
  const base = { id: uid(), type, label: label || typeDef(type).label, required: false,
    labelMr: '', hint: '', placeholder: '', options: [] }
  if (type === 'radio')  base.options = ['Yes','No']
  if (type === 'select') base.options = ['Option 1','Option 2']
  if (type === 'checkbox') base.label = base.label || 'I confirm this information is accurate'
  if (type === 'salutation') base.options = ['Mr.','Mrs.','Ms.','Dr.','Adv.','Prof.']
  if (type === 'gender')     base.options = ['Male','Female','Transgender']
  if (type === 'occupation') base.options = ['Agriculture','Service (Govt.)','Service (Private)','Business','Student','Other']
  if (type === 'religion')   base.options = ['Hindu','Buddhist','Muslim','Christian','Sikh','Jain','Parsi','Other']
  if (type === 'nationality') base.placeholder = 'Indian'
  return base
}

// ── Palette item ──────────────────────────────────────────
function PaletteItem({ def }) {
  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.setData('source','palette'); e.dataTransfer.setData('fieldType', def.type) }}
      className="flex items-center gap-2 px-2 py-1.5 bg-white rounded-lg border border-gray-200 cursor-grab text-xs hover:border-blue-400 hover:bg-blue-50 active:opacity-60 select-none"
    >
      <span className="text-sm w-5 text-center">{def.icon}</span>
      <span className="font-medium text-gray-700 truncate">{def.label}</span>
    </div>
  )
}

// ── Canvas field row ──────────────────────────────────────
function CanvasField({ field, idx, isSelected, onSelect, onDelete, onDragStart, onDrop, onDragOver }) {
  const def = typeDef(field.type)
  const isSec = field.type === 'section_header'
  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.setData('source','canvas'); e.dataTransfer.setData('fieldIndex', idx); onDragStart() }}
      onDrop={e => { e.preventDefault(); onDrop(idx) }}
      onDragOver={e => { e.preventDefault(); onDragOver(idx) }}
      onClick={() => onSelect(field.id)}
      className={`group flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-all select-none
        ${isSec ? 'bg-blue-900 border-blue-800 text-white' : ''}
        ${!isSec && isSelected ? 'border-blue-500 bg-blue-50 shadow-sm' : ''}
        ${!isSec && !isSelected ? 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50' : ''}`}
    >
      <span className="text-gray-400 cursor-grab text-sm select-none">⠿</span>
      <span className={`text-sm ${isSec ? '' : 'text-gray-400'}`}>{def.icon}</span>
      <div className="flex-1 min-w-0">
        <span className={`text-sm font-medium truncate block ${isSec ? 'text-white' : 'text-gray-700'}`}>
          {field.label}
          {field.required && !isSec && <span className="text-red-500 ml-1">*</span>}
        </span>
        {field.labelMr && !isSec && <span className="text-xs text-gray-400">{field.labelMr}</span>}
      </div>
      <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${TYPE_BADGE[field.type] || 'bg-gray-100 text-gray-500'}`}>
        {field.type}
      </span>
      <button onClick={e => { e.stopPropagation(); onDelete(field.id) }}
        className={`opacity-0 group-hover:opacity-100 text-xs px-1.5 py-0.5 rounded transition
          ${isSec ? 'text-blue-200 hover:text-white hover:bg-blue-700' : 'text-red-400 hover:text-red-600 hover:bg-red-50'}`}>
        ✕
      </button>
    </div>
  )
}

// ── Properties panel ──────────────────────────────────────
function PropertiesPanel({ field, onChange, onDelete }) {
  if (!field) return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm text-center p-6">
      <div className="text-4xl mb-3">👆</div>
      <p>Click any field in the canvas to edit its properties</p>
    </div>
  )

  const def  = typeDef(field.type)
  const isSec = field.type === 'section_header'
  const hasOptions = ['select','radio','checkbox'].includes(field.type) || ['salutation','gender','occupation','religion'].includes(field.type)
  const isGovFixed = ['salutation','gender','occupation','religion','nationality','district','caste','category_auto'].includes(field.type)

  const set = (k, v) => onChange({ ...field, [k]: v })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
          <span>{def.icon}</span> {def.label}
        </h3>
        <button onClick={() => onDelete(field.id)}
          className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded">🗑 Delete</button>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Label (English) {!isSec && <span className="text-red-500">*</span>}</label>
        <input value={field.label} onChange={e => set('label', e.target.value)}
          className="w-full border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Label (Marathi)</label>
        <input value={field.labelMr || ''} onChange={e => set('labelMr', e.target.value)}
          placeholder="मराठी लेबल (optional)"
          className="w-full border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      {!isSec && (
        <>
          <div className="flex items-center justify-between py-2 border-t border-gray-100">
            <label className="text-xs font-medium text-gray-600">Required field</label>
            <button onClick={() => set('required', !field.required)}
              className={`w-10 h-5 rounded-full transition-colors ${field.required ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform mx-0.5 ${field.required ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {!isGovFixed && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Placeholder</label>
              <input value={field.placeholder || ''} onChange={e => set('placeholder', e.target.value)}
                className="w-full border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Hint text</label>
            <input value={field.hint || ''} onChange={e => set('hint', e.target.value)}
              placeholder="Helper text shown under field"
              className="w-full border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>

          {(field.type === 'text' || field.type === 'textarea' || field.type === 'marathi_name') && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Max length</label>
              <input type="number" value={field.maxLength || ''} onChange={e => set('maxLength', e.target.value ? +e.target.value : '')}
                placeholder="e.g. 100"
                className="w-full border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          )}

          {hasOptions && !isGovFixed && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Options</label>
              <div className="space-y-1.5">
                {(field.options || []).map((opt, i) => (
                  <div key={i} className="flex gap-1">
                    <input value={opt} onChange={e => { const o=[...field.options]; o[i]=e.target.value; set('options',o) }}
                      className="flex-1 border rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    <button onClick={() => set('options', field.options.filter((_,j)=>j!==i))}
                      className="text-red-400 hover:text-red-600 px-1.5 text-xs">✕</button>
                  </div>
                ))}
                <button onClick={() => set('options', [...(field.options||[]), `Option ${(field.options||[]).length+1}`])}
                  className="text-xs text-blue-600 hover:underline mt-1">+ Add option</button>
              </div>
            </div>
          )}

          {field.type === 'marathi_name' && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-xs text-purple-700">
              <strong>CDAC Transliteration:</strong> This field will automatically convert text entered in the linked English name field into Marathi when the citizen fills the form.
            </div>
          )}
          {field.type === 'category_auto' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700">
              <strong>Auto-fill:</strong> This field auto-populates the caste category (SC / ST / OBC etc.) based on the Caste dropdown selection.
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Drop Zone ─────────────────────────────────────────────
function DropZone({ onDrop }) {
  const [over, setOver] = useState(false)
  return (
    <div
      onDragOver={e => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); onDrop(e) }}
      className={`border-2 border-dashed rounded-xl py-8 text-center text-sm transition-colors ${over ? 'border-blue-400 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-400'}`}
    >
      {over ? '✚ Drop here to add field' : '← Drag a field type from the left panel to add it here'}
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// MAIN BUILDER COMPONENT
// ─────────────────────────────────────────────────────────
export default function Builder({ form: initialForm, onSave, onBack }) {
  const [form, setForm]               = useState(() => JSON.parse(JSON.stringify(initialForm)))
  const [activeStep, setActiveStep]   = useState(0)
  const [selectedId, setSelectedId]   = useState(null)
  const [dragOverIdx, setDragOverIdx] = useState(null)
  const [saved, setSaved]             = useState(false)
  const [renamingStep, setRenamingStep] = useState(null)
  const [stepNameVal, setStepNameVal]   = useState('')

  const currentStep   = form.steps[activeStep] || form.steps[0]
  const fields        = currentStep?.fields || []
  const selectedField = fields.find(f => f.id === selectedId) || null

  // ── Helpers ──
  const setFields = (newFields) => {
    const steps = form.steps.map((s, i) => i === activeStep ? { ...s, fields: newFields } : s)
    setForm({ ...form, steps })
  }

  const addField = (type, atIndex) => {
    const nf = makeField(type)
    const arr = [...fields]
    arr.splice(atIndex !== undefined ? atIndex : arr.length, 0, nf)
    setFields(arr)
    setSelectedId(nf.id)
    setSaved(false)
  }

  const deleteField = (id) => {
    setFields(fields.filter(f => f.id !== id))
    if (selectedId === id) setSelectedId(null)
    setSaved(false)
  }

  const updateField = (updated) => {
    setFields(fields.map(f => f.id === updated.id ? updated : f))
    setSaved(false)
  }

  const moveField = (fromIdx, toIdx) => {
    if (fromIdx === toIdx) return
    const arr = [...fields]
    const [moved] = arr.splice(fromIdx, 1)
    arr.splice(toIdx, 0, moved)
    setFields(arr)
    setSaved(false)
  }

  // ── Drag handlers ──
  const handleCanvasDrop = (e, atIndex) => {
    e.preventDefault()
    const source = e.dataTransfer.getData('source')
    if (source === 'palette') {
      addField(e.dataTransfer.getData('fieldType'), atIndex)
    } else if (source === 'canvas') {
      const fromIdx = parseInt(e.dataTransfer.getData('fieldIndex'))
      moveField(fromIdx, atIndex !== undefined ? atIndex : fields.length)
    }
    setDragOverIdx(null)
  }

  // ── Steps ──
  const addStep = () => {
    const ns = { id: uid(), title: `Step ${form.steps.length + 1}`, titleMr: '', fields: [] }
    setForm({ ...form, steps: [...form.steps, ns] })
    setActiveStep(form.steps.length)
    setSaved(false)
  }

  const deleteStep = (idx) => {
    if (form.steps.length === 1) return
    const steps = form.steps.filter((_, i) => i !== idx)
    setForm({ ...form, steps })
    setActiveStep(Math.min(activeStep, steps.length - 1))
    setSaved(false)
  }

  const renameStep = (idx) => { setRenamingStep(idx); setStepNameVal(form.steps[idx].title) }

  const commitRename = () => {
    if (renamingStep === null) return
    const steps = form.steps.map((s, i) => i === renamingStep ? { ...s, title: stepNameVal } : s)
    setForm({ ...form, steps })
    setRenamingStep(null)
    setSaved(false)
  }

  const handleSave = () => { onSave(form); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  // ── Palette categories ──
  const paletteByCategory = CATEGORY_ORDER.map(cat => ({
    cat, items: FIELD_TYPE_DEFS.filter(d => d.cat === cat)
  })).filter(g => g.items.length > 0)

  return (
    <div className="flex flex-col h-screen bg-slate-100 overflow-hidden">

      {/* ── Top Bar ── */}
      <div className="bg-blue-900 text-white px-4 py-3 flex items-center gap-4 shadow-lg flex-shrink-0">
        <button onClick={onBack} className="text-blue-200 hover:text-white text-sm flex items-center gap-1">
          ← Back
        </button>
        <div className="w-px h-5 bg-blue-700" />
        <div className="flex-1">
          <input
            value={form.name}
            onChange={e => { setForm({ ...form, name: e.target.value }); setSaved(false) }}
            className="bg-transparent text-white font-semibold text-sm border-b border-blue-600 focus:outline-none focus:border-blue-300 w-full max-w-sm"
          />
          <input
            value={form.nameMr || ''}
            onChange={e => { setForm({ ...form, nameMr: e.target.value }); setSaved(false) }}
            placeholder="मराठी नाव (optional)"
            className="bg-transparent text-blue-200 text-xs border-none focus:outline-none w-full max-w-sm block mt-0.5"
          />
        </div>
        <span className="text-xs bg-blue-700 px-2 py-1 rounded text-blue-200">{form.category}</span>
        <button onClick={handleSave}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${saved ? 'bg-green-500 text-white' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>
          {saved ? '✓ Saved' : '💾 Save Form'}
        </button>
      </div>

      {/* ── Step Tabs ── */}
      <div className="bg-white border-b px-4 py-2 flex items-center gap-2 overflow-x-auto flex-shrink-0">
        {form.steps.map((step, idx) => (
          <div key={step.id} className="flex items-center gap-0.5 flex-shrink-0">
            {renamingStep === idx ? (
              <input autoFocus value={stepNameVal} onChange={e => setStepNameVal(e.target.value)}
                onBlur={commitRename} onKeyDown={e => { if(e.key==='Enter') commitRename() }}
                className="border rounded px-2 py-1 text-xs w-28 focus:outline-none focus:ring-1 focus:ring-blue-400" />
            ) : (
              <button onClick={() => setActiveStep(idx)}
                onDoubleClick={() => renameStep(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${activeStep === idx ? 'bg-blue-800 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                {idx + 1}. {step.title}
                {activeStep === idx && <span className="ml-1 text-blue-300 text-xs">{fields.length} fields</span>}
              </button>
            )}
            {form.steps.length > 1 && (
              <button onClick={() => deleteStep(idx)} title="Remove step"
                className="text-gray-300 hover:text-red-400 text-xs px-0.5 transition">✕</button>
            )}
          </div>
        ))}
        <button onClick={addStep}
          className="flex-shrink-0 px-3 py-1.5 text-xs text-blue-600 border border-dashed border-blue-300 rounded-lg hover:bg-blue-50 transition">
          + Add Step
        </button>
        <span className="ml-auto text-xs text-gray-400 flex-shrink-0 hidden md:block">Double-click step name to rename</span>
      </div>

      {/* ── Three-Panel Layout ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT — Field Palette */}
        <div className="w-52 bg-white border-r overflow-y-auto flex-shrink-0">
          <div className="px-3 py-2 bg-gray-50 border-b">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Field Types</p>
            <p className="text-xs text-gray-400">Drag onto canvas →</p>
          </div>
          <div className="p-2 space-y-3">
            {paletteByCategory.map(({ cat, items }) => (
              <div key={cat}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1 mb-1">{cat}</p>
                <div className="space-y-1">
                  {items.map(def => <PaletteItem key={def.type} def={def} />)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CENTRE — Canvas */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700">
                Step {activeStep + 1}: {currentStep?.title}
                <span className="ml-2 text-xs text-gray-400 font-normal">{fields.length} field{fields.length !== 1 ? 's' : ''}</span>
              </h3>
              <span className="text-xs text-gray-400">Drag to reorder · Click to edit · Double-click step name to rename</span>
            </div>

            <div
              className="space-y-1.5 min-h-16"
              onDragOver={e => e.preventDefault()}
              onDrop={e => { if (!fields.length) handleCanvasDrop(e, 0) }}
            >
              {fields.length === 0 && <DropZone onDrop={e => handleCanvasDrop(e, 0)} />}
              {fields.map((field, idx) => (
                <div key={field.id}
                  className={`transition-all ${dragOverIdx === idx ? 'mt-8' : ''}`}>
                  <CanvasField
                    field={field} idx={idx}
                    isSelected={selectedId === field.id}
                    onSelect={setSelectedId}
                    onDelete={deleteField}
                    onDragStart={() => {}}
                    onDrop={(toIdx) => {
                      const source = window._canvasDragSource
                      if (source === 'canvas') moveField(window._canvasDragIdx, toIdx)
                      else if (source === 'palette') addField(window._canvasDragType, toIdx)
                    }}
                    onDragOver={(idx) => setDragOverIdx(idx)}
                  />
                </div>
              ))}
            </div>

            {fields.length > 0 && (
              <div
                onDragOver={e => { e.preventDefault(); setDragOverIdx(fields.length) }}
                onDragLeave={() => setDragOverIdx(null)}
                onDrop={e => handleCanvasDrop(e, fields.length)}
                className={`mt-2 border-2 border-dashed rounded-xl py-4 text-center text-xs transition-colors cursor-default
                  ${dragOverIdx === fields.length ? 'border-blue-400 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-300'}`}
              >
                {dragOverIdx === fields.length ? '✚ Drop here' : '+ Drag field here to append'}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Properties */}
        <div className="w-64 bg-white border-l overflow-y-auto flex-shrink-0">
          <div className="px-3 py-2 bg-gray-50 border-b">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Field Properties</p>
          </div>
          <div className="p-3">
            <PropertiesPanel
              field={selectedField}
              onChange={updateField}
              onDelete={deleteField}
            />
          </div>
        </div>
      </div>

      {/* ── Drag intercept (HTML5 workaround for canvas-to-canvas) ── */}
      <div style={{display:'none'}}>
        {/* We use global dataTransfer for simplicity; HTML5 native DnD handles the rest */}
      </div>
    </div>
  )
}
