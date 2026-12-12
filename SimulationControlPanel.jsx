import React from 'react'
import { useApp } from '../context/AppContext'

export default function SimulationControlPanel() {
  const { simStep, simSteps, startDemo, triggerAccident, resetSimulation } = useApp()

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-navy-light">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg tracking-wide">Simulation Control Panel</h3>
        <div className="flex gap-2">
          <button onClick={startDemo} className="rounded-md bg-safe px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90">
            Start Demo
          </button>
          <button onClick={triggerAccident} className="rounded-md bg-emergency px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90">
            Trigger Accident
          </button>
          <button onClick={resetSimulation} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50 dark:border-white/20 dark:hover:bg-white/10">
            Reset
          </button>
        </div>
      </div>

      <ol className="flex flex-wrap gap-2 text-xs">
        {simSteps.map((label, i) => {
          const stepNum = i + 1
          const active = simStep === stepNum
          const done = simStep > stepNum
          return (
            <li
              key={label}
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 ${
                done
                  ? 'border-safe bg-safe/10 text-safe'
                  : active
                  ? 'border-emergency bg-emergency/10 text-emergency-dark dark:text-emergency'
                  : 'border-slate-200 text-slate-400 dark:border-white/10 dark:text-slate-500'
              }`}
            >
              <span className="font-bold">{stepNum}.</span> {label}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
