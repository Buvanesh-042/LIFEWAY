import React from 'react'
import { MapContainer, TileLayer, CircleMarker, Circle, Polyline, Popup, Marker } from 'react-leaflet'
import L from 'leaflet'

const CENTER = [13.06, 80.24]

const riskColor = { high: '#E0352B', moderate: '#F5A623', low: '#2E9E5B' }

const squareIcon = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;background:${color};border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.2);"></div>`,
    iconSize: [14, 14]
  })

const pinIcon = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:12px;height:12px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.25);"></div>`,
    iconSize: [12, 12]
  })

// Purely presentational — every layer's data comes in as props, sourced
// from AppContext (which in turn comes from the backend when it's online,
// or the bundled JSON fallback when it's not). This component doesn't know
// or care which.
export default function MapView({
  vehicles = [],
  showVehicles = true,
  showJunctions = false,
  showRisk = false,
  showHospitals = false,
  incidents = [],
  junctions = [],
  roadSegments = [],
  hospitalsData = [],
  onVehicleClick,
  height = '100%'
}) {
  return (
    <div style={{ height, width: '100%' }} className="overflow-hidden rounded-xl">
      <MapContainer center={CENTER} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showRisk &&
          roadSegments.map((seg) => (
            <Polyline
              key={seg.id}
              positions={seg.coords}
              pathOptions={{ color: riskColor[seg.risk], weight: 6, opacity: 0.8 }}
            >
              <Popup>
                <strong>{seg.name}</strong>
                <br />
                Risk: {seg.risk}
                <br />
                {seg.reason}
              </Popup>
            </Polyline>
          ))}

        {showJunctions &&
          junctions.map((j) => (
            <React.Fragment key={j.id}>
              <Circle center={[j.lat, j.lng]} radius={500} pathOptions={{ color: '#0D1B3E', fillOpacity: 0.04, weight: 1, dashArray: '4 4' }} />
              <CircleMarker center={[j.lat, j.lng]} radius={6} pathOptions={{ color: '#0D1B3E', fillColor: '#0D1B3E', fillOpacity: 1 }}>
                <Popup>{j.name}</Popup>
              </CircleMarker>
            </React.Fragment>
          ))}

        {showHospitals &&
          hospitalsData.map((h) => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={pinIcon('#2E9E5B')}>
              <Popup>
                <strong>{h.name}</strong>
                <br />
                {h.address}
                <br />
                {h.facilities.join(', ')}
              </Popup>
            </Marker>
          ))}

        {showVehicles &&
          vehicles.map((v) =>
            v.type === 'fire' ? (
              <Marker
                key={v.id}
                position={[v.lat, v.lng]}
                icon={squareIcon(v.status === 'available' ? '#F5A623' : '#E0352B')}
                eventHandlers={{ click: () => onVehicleClick && onVehicleClick(v) }}
              >
                <Popup>
                  <strong>{v.id}</strong> — Fire engine
                  <br />
                  Status: {v.status}
                  <br />
                  Crew: {v.crew}
                </Popup>
              </Marker>
            ) : (
              <CircleMarker
                key={v.id}
                center={[v.lat, v.lng]}
                radius={7}
                pathOptions={{
                  color: 'white',
                  weight: 2,
                  fillColor: v.status === 'available' ? '#2E9E5B' : v.status === 'on duty' ? '#E0352B' : '#64748b',
                  fillOpacity: 1
                }}
                eventHandlers={{ click: () => onVehicleClick && onVehicleClick(v) }}
              >
                <Popup>
                  <strong>{v.id}</strong> — Ambulance
                  <br />
                  Status: {v.status}
                  <br />
                  Crew: {v.crew}
                </Popup>
              </CircleMarker>
            )
          )}

        {incidents.map((inc) => (
          <Marker key={inc.id} position={inc.location} icon={pinIcon('#E0352B')}>
            <Popup>
              <strong>{inc.id}</strong>
              <br />
              {inc.type}
              <br />
              Status: {inc.status}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
