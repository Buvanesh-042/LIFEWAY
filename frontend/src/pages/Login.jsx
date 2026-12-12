import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, ROLES } from '../context/AppContext'

const ROLE_INFO = [
  { role: ROLES.ADMIN, blurb: 'See every vehicle, incident and alert across the city.' },
  { role: ROLES.AMBULANCE, blurb: 'Track your assignment, route and nearest hospital.' },
  { role: ROLES.FIRE, blurb: 'Dispatch details and live location for your crew.' },
  { role: ROLES.POLICE, blurb: 'Junction-by-junction proximity alerts as vehicles approach.' },
  { role: ROLES.HOSPITAL, blurb: 'Incoming patient and ETA information for your facility.' }
]

export default function Login() {
  const { setRole } = useApp()
  const navigate = useNavigate()

  const loginAs = (role) => {
    setRole(role)
    navigate('/dashboard')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-3xl tracking-wide">Choose a role to demo</h1>
      <p className="mt-1 text-sm text-slate-500">
        This is a hackathon prototype — one click signs you in as any role. No real accounts or passwords.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {ROLE_INFO.map((r) => (
          <button
            key={r.role}
            onClick={() => loginAs(r.role)}
            className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-emergency hover:shadow-md dark:border-white/10 dark:bg-navy-light"
          >
            <p className="font-display text-xl tracking-wide">{r.role}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">{r.blurb}</p>
            <span className="mt-3 inline-block rounded-md bg-emergency px-3 py-1.5 text-xs font-semibold text-white">
              Demo login
            </span>
          </button>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-5 text-sm dark:border-white/20">
        <p className="font-semibold">{ROLES.PUBLIC}</p>
        <p className="mt-1 text-slate-500 dark:text-slate-300">No login needed — anyone can report an emergency.</p>
        <button
          onClick={() => loginAs(ROLES.PUBLIC)}
          className="mt-3 rounded-md border border-navy px-3 py-1.5 text-xs font-semibold text-navy dark:border-white dark:text-white"
        >
          Continue as Public User
        </button>
      </div>
    </div>
  )
}
