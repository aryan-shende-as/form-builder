/**
 * api.js — Liferay Objects REST API layer
 *
 * All form definitions are stored in a Liferay Object called "FormDefinition"
 * (plural REST path: /o/c/formdefinitions/).
 *
 * Object fields:
 *   formKey      Text      Our stable internal form ID (e.g. "caste_sc")
 *   formName     Text      English label
 *   formNameMr   Text      Marathi label
 *   formCategory Text      Category grouping
 *   formData     LongText  Full form schema as JSON string
 */

// ── Auth helpers ─────────────────────────────────────────────────────────────

function csrfToken() {
  // window.Liferay is always available inside a Liferay page
  return window.Liferay?.authToken ?? ''
}

function jsonHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-csrf-token': csrfToken(),
  }
}

// ── User / role detection ────────────────────────────────────────────────────

/**
 * Fetch the current signed-in user account from Liferay's headless API.
 */
export async function getCurrentUser() {
  const res = await fetch('/o/headless-admin-user/v1.0/my-user-account', {
    credentials: 'include',
    headers: jsonHeaders(),
  })
  if (!res.ok) throw new Error(`User account fetch failed: ${res.status}`)
  return res.json()
}

/**
 * Returns true if the logged-in user has the Liferay "Administrator" role.
 * Power Users are also treated as admins for this widget.
 */
export async function isAdminUser() {
  try {
    const user = await getCurrentUser()
    const ADMIN_ROLES = ['Administrator', 'Power User']
    return (user.roleBriefs ?? []).some(r => ADMIN_ROLES.includes(r.name))
  } catch {
    return false
  }
}

// ── Form Definition CRUD ─────────────────────────────────────────────────────

const BASE = '/o/c/formdefinitions'

/** Serialize a React form object into the Liferay Object payload */
function toPayload(form) {
  return {
    formKey: form.id,
    formName: form.name ?? '',
    formNameMr: form.nameMr ?? '',
    formCategory: form.category ?? '',
    // Store the full schema as a JSON string in the LongText field
    formData: JSON.stringify(form),
  }
}

/**
 * Deserialize a Liferay Object item back to our React form schema.
 * Attaches _liferayId so we can do PUT instead of POST on updates.
 */
function fromItem(item) {
  try {
    const form = JSON.parse(item.formData)
    form._liferayId = item.id   // Liferay's numeric primary key
    return form
  } catch {
    // Fallback if formData is corrupt
    return {
      id: item.formKey,
      name: item.formName,
      nameMr: item.formNameMr,
      category: item.formCategory,
      steps: [],
      _liferayId: item.id,
    }
  }
}

/** Fetch all stored form definitions (up to 200). */
export async function listForms() {
  const res = await fetch(`${BASE}?pageSize=200&sort=formName:asc`, {
    credentials: 'include',
    headers: jsonHeaders(),
  })
  if (!res.ok) throw new Error(`listForms failed: ${res.status}`)
  const data = await res.json()
  return (data.items ?? []).map(fromItem)
}

/** Create a new form definition in Liferay. */
export async function createForm(form) {
  const res = await fetch(BASE, {
    method: 'POST',
    credentials: 'include',
    headers: jsonHeaders(),
    body: JSON.stringify(toPayload(form)),
  })
  if (!res.ok) throw new Error(`createForm failed: ${res.status}`)
  return fromItem(await res.json())
}

/** Update an existing form definition by its Liferay primary key. */
export async function updateForm(liferayId, form) {
  const res = await fetch(`${BASE}/${liferayId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: jsonHeaders(),
    body: JSON.stringify(toPayload(form)),
  })
  if (!res.ok) throw new Error(`updateForm failed: ${res.status}`)
  return fromItem(await res.json())
}

/** Delete a form definition by its Liferay primary key. */
export async function deleteForm(liferayId) {
  const res = await fetch(`${BASE}/${liferayId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: jsonHeaders(),
  })
  if (!res.ok) throw new Error(`deleteForm failed: ${res.status}`)
}

/** Fetch a specific form definition by its formKey attribute. */
export async function getFormById(formKey) {
  const res = await fetch(`${BASE}?filter=formKey eq '${formKey}'`, {
    credentials: 'include',
    headers: jsonHeaders(),
  })
  if (!res.ok) throw new Error(`getFormById failed: ${res.status}`)
  const data = await res.json()
  return data.items?.length > 0 ? fromItem(data.items[0]) : null
}

/**
 * Seed the Liferay Object store with the 14 built-in form templates.
 * Called automatically on first load when no forms exist.
 * Uses allSettled so a single failure doesn't abort the whole batch.
 */
export async function seedForms(templates) {
  const results = await Promise.allSettled(templates.map(t => createForm(t)))
  return results
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value)
}
