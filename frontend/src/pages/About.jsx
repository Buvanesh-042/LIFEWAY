import React from 'react'

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl tracking-wide">About & Architecture</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        LIFEWAY is a student hackathon prototype. Every vehicle, incident, hospital and alert on this site is
        simulated locally in the browser — there is no real backend, and no real emergency data is involved.
      </p>

      <h2 className="mt-8 font-display text-2xl tracking-wide">How a real deployment would work</h2>
      <div className="mt-4 overflow-x-auto">
        <div className="flex min-w-max items-center gap-2 text-sm">
          {['Vehicle GPS', 'Backend', 'Database', 'Dashboards'].map((step, i, arr) => (
            <React.Fragment key={step}>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 font-medium shadow-sm dark:border-white/10 dark:bg-navy-light">
                {step}
              </div>
              {i < arr.length - 1 && <span className="text-slate-400">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <h2 className="mt-8 font-display text-2xl tracking-wide">Tech stack (this prototype)</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-300">
        <li>React + Vite + Tailwind CSS for the interface</li>
        <li>Leaflet + OpenStreetMap for maps (no API key required)</li>
        <li>Local mock data (JSON) and an in-browser simulation engine</li>
        <li>No backend required for the demo — structured so Flask/Node + Firebase can be added later</li>
      </ul>

      <p className="mt-8 rounded-lg border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber-900 dark:text-amber">
        Student project proposal — benefits are expected, not yet measured; needs real-world testing.
      </p>
    </div>
  )
}
