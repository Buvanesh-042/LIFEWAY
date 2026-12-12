import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, ROLES } from '../context/AppContext'
import MapView from '../components/MapView'
import SimulationControlPanel from '../components/SimulationControlPanel'
import IncidentReportForm from '../components/IncidentReportForm'
import VehicleAllocationTable from '../components/VehicleAllocationTable'
import CallerInfoPanel from '../components/CallerInfoPanel'
import PoliceAlertFeed from '../components/PoliceAlertFeed'
import { SimDataBadge } from '../components/SimBanner'
import OnboardingTour from '../components/OnboardingTour'

const AUTHORIZED_FOR_CALLER_INFO = [ROLES.ADMIN, ROLES.AMBULANCE, ROLES.FIRE, ROLES.HOSPITAL]

export default function Dashboard() {
  const { role, vehicles, incidents, junctions, hospitals } = useApp()
  const navigate = useNavigate()
  const [panelOpen, setPanelOpen] = useState(true)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedIncidentId, setSelectedIncidentId] = useState(null)

  if (!role) {
    navigate('/login')
    return null
  }

  const filteredVehicles = useMemo(
    () =>
      vehicles.filter(
        (v) => (typeFilter === 'all' || v.type === typeFilter) && (statusFilter === 'all' || v.status === statusFilter)
      ),
    [vehicles, typeFilter, statusFilter]
  )

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0] || null
  const isPublic = role === ROLES.PUBLIC
  const isPolice = role === ROLES.POLICE
  const isAdmin = role === ROLES.ADMIN

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col md:flex-row">
      <div className="relative flex-1">
        <MapView
          vehicles={filteredVehicles}
          showVehicles={!isPolice}
          showJunctions={isPolice || isAdmin}
          showHospitals={role === ROLES.HOSPITAL || isAdmin}
          junctions={junctions}
          hospitalsData={hospitals}
          incidents={incidents}
          onVehicleClick={() => {}}
        />
        <div className="absolute left-3 top-3 z-[400] flex flex-col gap-2">
          <SimDataBadge />
          {!isPolice && (
            <div className="flex gap-2 rounded-lg bg-white/95 p-2 text-xs shadow dark:bg-navy-light/95">
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded border border-slate-300 px-2 py-1 dark:border-white/20 dark:bg-navy">
                <option value="all">All vehicles</option>
                <option value="ambulance">Ambulance</option>
                <option value="fire">Fire engine</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded border border-slate-300 px-2 py-1 dark:border-white/20 dark:bg-navy">
                <option value="all">All status</option>
                <option value="available">Available</option>
                <option value="on duty">On duty</option>
              </select>
            </div>
          )}
        </div>
        <button
          onClick={() => setPanelOpen(!panelOpen)}
          className="absolute right-3 top-3 z-[400] rounded-md bg-navy px-3 py-1.5 text-xs font-semibold text-white shadow md:hidden"
        >
          {panelOpen ? 'Hide panel' : 'Show panel'}
        </button>
      </div>

      {panelOpen && (
        <aside className="w-full overflow-y-auto border-l border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-navy md:w-[380px]">
          <div className="mb-3 hidden items-center justify-between md:flex">
            <h2 className="font-display text-xl tracking-wide">{role}</h2>
            <button onClick={() => setPanelOpen(false)} className="text-xs text-slate-400 underline">
              Collapse
            </button>
          </div>

          <div className="space-y-4">
            {isPublic && <IncidentReportForm />}

            {isAdmin && <SimulationControlPanel />}

            {isPolice && <PoliceAlertFeed />}

            {!isPublic && !isPolice && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-light">
                <h3 className="mb-2 font-display text-lg tracking-wide">Incidents</h3>
                {incidents.length === 0 && <p className="text-sm text-slate-500">No incidents yet. Use the Simulation Control Panel on the Admin dashboard, or report one as the Public User.</p>}
                <div className="space-y-2">
                  {incidents.map((inc) => (
                    <button
                      key={inc.id}
                      onClick={() => setSelectedIncidentId(inc.id)}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${
                        selectedIncident?.id === inc.id ? 'border-emergency bg-emergency/5' : 'border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <span className="font-semibold">{inc.id}</span> — {inc.type} — {inc.status}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedIncident && isAdmin && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-light">
                <h3 className="mb-2 font-display text-lg tracking-wide">Nearest vehicle & personnel</h3>
                <VehicleAllocationTable incident={selectedIncident} />
              </div>
            )}

            {selectedIncident && AUTHORIZED_FOR_CALLER_INFO.includes(role) && (
              <CallerInfoPanel incident={selectedIncident} role={role} />
            )}
          </div>
        </aside>
      )}

      <OnboardingTour />
    </div>
  )
}
