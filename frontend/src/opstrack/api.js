import { getToken } from './auth'

const base = (
  import.meta.env.VITE_INCIDENT_API_URL ||
  'http://localhost:5000'
).replace(/\/$/, '')

async function request(path = '', options = {}) {
  const token = getToken()

  const response = await fetch(`${base}/api/incidents${path}`, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(6500),
    headers: {
      Accept: 'application/json',
      ...(options.body && {
        'Content-Type': 'application/json'
      }),
      ...(token && {
        Authorization: `Bearer ${token}`
      })
    }
  })

  const data = response.status === 204
    ? null
    : await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.error ||
      data?.message ||
      `Incident API returned ${response.status}.`
    )

    error.status = response.status
    throw error
  }

  if (!data && response.status !== 204) {
    throw new Error('Invalid API response')
  }

  return data
}

export function normalize(item) {
  const id = item._id ?? item.id ?? item.incidentId

  const person = (value) =>
    typeof value === 'object' && value
      ? value.name || value.email || value._id || ''
      : value || ''

  return {
    ...item,
    id: String(id),
    ref: item.ref || item.reference ||
      `INC-${String(id).slice(-6).toUpperCase()}`,

    title: item.title || 'Untitled incident',

    affectedService:
      item.affectedService || item.category || 'Other',

    assignee: person(
      item.assignedEngineer ??
      item.assignedTo ??
      item.assignee
    ),

    reporter: person(
      item.reportedBy ?? item.reporter
    ),

    status: item.status || 'Open',
    priority: item.priority || 'Medium',
    createdAt: item.createdAt,
    resolvedDate: item.resolvedDate
  }
}

export async function listIncidents(signal) {
  const result = await request('', { signal })

  const rows = Array.isArray(result)
    ? result
    : result?.incidents ?? result?.data

  if (!Array.isArray(rows)) {
    throw new Error('Unexpected incident list format')
  }

  return rows.map(normalize)
}

export async function createIncident(fields) {
  const categories = [
    'Server', 'Database', 'Network',
    'API', 'Security', 'Other'
  ]

  const data = await request('', {
    method: 'POST',
    body: JSON.stringify({
      title: fields.title,
      description: fields.description,
      affectedService:
        fields.affectedService || fields.category || 'Other',
      category: categories.includes(fields.category)
        ? fields.category
        : 'Other',
      impact: fields.impact || 'Medium',
      urgency: fields.urgency || 'Medium'
    })
  })

  return normalize(data)
}

export async function getIncident(id) {
  const data = await request(`/${encodeURIComponent(id)}`)
  return normalize(data)
}

export async function updateIncident(id, fields) {
  const payload = {}

  const allowedFields = [
    'title',
    'description',
    'affectedService',
    'category',
    'impact',
    'urgency',
    'status',
    'resolutionNotes'
  ]

  allowedFields.forEach((field) => {
    if (fields[field] !== undefined) {
      payload[field] = fields[field]
    }
  })

  const engineer =
    fields.assignedEngineer ??
    fields.assignedTo ??
    fields.assignee

  if (engineer !== undefined) {
    payload.assignedEngineer =
      typeof engineer === 'object' && engineer !== null
        ? engineer.name || engineer.email || ''
        : engineer
  }

  const data = await request(`/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  })

  return normalize(data)
}

export async function deleteIncident(id) {
  return request(`/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  })
}