import React from 'react'
import { useApp } from '../context/AppContext'

const toneStyles = {
  info: 'bg-navy text-white',
  success: 'bg-safe text-white',
  alert: 'bg-amber text-navy',
  urgent: 'bg-emergency text-white urgent-flash',
  cleared: 'bg-safe text-white'
}

export default function ToastStack() {
  const { toasts } = useApp()
  return (
    <div className="pointer-events-none fixed right-3 top-16 z-50 flex w-72 flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-in rounded-lg px-4 py-2 text-sm font-medium shadow-lg ${toneStyles[t.tone] || toneStyles.info}`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
