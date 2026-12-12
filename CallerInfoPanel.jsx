import React from 'react'
import { SimDataBadge } from './SimBanner'

export default function CallerInfoPanel({ incident, role }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-navy-light">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="font-display text-lg tracking-wide">Incident {incident.id}</h4>
        <SimDataBadge />
      </div>
      <dl className="grid grid-cols-2 gap-y-1 text-sm">
        <dt className="text-slate-500">Role</dt>
        <dd>{role}</dd>
        <dt className="text-slate-500">Type</dt>
        <dd>{incident.type}</dd>
        <dt className="text-slate-500">Caller</dt>
        <dd>{incident.caller} (sample)</dd>
        <dt className="text-slate-500">Status</dt>
        <dd className="font-medium">{incident.status}</dd>
      </dl>
      <div className="mt-3 flex gap-2">
        <button className="flex-1 rounded-md bg-navy py-2 text-sm font-semibold text-white dark:bg-white/10">Call Caller</button>
        <button className="flex-1 rounded-md border border-slate-300 py-2 text-sm font-semibold dark:border-white/20">View on Map</button>
      </div>
    </div>
  )
}
