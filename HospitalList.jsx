import React, { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'

const FACILITY_OPTIONS = ['Trauma', 'ICU', 'Blood bank', 'General emergency']
const DEFAULT_INCIDENT = [13.062, 80.235]

export default function HospitalList({ incidentLocation = DEFAULT_INCIDENT }) {
  const { getNearestHospitals } = useApp()
  const [filters, setFilters] = useState([])
  const [ranked, setRanked] = useState([])
  const [loading, setLoading] = useState(true)

  const toggleFilter = (f) => {
    setFilters((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]))
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getNearestHospitals(incidentLocation, filters)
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
  }, [incidentLocation, filters, getNearestHospitals])

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {FACILITY_OPTIONS.map((f) => (
          <button
            key={f}
            onClick={() => toggleFilter(f)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              filters.includes(f)
                ? 'border-navy bg-navy text-white dark:border-white dark:bg-white/20'
                : 'border-slate-300 text-slate-600 dark:border-white/20 dark:text-slate-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-slate-500">Finding nearby hospitals…</p>}
      {!loading && ranked.length === 0 && (
        <p className="text-sm text-slate-500">No hospitals match that combination of facilities.</p>
      )}

      <div className="space-y-3">
        {ranked.map((h) => (
          <div key={h.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-navy-light">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-display text-lg tracking-wide">{h.name}</h4>
                <p className="text-xs text-slate-500">{h.address}</p>
              </div>
              {h.recommended && (
                <span className="rounded-full bg-safe/15 px-2 py-0.5 text-xs font-semibold text-safe">RECOMMENDED</span>
              )}
            </div>
            <p className="mt-2 text-sm font-medium">
              {h.distanceKm.toFixed(1)} km | ~{h.eta} min
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{h.facilities.join(', ')} | Ph: {h.phone}</p>
            <div className="mt-3 flex gap-2">
              <button className="flex-1 rounded-md bg-navy py-1.5 text-sm font-semibold text-white dark:bg-white/10">Call</button>
              <button className="flex-1 rounded-md border border-slate-300 py-1.5 text-sm font-semibold dark:border-white/20">Navigate</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
