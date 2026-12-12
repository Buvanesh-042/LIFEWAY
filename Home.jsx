import React from 'react'
import { Link } from 'react-router-dom'

const STEPS = [
  { n: '01', title: 'Report', body: 'A public user reports an emergency in two taps — type, then location.' },
  { n: '02', title: 'Assign', body: 'The dispatcher sees the nearest vehicle and hospital instantly, and assigns with one click.' },
  { n: '03', title: 'Respond', body: 'Traffic police get a proximity alert as the vehicle nears their junction, so the road stays clear.' }
]

export default function Home() {
  return (
    <div>
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber">Smart City / Emergency Response</p>
          <h1 className="mt-3 font-display text-5xl font-bold tracking-wide sm:text-6xl">
            LIFE<span className="text-emergency">WAY</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-200">
            AI-powered emergency vehicle tracking and smart traffic management — connecting vehicles, hospitals and
            traffic police the moment a call comes in.
          </p>
          <p className="mt-2 italic text-amber">Every Second Matters. Every Life Counts.</p>
          <Link
            to="/login"
            className="mt-8 inline-block rounded-lg bg-emergency px-8 py-3 text-lg font-bold shadow-lg transition hover:bg-emergency-dark"
          >
            Launch Demo
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="font-display text-2xl tracking-wide">The problem</h2>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          Ambulances and fire engines get stuck in peak-hour traffic. Signals don't always give them priority.
          Drivers struggle to find the right hospital, and traffic police often don't know an emergency vehicle is
          approaching their junction until it's too late.
        </p>
      </section>

      <section className="bg-slate-100 py-14 dark:bg-white/5">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-display text-2xl tracking-wide">How it works</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-light">
                <span className="font-display text-3xl text-emergency">{s.n}</span>
                <h3 className="mt-2 font-display text-xl tracking-wide">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 text-center">
        <p className="rounded-lg border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber-900 dark:text-amber">
          All data in this prototype is simulated. This is a student project proposal — benefits are expected, not
          yet measured, and it needs real-world testing.
        </p>
      </section>
    </div>
  )
}
