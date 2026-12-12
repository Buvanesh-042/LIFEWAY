// Small geo helpers for the simulation. All distances are "as the crow flies"
// (haversine), which is fine for a demo — a real build would use routed
// road distance from a maps/directions API.

const EARTH_RADIUS_KM = 6371

export function toRad(deg) {
  return (deg * Math.PI) / 180
}

// Distance in km between two [lat, lng] points.
export function haversineKm([lat1, lng1], [lat2, lng2]) {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_KM * c
}

export function metersBetween(p1, p2) {
  return haversineKm(p1, p2) * 1000
}

// Rough ETA in minutes assuming an average emergency-vehicle speed.
export function etaMinutes(km, speedKmh = 32) {
  return Math.max(1, Math.round((km / speedKmh) * 60))
}

// Linearly interpolate a point t% (0..1) of the way from a to b.
export function lerpPoint(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

export function formatDistance(km) {
  return `${km.toFixed(1)} km`
}
