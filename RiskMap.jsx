import React, { useState } from 'react'
import MapView from '../components/MapView'
import { SimDataBadge } from '../components/SimBanner'
import { useApp } from '../context/AppContext'

export default function RiskMap() {
  const { roadSegments } = useApp()
  const [showRisk, setShowRisk] = useState(true)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-3xl tracking-wide">Accident-Prone Road Map</h1>
        <SimDataBadge />
      </div>

      <div className="mb-4 flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={showRisk} onChange={(e) => setShowRisk(e.target.checked)} />
          Show risk layer
        </label>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-emergency"></span> High</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-amber"></span> Moderate</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-safe"></span> Lower</span>
        </div>
      </div>

      <div className="h-[520px]">
        <MapView showVehicles={false} showRisk={showRisk} roadSegments={roadSegments} height="100%" />
      </div>
      <p className="mt-3 text-xs text-slate-500">Hover or tap a road segment for the reason behind its risk level (past accident count, congestion).</p>
    </div>
  )
}
