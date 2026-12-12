import React from 'react'

const TEAM = [
  { name: 'Bhuvanesh', role: 'CSE' },
  { name: 'Parthasarathi', role: 'BME' },
  { name: 'Jaisakthi', role: 'VLSI' }
]

export default function Team() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl tracking-wide">Team & Contact</h1>
      <p className="mt-1 text-sm text-slate-500">KIT Institution of Technology — Hackspark</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {TEAM.map((m) => (
          <div key={m.name} className="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-white/10 dark:bg-navy-light">
            <div className="mx-auto mb-2 h-14 w-14 rounded-full bg-navy/10 dark:bg-white/10" />
            <p className="font-display text-lg tracking-wide">{m.name}</p>
            <p className="text-xs text-slate-500">{m.role}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-slate-500">
        Have feedback on LIFEWAY? Open an issue on the project's GitHub repository.
      </p>
    </div>
  )
}
