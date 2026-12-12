import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { BackendStatusBadge } from './SimBanner'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/hospitals', label: 'Hospitals' },
  { to: '/risk-map', label: 'Risk Map' },
  { to: '/future', label: 'Future Scope' },
  { to: '/about', label: 'About' },
  { to: '/team', label: 'Team' }
]

export default function Navbar() {
  const { role, setRole, darkMode, setDarkMode, largeText, setLargeText } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const logout = () => {
    setRole(null)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-navy text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-bold tracking-wide text-white">
            LIFE<span className="text-emergency">WAY</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="opacity-85 hover:opacity-100 hover:text-amber">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <BackendStatusBadge className="hidden md:inline-flex" />
          <button
            onClick={() => setLargeText(!largeText)}
            className="hidden rounded-md border border-white/30 px-2 py-1 text-xs md:block"
            title="Toggle large text mode"
          >
            {largeText ? 'A- Normal text' : 'A+ Large text'}
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="hidden rounded-md border border-white/30 px-2 py-1 text-xs md:block"
            title="Toggle dark mode"
          >
            {darkMode ? '☀ Light' : '🌙 Dark'}
          </button>
          {role && (
            <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs md:inline">{role}</span>
          )}
          {role ? (
            <button onClick={logout} className="rounded-md bg-emergency px-3 py-1.5 text-sm font-semibold hover:bg-emergency-dark">
              Log out
            </button>
          ) : (
            <Link to="/login" className="rounded-md bg-emergency px-3 py-1.5 text-sm font-semibold hover:bg-emergency-dark">
              Login
            </Link>
          )}
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 bg-navy px-4 py-3 md:hidden">
          {NAV_LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-white/10">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
