import React, { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'

export default function VehicleAllocationTable({ incident }) {
  const { getNearestVehicles, assignVehicle, vehicles } = useApp()
  const [ranked, setRanked] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getNearestVehicles(incident)
      .then((result) => {
        if (!cancelled) setRanked(result)
      })
      .catch(() => {
        if (!cancelled) setRanked([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // Re-checks whenever vehicle positions/status change, so the table
    // stays live until the incident is assigned.
  }, [incident, vehicles, getNearestVehicles])

  if (loading) return <p className="text-sm text-slate-500">Finding nearby vehicles…</p>
  if (ranked.length === 0) {
    return <p className="text-sm text-slate-500">No available vehicles of the right type right now.</p>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-white/5">
          <tr>
            <th className="px-3 py-2">Vehicle</th>
            <th className="px-3 py-2">Distance</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Crew</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((v) => (
            <tr key={v.id} className="border-t border-slate-100 dark:border-white/5">
              <td className="px-3 py-2 font-medium">
                {v.id} {v.best && <span className="ml-1 rounded-full bg-safe/15 px-2 py-0.5 text-xs font-semibold text-safe">✓ Best</span>}
              </td>
              <td className="px-3 py-2">{v.distanceKm.toFixed(1)} km</td>
              <td className="px-3 py-2 capitalize">{v.status}</td>
              <td className="px-3 py-2">{v.crew}</td>
              <td className="px-3 py-2">
                {incident.status === 'Vehicle assigned' && incident.assignedVehicleId === v.id ? (
                  <span className="text-xs font-semibold text-safe">Assigned</span>
                ) : (
                  <button
                    onClick={() => assignVehicle(incident.id, v.id)}
                    disabled={incident.status === 'Vehicle assigned'}
                    className="rounded-md bg-navy px-3 py-1 text-xs font-semibold text-white hover:bg-navy-light disabled:opacity-40 dark:bg-white/10"
                  >
                    Assign
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
