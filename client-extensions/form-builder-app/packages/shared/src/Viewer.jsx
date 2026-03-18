// ─────────────────────────────────────────────────────────────────────────────
// FORM VIEWER  — citizen-facing bilingual step wizard
// Supports: EN ↔ MR language toggle, Marathi numerals, 12 business rules
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useMemo } from 'react'
import {
  MH_DISTRICTS, MH_DISTRICTS_MR,
  SALUTATIONS,  SALUTATIONS_MR,
  GENDERS,      GENDERS_MR,
  OCCUPATIONS,  OCCUPATIONS_MR,
  RELIGIONS,    RELIGIONS_MR,
  SC_CASTES,    SC_CASTES_MR,
} from './data.js'

// ── Marathi numeral helpers ──────────────────────────────────────────────────
const MR_DIGITS = '०१२३४५६७८९'
const toMrNum = s => String(s ?? '').replace(/[0-9]/g, d => MR_DIGITS[+d])
const toArNum = s => String(s ?? '').replace(/[०-९]/g, d => {
  const i = MR_DIGITS.indexOf(d); return i >= 0 ? String(i) : d
})
// Accept both Marathi and Arabic numerals; strip non-digit chars before storing
const normalizeNum = s => toArNum(String(s ?? '')).replace(/[^0-9.]/g, '')

// ── UI string translations ───────────────────────────────────────────────────
const UI = {
  en: {
    back: '← Back', prev: '← Previous', next: 'Next →',
    submit: 'Submit Application ✓',
    stepOf: (c, t) => `Step ${c} of ${t}`,
    review: 'Review Your Application',
    reviewWarn: 'Please review all information carefully before submitting. Once submitted, changes require a fresh application.',
    successTitle: 'Application Submitted!',
    successRef: 'Application Reference Number',
    successTrack: 'Track your application on',
    backToServices: '← Back to Services',
    errorBanner: n => `⚠  ${n} error${n > 1 ? 's' : ''} — please fix before continuing.`,
    agreementRequired: 'Please check the agreement declaration to submit.',
    required: 'This field is required',
    mobileErr: 'Enter a valid 10-digit mobile number (starts with 6–9)',
    emailErr: 'Enter a valid email address',
    aadharErr: 'Aadhaar must be exactly 12 digits',
    pincodeErr: 'Pincode must be 6 digits',
    numberErr: 'Enter a valid number',
    selectDefault: '— Select —',
    langToggle: 'मराठी',
  },
  mr: {
    back: '← मागे', prev: '← मागील', next: 'पुढे →',
    submit: 'अर्ज सादर करा ✓',
    stepOf: (c, t) => `चरण ${toMrNum(c)} पैकी ${toMrNum(t)}`,
    review: 'तुमचा अर्ज तपासा',
    reviewWarn: 'सादर करण्यापूर्वी कृपया सर्व माहिती काळजीपूर्वक तपासा. एकदा सादर केल्यानंतर बदलांसाठी नवीन अर्ज करावा लागेल.',
    successTitle: 'अर्ज यशस्वीरित्या सादर झाला!',
    successRef: 'अर्ज संदर्भ क्रमांक',
    successTrack: 'तुमचा अर्ज येथे ट्रॅक करा',
    backToServices: '← सेवांकडे परत',
    errorBanner: n => `⚠  ${n} चूक${n > 1 ? 'ा' : ''} — पुढे जाण्यापूर्वी सुधारा.`,
    agreementRequired: 'अर्ज सादर करण्यासाठी करार घोषणेवर टिक करा.',
    required: 'हे क्षेत्र आवश्यक आहे',
    mobileErr: 'वैध १०-अंकी मोबाईल क्रमांक प्रविष्ट करा (६–९ ने सुरू)',
    emailErr: 'वैध ईमेल पत्ता प्रविष्ट करा',
    aadharErr: 'आधार क्रमांक नेमके १२ अंकांचा असणे आवश्यक',
    pincodeErr: 'पिनकोड ६ अंकांचा असणे आवश्यक',
    numberErr: 'वैध संख्या प्रविष्ट करा',
    selectDefault: '— निवडा —',
    langToggle: 'English',
  },
}

// ── Field label / placeholder / hint helpers ─────────────────────────────────
const lbl  = (field, lang) => (lang === 'mr' && field.labelMr)  ? field.labelMr  : field.label
const ph   = (field, lang) => (lang === 'mr' && field.placeholderMr) ? field.placeholderMr : (field.placeholder || '')
const hint = (field, lang) => (lang === 'mr' && field.hintMr)   ? field.hintMr   : field.hint

// Returns the display-language option list (strings) for a field
const optList = (field, lang, referenceEn, referenceMr) => {
  if (referenceEn) {
    return lang === 'mr' ? (referenceMr || referenceEn) : referenceEn
  }
  if (lang === 'mr' && field.optionsMr?.length) return field.optionsMr
  return field.options || []
}

// ── Condition evaluator ──────────────────────────────────────────────────────
// showIf: { refKey, refId, op, val }
// op: 'eq' | 'neq' | 'in' | 'nin' | 'truthy' | 'falsy'
function evalCond(cond, values, keyMap) {
  if (!cond) return true
  const { refKey, refId, op, val } = cond
  const fid = refKey ? (keyMap[refKey] || '') : (refId || '')
  const v   = fid ? String(values[fid] ?? '') : ''
  const arr = Array.isArray(val) ? val.map(String) : [String(val ?? '')]
  switch (op) {
    case 'eq':     return v === arr[0]
    case 'neq':    return v !== arr[0]
    case 'in':     return arr.includes(v)
    case 'nin':    return !arr.includes(v)
    case 'truthy': return !!v
    case 'falsy':  return !v
    default:       return true
  }
}

// Build a stable key→fieldId map across ALL steps of the form
function buildKeyMap(form) {
  const map = {}
  ;(form.steps || []).forEach(step =>
    (step.fields || []).forEach(f => { if (f.key) map[f.key] = f.id })
  )
  return map
}

// Apply section-cascade + field-level showIf to produce the visible field list
// Rule: a section_header with showIf=false hides all following fields until the
//       next section_header; fields can also have their own showIf.
function buildVisible(fields, values, keyMap) {
  const out = []
  let sectionOk = true
  for (const field of fields) {
    if (field.type === 'section_header') {
      sectionOk = evalCond(field.showIf, values, keyMap)
      if (sectionOk) out.push(field)
    } else {
      if (!sectionOk) continue
      if (!evalCond(field.showIf, values, keyMap)) continue
      out.push(field)
    }
  }
  return out
}

// ── CDAC transliteration ─────────────────────────────────────────────────────
async function cdacTransliterate(text) {
  if (!text?.trim()) return ''
  const words = text.trim().split(/\s+/)
  try {
    const parts = await Promise.all(words.map(async w => {
      const r = await fetch(
        `https://inputtools.google.com/request?text=${encodeURIComponent(w)}&itc=mr-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`
      )
      const d = await r.json()
      return d[0] === 'SUCCESS' && d[1]?.[0]?.[1]?.[0] ? d[1][0][1][0] : w
    }))
    return parts.join(' ')
  } catch { return '' }
}

// ── Validation ───────────────────────────────────────────────────────────────
const MOBILE_RE = /^[6-9]\d{9}$/
const EMAIL_RE  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PIN_RE    = /^\d{6}$/
const AADHAR_RE = /^\d{12}$/

function validateField(field, rawValue, lang) {
  const s = UI[lang]
  if (field.type === 'section_header') return null
  const v = (typeof rawValue === 'boolean') ? rawValue : String(rawValue ?? '')
  if (field.required && (v === '' || v === false || v === 'false')) return s.required
  if (!v || v === 'false') return null
  if (field.type === 'mobile'  && !MOBILE_RE.test(v)) return s.mobileErr
  if (field.type === 'email'   && !EMAIL_RE.test(v))  return s.emailErr
  if (field.type === 'aadhar'  && !AADHAR_RE.test(v)) return s.aadharErr
  if (field.type === 'pincode' && !PIN_RE.test(v))    return s.pincodeErr
  if (field.type === 'number'  && isNaN(+v))          return s.numberErr
  return null
}

// ── CDAC Marathi input component ─────────────────────────────────────────────
function MrInp({ engValue, value, onChange, error, lang }) {
  const [loading, setLoading] = useState(false)
  const timerRef = useRef(null)
  const prevRef  = useRef('')
  useEffect(() => {
    const trimmed = engValue?.trim() || ''
    if (!trimmed || trimmed === prevRef.current) return
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      setLoading(true)
      const r = await cdacTransliterate(trimmed)
      if (r) { onChange(r); prevRef.current = trimmed }
      setLoading(false)
    }, 700)
    return () => clearTimeout(timerRef.current)
  }, [engValue])
  return (
    <div className="relative">
      <input
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={loading ? '' : (lang === 'mr' ? 'मराठी नाव टाइप करा' : 'Type Marathi name')}
        className={`w-full border rounded-md px-3 py-2 pr-24 text-sm focus:outline-none focus:ring-2 transition
          ${error ? 'border-red-400 bg-red-50' : 'bg-white hover:border-blue-400 focus:ring-blue-500'}`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {loading
          ? <><div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" /><span className="text-xs text-blue-500 font-medium">CDAC</span></>
          : value ? <span className="text-xs text-green-600 font-medium">✓ CDAC</span> : null}
      </div>
    </div>
  )
}

// ── Field Renderer ────────────────────────────────────────────────────────────
function FieldRenderer({ field, value, onChange, error, allValues, keyMap, lang }) {
  const t = field.type
  const s = UI[lang]

  const base = `w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 transition
    ${error ? 'border-red-400 bg-red-50 focus:ring-red-300' : 'bg-white hover:border-blue-400 focus:ring-blue-500'}`

  // ── Section header ────────────────────────────────────────────────────────
  if (t === 'section_header') {
    return (
      <div className="col-span-full bg-blue-900 text-white px-4 py-2 rounded-t-lg text-xs font-semibold uppercase tracking-wide mt-4 -mx-1">
        {lang === 'mr' && field.labelMr ? field.labelMr : field.label}
      </div>
    )
  }

  // ── Find linked English field for marathi_name ────────────────────────────
  const engFieldId  = field._linkedEngId
  const engValue    = engFieldId ? (allValues[engFieldId] || '') : ''

  // ── Numeric fields: display as Marathi numerals in MR mode ───────────────
  const isNumericType = ['number', 'mobile', 'aadhar', 'pincode'].includes(t)
  const displayVal = (isNumericType && lang === 'mr')
    ? toMrNum(value || '')
    : (value || '')
  const handleNumChange = e => {
    // Accept Marathi or Arabic digits; strip non-digits; store as Arabic
    const normalized = normalizeNum(e.target.value)
    onChange(normalized)
  }

  // ── Reference lists (respect language) ───────────────────────────────────
  const getOpts = () => {
    if (t === 'district')   return lang === 'mr' ? MH_DISTRICTS_MR  : MH_DISTRICTS
    if (t === 'salutation') return lang === 'mr' ? SALUTATIONS_MR   : SALUTATIONS
    if (t === 'gender')     return lang === 'mr' ? GENDERS_MR       : GENDERS
    if (t === 'occupation') return lang === 'mr' ? OCCUPATIONS_MR   : OCCUPATIONS
    if (t === 'religion')   return lang === 'mr' ? RELIGIONS_MR     : RELIGIONS
    if (t === 'caste')      return lang === 'mr' ? SC_CASTES_MR     : SC_CASTES
    return optList(field, lang)
  }
  // For district we need the English value to store, not the Marathi label
  const getEnOpts = () => {
    if (t === 'district')   return MH_DISTRICTS
    if (t === 'salutation') return SALUTATIONS
    if (t === 'gender')     return GENDERS
    if (t === 'occupation') return OCCUPATIONS
    if (t === 'religion')   return RELIGIONS
    if (t === 'caste')      return SC_CASTES
    return field.options || []
  }
  const displayOpts = getOpts()
  const valueOpts   = getEnOpts()

  // Business rule: filter gender options based on selected salutation
  const salutationVal = keyMap['salutation'] ? (allValues[keyMap['salutation']] || '') : ''
  const filteredGenders = (() => {
    if (t !== 'gender') return null
    const maleSal   = ['Mr.', 'Prof.']
    const femaleSal = ['Mrs.', 'Ms.']
    const enG = getEnOpts()
    const mrG = lang === 'mr' ? GENDERS_MR : null
    if (maleSal.includes(salutationVal))   return { en: ['Male'],           mr: mrG ? ['पुरुष']         : null }
    if (femaleSal.includes(salutationVal)) return { en: ['Female','Transgender'], mr: mrG ? ['स्त्री','तृतीयपंथी'] : null }
    return null
  })()

  // ── Input construction ────────────────────────────────────────────────────
  const input = (() => {
    // Marathi name with CDAC auto-convert
    if (t === 'marathi_name') return (
      <MrInp engValue={engValue} value={value || ''} onChange={onChange} error={error} lang={lang} />
    )

    // Multi-line textarea
    if (t === 'textarea') return (
      <textarea
        value={value || ''} onChange={e => onChange(e.target.value)} rows={3}
        maxLength={field.maxLength || undefined}
        placeholder={ph(field, lang)}
        className={base}
      />
    )

    // Date picker
    if (t === 'date') return (
      <input type="date" value={value || ''} onChange={e => onChange(e.target.value)} className={base} />
    )

    // Checkbox (full-width)
    if (t === 'checkbox') return (
      <label className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border
        ${error ? 'border-red-300 bg-red-50' : value ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:bg-blue-50'}`}>
        <input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} className="mt-0.5 w-4 h-4 accent-blue-700 shrink-0" />
        <span className="text-sm text-gray-700 leading-relaxed">{lbl(field, lang)}</span>
      </label>
    )

    // Radio buttons
    if (t === 'radio') {
      const rOpts = optList(field, lang)
      const rVals = field.options || []
      return (
        <div className="flex gap-5 mt-1 flex-wrap">
          {rOpts.map((o, i) => {
            const storedVal = rVals[i] || o
            return (
              <label key={o} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio" name={field.id} value={storedVal}
                  checked={value === storedVal} onChange={() => onChange(storedVal)}
                  className="accent-blue-700"
                />
                {o}
              </label>
            )
          })}
        </div>
      )
    }

    // Gender — possibly filtered by salutation
    if (t === 'gender') {
      const shownEn = filteredGenders ? filteredGenders.en : valueOpts
      const shownMr = (lang === 'mr')
        ? (filteredGenders ? filteredGenders.mr || shownEn : GENDERS_MR)
        : shownEn
      const shown = lang === 'mr' ? shownMr : shownEn
      return (
        <select value={value || ''} onChange={e => onChange(e.target.value)} className={base}>
          <option value="">{s.selectDefault}</option>
          {shown.map((o, i) => <option key={o} value={shownEn[i] || o}>{o}</option>)}
        </select>
      )
    }

    // Dropdowns (select) — including all reference types
    if (['select','district','salutation','occupation','religion','caste'].includes(t)) {
      return (
        <select value={value || ''} onChange={e => onChange(e.target.value)} className={base}>
          <option value="">{s.selectDefault}</option>
          {displayOpts.map((o, i) => (
            <option key={o} value={valueOpts[i] || o}>{o}</option>
          ))}
        </select>
      )
    }

    // Nationality
    if (t === 'nationality') return (
      <input
        value={value || (lang === 'mr' ? 'भारतीय' : 'Indian')}
        onChange={e => onChange(e.target.value)}
        className={base}
        placeholder={lang === 'mr' ? 'भारतीय' : 'Indian'}
      />
    )

    // Category auto-fill (from caste selection)
    if (t === 'category_auto') {
      const casteVal = SC_CASTES.find(c => Object.values(allValues || {}).includes(c))
      const auto = casteVal ? 'SC' : (value || '')
      return (
        <input
          value={auto} readOnly
          className={`${base} bg-gray-100 text-gray-500 cursor-not-allowed`}
          placeholder={lang === 'mr' ? 'जातीवरून आपोआप भरले जाते' : 'Auto-filled from caste'}
        />
      )
    }

    // File upload
    if (t === 'file_upload') return (
      <input
        type="file"
        className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
    )

    // Numeric inputs (number, mobile, aadhar, pincode) with Marathi numeral support
    if (isNumericType) return (
      <input
        type="text"
        inputMode="numeric"
        value={lang === 'mr' ? toMrNum(value || '') : (value || '')}
        onChange={handleNumChange}
        maxLength={t === 'aadhar' ? 14 : t === 'pincode' ? 8 : t === 'mobile' ? 12 : (field.maxLength || undefined)}
        placeholder={ph(field, lang) || (
          t === 'mobile'  ? (lang === 'mr' ? '१०-अंकी मोबाईल क्र.' : '10-digit mobile') :
          t === 'aadhar'  ? (lang === 'mr' ? '१२-अंकी आधार क्र.'   : '12-digit Aadhaar') :
          t === 'pincode' ? (lang === 'mr' ? '६-अंकी पिनकोड'       : '6-digit pincode') : ''
        )}
        className={base}
      />
    )

    // Default text input
    return (
      <input
        type="text"
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        maxLength={field.maxLength || undefined}
        placeholder={ph(field, lang)}
        className={base}
      />
    )
  })()

  const isCheckbox = t === 'checkbox'
  const hintText   = hint(field, lang)
  return (
    <div className={field.col_span === 'full' ? 'col-span-full' : ''}>
      {!isCheckbox && (
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {lbl(field, lang)}
          {field.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {input}
      {hintText && !error && <p className="text-xs text-blue-500 mt-0.5 italic">{hintText}</p>}
      {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1">⚠ {error}</p>}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN VIEWER
// ─────────────────────────────────────────────────────────────────────────────
export default function Viewer({ form, onBack }) {
  const [lang, setLang]           = useState('en')
  const [step, setStep]           = useState(0)
  const [values, setValues]       = useState({})
  const [errors, setErrors]       = useState({})
  const [submitted, setSubmitted] = useState(null)
  const [agreeWarn, setAgreeWarn] = useState(false)
  const topRef = useRef(null)

  const s = UI[lang]

  // Stable key→fieldId map built once
  const keyMap = useMemo(() => buildKeyMap(form), [form])

  const steps      = form.steps || []
  const totalSteps = steps.length
  const curStep    = steps[step] || steps[0]
  const isReview   = !curStep?.fields?.length || curStep.title?.toLowerCase().includes('review')

  // Visible fields for current step (business rules applied)
  const visibleFields = useMemo(
    () => buildVisible(curStep?.fields || [], values, keyMap),
    [curStep, values, keyMap]
  )

  // Pre-link marathi_name fields to their nearest preceding English text field
  const linkedFields = visibleFields.map((field, idx, arr) => {
    if (field.type !== 'marathi_name') return field
    for (let i = idx - 1; i >= 0; i--) {
      if (arr[i].type === 'text' && arr[i].label.toLowerCase().includes('english'))
        return { ...field, _linkedEngId: arr[i].id }
    }
    for (let i = idx - 1; i >= 0; i--) {
      if (arr[i].type === 'text') return { ...field, _linkedEngId: arr[i].id }
    }
    return field
  })

  // Agreement field detection (across all steps)
  const agreementFieldId = useMemo(() => {
    for (const st of steps) {
      for (const f of (st.fields || [])) {
        if (f.key === 'agreement' || (f.type === 'checkbox' && f.label?.toLowerCase().includes('declare')))
          return f.id
      }
    }
    return null
  }, [steps])

  const agreementChecked = agreementFieldId ? !!values[agreementFieldId] : true

  const setValue = (fieldId, val) => {
    setValues(v => ({ ...v, [fieldId]: val }))
    setErrors(e => { const n = { ...e }; delete n[fieldId]; return n })
    setAgreeWarn(false)
  }

  // Validate only visible fields on current step
  const validateStep = () => {
    const errs = {}
    visibleFields.forEach(field => {
      if (field.type === 'section_header') return
      const err = validateField(field, values[field.id], lang)
      if (err) errs[field.id] = err
    })
    return errs
  }

  const handleNext = () => {
    const errs = validateStep()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      topRef.current?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setErrors({})
    if (step < totalSteps - 1) {
      setStep(n => n + 1)
      topRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSubmit = () => {
    if (!agreementChecked) { setAgreeWarn(true); return }
    const ref = 'MH-' + form.id.toUpperCase().slice(0, 4) + '-' + Date.now().toString().slice(-8)
    setSubmitted(ref)
  }

  const errCount = Object.keys(errors).length

  // ── Success screen ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{s.successTitle}</h2>
          <p className="text-gray-500 mb-1 text-sm">{lang === 'mr' ? (form.nameMr || form.name) : form.name}</p>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 my-6">
            <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">{s.successRef}</p>
            <p className="text-2xl font-bold text-blue-700 font-mono tracking-wider">{submitted}</p>
          </div>
          <p className="text-sm text-gray-500 mb-6">
            {s.successTrack} <span className="text-blue-600 underline">aaplesarkar.mahaonline.gov.in</span>
          </p>
          <button
            onClick={onBack}
            className="bg-blue-800 hover:bg-blue-900 text-white px-8 py-2.5 rounded-lg text-sm font-medium transition"
          >
            {s.backToServices}
          </button>
        </div>
      </div>
    )
  }

  // ── Review step ─────────────────────────────────────────────────────────────
  const renderReview = () => {
    const filledSteps = steps.filter(st => st.fields?.length > 0)
    return (
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-1">{s.review}</h2>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5 text-sm text-amber-800 flex items-start gap-2">
          <span className="text-lg shrink-0">⚠️</span>
          <span>{s.reviewWarn}</span>
        </div>
        {filledSteps.map(st => {
          const visInReview = buildVisible(st.fields || [], values, keyMap)
          const displayedFields = visInReview.filter(f =>
            f.type !== 'section_header' && values[f.id] !== undefined && values[f.id] !== '' && values[f.id] !== false
          )
          if (!displayedFields.length) return null
          return (
            <div key={st.id} className="mb-4">
              <div className="bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded-t-lg uppercase tracking-wide">
                {lang === 'mr' && st.titleMr ? st.titleMr : st.title}
              </div>
              <div className="border border-gray-200 rounded-b-lg bg-white">
                <table className="w-full">
                  <tbody>
                    {displayedFields.map(f => (
                      <tr key={f.id} className="border-b border-gray-100 last:border-0">
                        <td className="py-2 px-4 text-xs text-gray-500 font-medium w-2/5 align-top">{lbl(f, lang)}</td>
                        <td className="py-2 px-4 text-xs text-gray-800 align-top">
                          {f.type === 'checkbox'
                            ? (values[f.id] ? '✓' : '—')
                            : (lang === 'mr' && ['number','mobile','aadhar','pincode'].includes(f.type))
                              ? toMrNum(String(values[f.id] || '—'))
                              : String(values[f.id] || '—')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col" ref={topRef}>

      {/* ── Header ── */}
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-extrabold text-xl shrink-0">
            A
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm leading-tight truncate">
              AapleSarkar — {lang === 'mr' && form.nameMr ? form.nameMr : form.name}
            </div>
            {form.nameMr && (
              <div className="text-xs text-blue-200 truncate">
                {lang === 'mr' ? form.name : form.nameMr}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Language toggle */}
            <button
              onClick={() => setLang(l => l === 'en' ? 'mr' : 'en')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-400 text-blue-100 hover:bg-blue-700 transition"
              title={lang === 'en' ? 'Switch to Marathi' : 'Switch to English'}
            >
              {s.langToggle}
            </button>
            <button onClick={onBack} className="text-blue-200 hover:text-white text-sm">{s.back}</button>
          </div>
        </div>
      </header>

      {/* ── Step indicator ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center">
            {steps.map((st, i) => (
              <div key={st.id} className="flex items-center flex-1 min-w-0">
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                    ${step > i ? 'bg-green-500 text-white' : step === i ? 'bg-blue-800 text-white ring-2 ring-blue-300' : 'bg-gray-200 text-gray-400'}`}>
                    {step > i ? '✓' : (lang === 'mr' ? toMrNum(i + 1) : i + 1)}
                  </div>
                  <span className={`text-xs mt-1 hidden sm:block font-medium text-center leading-tight max-w-[80px]
                    ${step === i ? 'text-blue-700' : step > i ? 'text-green-600' : 'text-gray-400'}`}>
                    {lang === 'mr' && st.titleMr ? st.titleMr : st.title}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${step > i ? 'bg-green-400' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Form body ── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">

        {/* Error count banner */}
        {errCount > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-sm text-red-700 flex items-center gap-2">
            {s.errorBanner(errCount)}
          </div>
        )}

        {/* Agreement warning */}
        {agreeWarn && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-300 rounded-xl text-sm text-orange-700">
            {s.agreementRequired}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {isReview ? renderReview() : (
            <div>
              <h2 className="text-base font-semibold text-gray-800 mb-4">
                {lang === 'mr' && curStep?.titleMr ? curStep.titleMr : curStep?.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {linkedFields.map(field => (
                  <FieldRenderer
                    key={field.id}
                    field={field}
                    value={values[field.id]}
                    onChange={v => setValue(field.id, v)}
                    error={errors[field.id]}
                    allValues={values}
                    keyMap={keyMap}
                    lang={lang}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Navigation ── */}
          <div className="flex justify-between items-center mt-8 pt-5 border-t border-gray-100">
            <button
              onClick={() => { setErrors({}); setStep(n => n - 1) }}
              disabled={step === 0}
              className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              {s.prev}
            </button>
            <span className="text-xs text-gray-400">{s.stepOf(step + 1, totalSteps)}</span>
            {step < totalSteps - 1 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-sm font-medium transition"
              >
                {s.next}
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!agreementChecked}
                title={!agreementChecked ? s.agreementRequired : ''}
                className="px-8 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition shadow-sm"
              >
                {s.submit}
              </button>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-blue-900 text-blue-300 text-xs py-3 mt-2">
        <div className="max-w-4xl mx-auto px-4 flex justify-between">
          <span>© २०२६ महाराष्ट्र शासन / © 2026 Government of Maharashtra</span>
          <span>AapleSarkar — Digital Services</span>
        </div>
      </footer>
    </div>
  )
}
