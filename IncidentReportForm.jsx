import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const TYPES = ['Road accident', 'Fire', 'Medical']

// A small fixed set of sample locations so the public demo doesn't need a
// real geolocation permission — the user just picks a spot on the city map.
const SAMPLE_LOCATIONS = [
  { label: 'Anna Salai Junction', coords: [13.07, 80.245] },
  { label: 'Mount Road Flyover', coords: [13.056, 80.228] },
  { label: 'Nungambakkam Signal', coords: [13.043, 80.23] },
  { label: 'OMR Entry', coords: [13.082, 80.238] }
]

export default function IncidentReportForm({ onReported }) {
  const { reportEmergency } = useApp()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState(TYPES[0])
  const [location, setLocation] = useState(SAMPLE_LOCATIONS[0])
  const [submitted, setSubmitted] = useState(null)

  const submit = async () => {
    try {
      const incident = await reportEmergency(type, location.coords)
      setSubmitted(incident)
      onReported && onReported(incident)
    } catch (err) {
      // AppContext already surfaces a toast on failure; nothing else to do.
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-xl bg-emergency py-4 text-lg font-bold text-white shadow-lg transition hover:bg-emergency-dark active:scale-[0.99]"
      >
        🚨 Report Emergency
      </button>
    )
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-safe/40 bg-safe/10 p-4 text-sm">
        <p className="font-semibold text-safe">Incident {submitted.id} reported.</p>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          The nearest dispatcher has been notified. Stay where it is safe to do so.
        </p>
        <button
          onClick={() => {
            setSubmitted(null)
            setOpen(false)
          }}
          className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-white/20"
        >
          Report another
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-navy-light">
      <h3 className="mb-3 font-display text-xl tracking-wide">Report an emergency</h3>

      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Type</label>
      <div className="mb-3 flex gap-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              type === t ? 'bg-emergency text-white' : 'bg-slate-100 dark:bg-white/10'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Location</label>
      <select
        value={location.label}
        onChange={(e) => setLocation(SAMPLE_LOCATIONS.find((l) => l.label === e.target.value))}
        className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-white/20 dark:bg-navy"
      >
        {SAMPLE_LOCATIONS.map((l) => (
          <option key={l.label}>{l.label}</option>
        ))}
      </select>

      <div className="flex gap-2">
        <button onClick={submit} className="flex-1 rounded-md bg-emergency py-2 font-semibold text-white hover:bg-emergency-dark">
          Submit
        </button>
        <button onClick={() => setOpen(false)} className="rounded-md border border-slate-300 px-4 py-2 text-sm dark:border-white/20">
          Cancel
        </button>
      </div>
    </div>
  )
}
