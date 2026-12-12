import React from 'react'
import { useApp } from '../context/AppContext'
import { PoliceDisclaimerBanner } from './SimBanner'

const levelStyles = {
  alert: 'border-amber bg-amber/10',
  urgent: 'border-emergency bg-emergency/10 urgent-flash',
  cleared: 'border-safe bg-safe/10'
}

const levelLabel = { alert: 'ALERT · 500m', urgent: 'URGENT · 200m', cleared: 'CLEARED' }

export default function PoliceAlertFeed() {
  const { alerts } = useApp()

  return (
    <div className="space-y-3">
      <PoliceDisclaimerBanner />
      {alerts.length === 0 && (
        <p className="text-sm text-slate-500">No vehicles are currently near a junction. Start the demo to see alerts.</p>
      )}
      <div className="space-y-2">
        {alerts.map((a) => (
          <div key={a.id} className={`rounded-lg border-l-4 p-3 text-sm ${levelStyles[a.level]}`}>
            <div className="flex items-center justify-between font-semibold">
              <span>
                {a.vehicleId} ({a.vehicleType === 'fire' ? 'Fire engine' : 'Ambulance'})
              </span>
              <span>{levelLabel[a.level]}</span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {a.junctionName} · {a.direction} · {a.distance}m {a.level !== 'cleared' && `· ETA ~${a.eta} min`}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
