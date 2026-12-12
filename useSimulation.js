import { useEffect, useRef } from 'react'
import { haversineKm, metersBetween, etaMinutes, lerpPoint } from '../utils/geo'
import junctions from '../data/junctions.json'

// ---------------------------------------------------------------------
// LIFEWAY simulation engine (demo only — no real GPS, no backend).
//
// Every TICK_MS, for every vehicle that has an active route (a `path` of
// waypoints and a `progress` value), we nudge it a little further along
// its path. After moving, we check its distance to every police junction
// so we can fire the 500m "ALERT" / 200m "URGENT" / "CLEARED" events that
// the Traffic Police dashboard listens for. This is the one place that
// decides when those alerts happen, so all alert logic lives here.
// ---------------------------------------------------------------------

const TICK_MS = 900 // how often the simulation advances
const STEP_PER_TICK = 0.035 // fraction of one path-segment covered per tick
const ALERT_RADIUS_M = 500
const URGENT_RADIUS_M = 200

function directionLabel(from, to) {
  const dLat = to[0] - from[0]
  const dLng = to[1] - from[1]
  if (Math.abs(dLat) > Math.abs(dLng)) {
    return dLat > 0 ? 'From South' : 'From North'
  }
  return dLng > 0 ? 'From West' : 'From East'
}

export function useSimulation({ vehicles, setVehicles, onAlert, running }) {
  // Tracks the last alert "zone" (none / alert / urgent) we saw per
  // vehicle+junction pair, so we only fire an event on a state change
  // instead of every single tick.
  const zoneMemory = useRef({})

  useEffect(() => {
    if (!running) return undefined

    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) => {
          if (!v.path || v.path.length < 2 || v.status !== 'on duty') return v

          let progress = (v.progress ?? 0) + STEP_PER_TICK
          let segmentIndex = v.segmentIndex ?? 0

          if (progress >= 1) {
            progress = 0
            segmentIndex += 1
          }

          if (segmentIndex >= v.path.length - 1) {
            // Reached the final waypoint — arrived.
            return {
              ...v,
              lat: v.path[v.path.length - 1][0],
              lng: v.path[v.path.length - 1][1],
              status: 'arrived',
              progress: 0
            }
          }

          const from = v.path[segmentIndex]
          const to = v.path[segmentIndex + 1]
          const [lat, lng] = lerpPoint(from, to, progress)

          // --- junction proximity check -------------------------------
          junctions.forEach((j) => {
            const distM = metersBetween([lat, lng], [j.lat, j.lng])
            const key = `${v.id}-${j.id}`
            const lastZone = zoneMemory.current[key] || 'none'
            let zone = 'none'
            if (distM <= URGENT_RADIUS_M) zone = 'urgent'
            else if (distM <= ALERT_RADIUS_M) zone = 'alert'

            if (zone !== lastZone) {
              if (zone === 'alert' || zone === 'urgent') {
                onAlert({
                  level: zone,
                  vehicleId: v.id,
                  vehicleType: v.type,
                  reg: v.reg,
                  junctionId: j.id,
                  junctionName: j.name,
                  distance: Math.round(distM),
                  eta: etaMinutes(distM / 1000),
                  direction: directionLabel(from, to)
                })
              } else if (lastZone === 'alert' || lastZone === 'urgent') {
                onAlert({
                  level: 'cleared',
                  vehicleId: v.id,
                  vehicleType: v.type,
                  reg: v.reg,
                  junctionId: j.id,
                  junctionName: j.name,
                  distance: Math.round(distM),
                  eta: 0,
                  direction: directionLabel(from, to)
                })
              }
              zoneMemory.current[key] = zone
            }
          })

          return { ...v, lat, lng, progress, segmentIndex }
        })
      )
    }, TICK_MS)

    return () => clearInterval(interval)
  }, [running, setVehicles, onAlert])
}

// Picks the best available vehicle of the right type for an incident type,
// ranked by straight-line distance. Returns a sorted table the dispatcher
// dashboard can render, with the top result flagged `best`.
export function rankVehiclesForIncident(vehicles, incident) {
  const wantsType = incident.type === 'Fire' ? 'fire' : 'ambulance'
  const candidates = vehicles.filter(
    (v) => v.type === wantsType && v.status === 'available'
  )
  const ranked = candidates
    .map((v) => ({
      ...v,
      distanceKm: haversineKm([v.lat, v.lng], incident.location)
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)

  return ranked.map((v, i) => ({ ...v, best: i === 0 }))
}
