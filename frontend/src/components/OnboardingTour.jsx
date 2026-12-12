import React, { useState } from 'react'

const STEPS = [
  { title: '1. Watch the map', body: 'Ambulances and fire engines move in real time. Click a vehicle for its details.' },
  { title: '2. Follow an incident', body: 'New reports show up instantly with the nearest vehicle highlighted.' },
  { title: '3. Check the side panel', body: 'Hospitals, alerts and caller info live in the collapsible side panel.' }
]

export default function OnboardingTour() {
  const [step, setStep] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const s = STEPS[step]

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[92%] max-w-sm -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-navy-light">
      <p className="font-display text-base tracking-wide">{s.title}</p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.body}</p>
      <div className="mt-3 flex items-center justify-between">
        <button onClick={() => setDismissed(true)} className="text-xs text-slate-400 underline">
          Skip tour
        </button>
        <div className="flex gap-2">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="rounded-md border border-slate-300 px-3 py-1 text-xs dark:border-white/20">
              Back
            </button>
          )}
          <button
            onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : setDismissed(true))}
            className="rounded-md bg-emergency px-3 py-1 text-xs font-semibold text-white"
          >
            {step < STEPS.length - 1 ? 'Next' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  )
}
