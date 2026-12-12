import React from 'react'
import HospitalList from '../components/HospitalList'
import MapView from '../components/MapView'
import { SimDataBadge } from '../components/SimBanner'
import { useApp } from '../context/AppContext'

export default function Hospitals() {
  const { hospitals } = useApp()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-3xl tracking-wide">Nearby Hospital Finder</h1>
        <SimDataBadge />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <HospitalList />
        <div className="h-[420px] lg:h-auto">
          <MapView showVehicles={false} showHospitals hospitalsData={hospitals} height="100%" />
        </div>
      </div>
    </div>
  )
}
