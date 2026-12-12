// Thin fetch wrapper around the Flask backend in ../../backend. Every call
// times out quickly so the app can fall back to local simulation instead of
// hanging if the backend isn't running — see AppContext.jsx.

const DEFAULT_BASE_URL = 'http://localhost:5000/api'

function baseUrl() {
  const fromEnv = import.meta.env && import.meta.env.VITE_API_BASE_URL
  return fromEnv || DEFAULT_BASE_URL
}

async function request(path, { method = 'GET', body, timeoutMs = 4000 } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    })
    if (!res.ok) {
      let message = `Request failed (${res.status})`
      try {
        const errJson = await res.json()
        if (errJson && errJson.error) message = errJson.error
      } catch (_) {
        // response wasn't JSON — keep the generic message
      }
      throw new Error(message)
    }
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export const api = {
  getBaseUrl: baseUrl,
  health: () => request('/health', { timeoutMs: 1500 }),

  getVehicles: () => request('/vehicles'),
  getVehicle: (id) => request(`/vehicles/${encodeURIComponent(id)}`),

  getHospitals: () => request('/hospitals'),
  getNearestHospitals: (lat, lng, facilities = []) => {
    const params = new URLSearchParams({ lat: String(lat), lng: String(lng) })
    facilities.forEach((f) => params.append('facility', f))
    return request(`/hospitals/nearest?${params.toString()}`)
  },

  getJunctions: () => request('/junctions'),
  getRoadSegments: () => request('/road-segments'),

  getIncidents: () => request('/incidents'),
  createIncident: (type, location, note = '') =>
    request('/incidents', { method: 'POST', body: { type, location, note } }),
  getNearestVehicles: (incidentId) =>
    request(`/incidents/${encodeURIComponent(incidentId)}/nearest-vehicles`),
  assignVehicle: (incidentId, vehicleId) =>
    request(`/incidents/${encodeURIComponent(incidentId)}/assign`, {
      method: 'POST',
      body: { vehicleId }
    }),

  getAlerts: () => request('/alerts'),

  resetSimulation: () => request('/simulate/reset', { method: 'POST' }),
  triggerAccident: () => request('/simulate/trigger-accident', { method: 'POST' })
}
