import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import vehiclesSeed from '../data/vehicles.json'
import hospitalsSeed from '../data/hospitals.json'
import junctionsSeed from '../data/junctions.json'
import roadSegmentsSeed from '../data/roadSegments.json'
import { useSimulation, rankVehiclesForIncident as rankVehiclesLocally } from '../hooks/useSimulation'
import { haversineKm, etaMinutes } from '../utils/geo'
import { api } from '../api/client'

const AppContext = createContext(null)

export const ROLES = {
  ADMIN: 'Admin / Dispatcher',
  AMBULANCE: 'Ambulance Driver',
  FIRE: 'Fire & Rescue',
  POLICE: 'Traffic Police',
  HOSPITAL: 'Hospital Staff',
  PUBLIC: 'Public User'
}

const DEMO_STEPS = [
  'Emergency reported',
  'Location identified',
  'Nearest vehicle selected',
  'Tracking begins',
  'Route & hospital identified',
  'Police alerted',
  'Police manage traffic',
  'Vehicle reaches destination'
]

const POLL_MS = 1200

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function rankHospitalsLocally(hospitals, location) {
  return hospitals
    .map((h) => ({ ...h, distanceKm: haversineKm(location, [h.lat, h.lng]) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .map((h, i) => ({ ...h, recommended: i === 0, eta: etaMinutes(h.distanceKm) }))
}

function announceAlert(alert, pushToast) {
  if (alert.level === 'urgent') {
    pushToast(`URGENT: ${alert.vehicleId} is ${alert.distance}m from ${alert.junctionName}`, 'urgent')
  } else if (alert.level === 'alert') {
    pushToast(`${alert.vehicleId} approaching ${alert.junctionName} (${alert.distance}m)`, 'alert')
  } else if (alert.level === 'cleared') {
    pushToast(`${alert.junctionName}: ${alert.vehicleId} has cleared the junction`, 'cleared')
  }
}

// Derives the 8-step demo stepper from real data instead of a fixed timer,
// so it reflects whichever is actually true of the most recent incident —
// whether that state came from the backend or the local fallback engine.
function deriveSimStep(incident, vehicle, alertsForVehicle) {
  if (!incident) return 0
  let step = 2 // reported + location identified happen together on creation
  if (vehicle) step = Math.max(step, 3)
  if (incident.status === 'Vehicle assigned') step = Math.max(step, 5) // also implies tracking begins (4)
  if (alertsForVehicle.some((a) => a.level === 'alert')) step = Math.max(step, 6)
  if (alertsForVehicle.some((a) => a.level === 'urgent')) step = Math.max(step, 7)
  if (vehicle && vehicle.status === 'arrived') step = Math.max(step, 8)
  return step
}

export function AppProvider({ children }) {
  const [role, setRole] = useState(null)
  const [darkMode, setDarkMode] = useState(false)
  const [largeText, setLargeText] = useState(false)

  // 'checking' until the first health check resolves, then 'online' or
  // 'offline'. Everything below reads this flag to decide whether to call
  // the Flask backend or fall back to the client-only simulation.
  const [backendStatus, setBackendStatus] = useState('checking')

  const [vehicles, setVehicles] = useState(() => vehiclesSeed.map((v) => ({ ...v })))
  const [hospitals, setHospitals] = useState(hospitalsSeed)
  const [junctions, setJunctions] = useState(junctionsSeed)
  const [roadSegments, setRoadSegments] = useState(roadSegmentsSeed)
  const [incidents, setIncidents] = useState([])
  const [alerts, setAlerts] = useState([])
  const [toasts, setToasts] = useState([])
  const [simRunning, setSimRunning] = useState(false)

  const incidentCounterRef = useRef(0)
  const seenAlertIdsRef = useRef(new Set())

  const pushToast = useCallback((message, tone = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }, [])

  // ---- Local (offline) simulation wiring ---------------------------------
  // Only ticks when the backend is NOT online, so vehicles are never moved
  // by both engines at once.
  const handleLocalAlert = useCallback(
    (alert) => {
      const withId = { ...alert, id: `${Date.now()}-${Math.random()}`, ts: Date.now() }
      setAlerts((prev) => [withId, ...prev].slice(0, 30))
      announceAlert(withId, pushToast)
    },
    [pushToast]
  )

  useSimulation({
    vehicles,
    setVehicles,
    onAlert: handleLocalAlert,
    running: simRunning && backendStatus !== 'online'
  })

  // ---- Backend connectivity + initial load -------------------------------
  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        await api.health()
        if (cancelled) return
        const [v, h, j, r, inc, al] = await Promise.all([
          api.getVehicles(),
          api.getHospitals(),
          api.getJunctions(),
          api.getRoadSegments(),
          api.getIncidents(),
          api.getAlerts()
        ])
        if (cancelled) return
        setVehicles(v)
        setHospitals(h)
        setJunctions(j)
        setRoadSegments(r)
        setIncidents(inc)
        setAlerts(al)
        seenAlertIdsRef.current = new Set(al.map((a) => a.id))
        setBackendStatus('online')
        pushToast('Connected to LIFEWAY backend — live simulation', 'success')
      } catch (err) {
        if (cancelled) return
        setBackendStatus('offline')
      }
    }

    init()
    return () => {
      cancelled = true
    }
    // Runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Poll the backend for live state while it's online -----------------
  useEffect(() => {
    if (backendStatus !== 'online') return undefined

    const interval = setInterval(async () => {
      try {
        const [v, inc, al] = await Promise.all([api.getVehicles(), api.getIncidents(), api.getAlerts()])
        setVehicles(v)
        setIncidents(inc)
        const freshOnes = al.filter((a) => !seenAlertIdsRef.current.has(a.id))
        freshOnes.forEach((a) => {
          announceAlert(a, pushToast)
          seenAlertIdsRef.current.add(a.id)
        })
        setAlerts(al)
      } catch (err) {
        setBackendStatus('offline')
        pushToast('Lost connection to the backend — switching to local simulation', 'alert')
      }
    }, POLL_MS)

    return () => clearInterval(interval)
  }, [backendStatus, pushToast])

  // ---- Public: report an emergency ---------------------------------------
  const reportEmergency = useCallback(
    async (type, location, note) => {
      if (backendStatus === 'online') {
        try {
          const incident = await api.createIncident(type, location, note)
          setIncidents((prev) => [incident, ...prev])
          pushToast(`New incident ${incident.id} reported (${type})`, 'info')
          return incident
        } catch (err) {
          pushToast(`Could not reach backend: ${err.message}`, 'alert')
          throw err
        }
      }

      incidentCounterRef.current += 1
      const incident = {
        id: `SIM-${String(incidentCounterRef.current).padStart(3, '0')}`,
        type,
        location,
        caller: '+91 XXXXX XXXXX',
        status: 'Reported',
        note: note || '',
        createdAt: Date.now(),
        assignedVehicleId: null,
        hospitalId: null
      }
      setIncidents((prev) => [incident, ...prev])
      pushToast(`New incident ${incident.id} reported (${type})`, 'info')
      return incident
    },
    [backendStatus, pushToast]
  )

  // ---- Nearest vehicles / hospitals (works in both modes) ----------------
  const getNearestVehicles = useCallback(
    async (incident) => {
      if (backendStatus === 'online') {
        return api.getNearestVehicles(incident.id)
      }
      return rankVehiclesLocally(vehicles, incident)
    },
    [backendStatus, vehicles]
  )

  const getNearestHospitals = useCallback(
    async (location, facilities = []) => {
      if (backendStatus === 'online') {
        return api.getNearestHospitals(location[0], location[1], facilities)
      }
      const ranked = rankHospitalsLocally(hospitals, location)
      if (facilities.length === 0) return ranked
      return ranked.filter((h) => facilities.every((f) => h.facilities.includes(f)))
    },
    [backendStatus, hospitals]
  )

  // ---- Dispatcher: assign nearest vehicle --------------------------------
  const assignVehicle = useCallback(
    async (incidentId, vehicleId) => {
      if (backendStatus === 'online') {
        try {
          const { incident, vehicle } = await api.assignVehicle(incidentId, vehicleId)
          setIncidents((prev) => prev.map((i) => (i.id === incidentId ? incident : i)))
          setVehicles((prev) => prev.map((v) => (v.id === vehicleId ? vehicle : v)))
          pushToast(`${vehicleId} assigned to ${incidentId}`, 'success')
        } catch (err) {
          pushToast(`Could not assign vehicle: ${err.message}`, 'alert')
        }
        return
      }

      const incident = incidents.find((i) => i.id === incidentId)
      const vehicle = vehicles.find((v) => v.id === vehicleId)
      if (!incident || !vehicle) return

      const hospital = rankHospitalsLocally(hospitals, incident.location)[0]

      setVehicles((prev) =>
        prev.map((v) =>
          v.id === vehicleId
            ? {
                ...v,
                status: 'on duty',
                path: [[v.lat, v.lng], incident.location, [hospital.lat, hospital.lng]],
                progress: 0,
                segmentIndex: 0
              }
            : v
        )
      )
      setIncidents((prev) =>
        prev.map((i) =>
          i.id === incidentId
            ? { ...i, status: 'Vehicle assigned', assignedVehicleId: vehicleId, hospitalId: hospital.id }
            : i
        )
      )
      pushToast(`${vehicleId} assigned to ${incidentId}`, 'success')
    },
    [backendStatus, incidents, vehicles, hospitals, pushToast]
  )

  // ---- Simulation control panel -------------------------------------------
  const resetSimulation = useCallback(async () => {
    if (backendStatus === 'online') {
      try {
        await api.resetSimulation()
        const [v, inc, al] = await Promise.all([api.getVehicles(), api.getIncidents(), api.getAlerts()])
        setVehicles(v)
        setIncidents(inc)
        setAlerts(al)
        seenAlertIdsRef.current = new Set(al.map((a) => a.id))
      } catch (err) {
        pushToast(`Could not reset backend: ${err.message}`, 'alert')
      }
      pushToast('Simulation reset', 'info')
      return
    }

    setVehicles(vehiclesSeed.map((v) => ({ ...v })))
    setIncidents([])
    setAlerts([])
    incidentCounterRef.current = 0
    seenAlertIdsRef.current = new Set()
    pushToast('Simulation reset', 'info')
  }, [backendStatus, pushToast])

  const startDemo = useCallback(async () => {
    await resetSimulation()
    setSimRunning(true)
    await sleep(400)

    const demoLocation = [13.062, 80.23] // a sample point near Central junction
    const incident = await reportEmergency('Road accident', demoLocation, 'Auto-demo incident')
    await sleep(600)

    const ranked = await getNearestVehicles(incident)
    const best = ranked[0]
    if (best) {
      await sleep(600)
      await assignVehicle(incident.id, best.id)
    }
  }, [resetSimulation, reportEmergency, getNearestVehicles, assignVehicle])

  const triggerAccident = useCallback(async () => {
    setSimRunning(true)
    if (backendStatus === 'online') {
      try {
        const incident = await api.triggerAccident()
        setIncidents((prev) => [incident, ...prev])
        pushToast(`New incident ${incident.id} reported (Road accident)`, 'info')
        return incident
      } catch (err) {
        pushToast(`Could not reach backend: ${err.message}`, 'alert')
        return undefined
      }
    }
    const randomSpot = [13.05 + Math.random() * 0.04, 80.22 + Math.random() * 0.04]
    return reportEmergency('Road accident', randomSpot, 'Manually triggered demo accident')
  }, [backendStatus, reportEmergency, pushToast])

  // ---- Derived stepper (reacts to real state, not a fixed timer) ---------
  const simStep = useMemo(() => {
    const incident = incidents[0]
    if (!incident) return 0
    const vehicle = incident.assignedVehicleId ? vehicles.find((v) => v.id === incident.assignedVehicleId) : null
    const alertsForVehicle = vehicle ? alerts.filter((a) => a.vehicleId === vehicle.id) : []
    return deriveSimStep(incident, vehicle, alertsForVehicle)
  }, [incidents, vehicles, alerts])

  const value = useMemo(
    () => ({
      role,
      setRole,
      darkMode,
      setDarkMode,
      largeText,
      setLargeText,
      backendStatus,
      vehicles,
      hospitals,
      junctions,
      roadSegments,
      incidents,
      alerts,
      toasts,
      simStep,
      simSteps: DEMO_STEPS,
      simRunning,
      reportEmergency,
      assignVehicle,
      getNearestVehicles,
      getNearestHospitals,
      startDemo,
      triggerAccident,
      resetSimulation
    }),
    [
      role,
      darkMode,
      largeText,
      backendStatus,
      vehicles,
      hospitals,
      junctions,
      roadSegments,
      incidents,
      alerts,
      toasts,
      simStep,
      simRunning,
      reportEmergency,
      assignVehicle,
      getNearestVehicles,
      getNearestHospitals,
      startDemo,
      triggerAccident,
      resetSimulation
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
