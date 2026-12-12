import React from 'react'
import { useApp } from '../context/AppContext'

export function BackendStatusBadge({ className = '' }) {
  const { backendStatus } = useApp()

  if (backendStatus === 'checking') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300 ${className}`}>
        <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" /> Checking backend…
      </span>
    )
  }

  if (backendStatus === 'online') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-safe/15 px-3 py-1 text-xs font-semibold text-safe ${className}`}>
        <span className="h-2 w-2 rounded-full bg-safe" /> Live backend
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber ${className}`}>
      <span className="h-2 w-2 rounded-full bg-amber" /> Local simulation (backend offline)
    </span>
  )
}

export function SimDataBadge({ className = '' }) {
  return (
    <span className={`inline-block rounded-full bg-amber/20 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber ${className}`}>
      Simulated demo – sample data
    </span>
  )
}

export function PoliceDisclaimerBanner() {
  return (
    <div className="rounded-lg border border-emergency/30 bg-emergency/10 px-4 py-3 text-sm font-semibold text-emergency-dark dark:text-emergency">
      Notifications only. LIFEWAY does NOT control traffic signals — police remain in charge.
    </div>
  )
}
