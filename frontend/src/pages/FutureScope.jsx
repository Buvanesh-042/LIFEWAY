import React from 'react'

const FEATURES = [
  { title: 'AI Fastest-Route Suggestion', body: 'ML-based route advice using live traffic data.' },
  { title: 'Public Approach Alerts', body: 'Warn nearby drivers when an emergency vehicle is approaching.' },
  { title: 'Hospital ICU / Trauma Availability', body: 'Show whether ICU or trauma care is currently free.' },
  { title: 'Road Blockage Alerts', body: 'Construction and blocked-road information shared in real time.' },
  { title: 'Patient Info Sharing', body: 'Ambulance crew sends basic patient details ahead to the hospital.' },
  { title: 'Response Analytics', body: 'Review response times and where delays happen most.' }
]

// A tiny inline bar chart — no chart library needed for a mock.
const SAMPLE_RESPONSE_TIMES = [8, 6, 9, 5, 7, 4, 6]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function FutureScope() {
  const max = Math.max(...SAMPLE_RESPONSE_TIMES)
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl tracking-wide">Proposed Future Features</h1>
      <p className="mt-1 text-sm text-slate-500">These are not built in this prototype — shown here as planned future scope.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-light">
            <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:text-amber">PROPOSED</span>
            <h3 className="mt-2 font-display text-lg tracking-wide">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{f.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-light">
        <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:text-amber">PROPOSED MOCK</span>
        <h3 className="mt-2 font-display text-lg tracking-wide">Response Analytics (sample chart)</h3>
        <div className="mt-4 flex items-end gap-3" style={{ height: 140 }}>
          {SAMPLE_RESPONSE_TIMES.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t bg-emergency/70" style={{ height: `${(v / max) * 100}%` }} />
              <span className="text-[11px] text-slate-500">{DAYS[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">Average response time (minutes) — sample data only.</p>
      </div>
    </div>
  )
}
