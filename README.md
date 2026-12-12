# LIFEWAY

**AI-Powered Emergency Vehicle Tracking and Smart Traffic Management System**
*Every Second Matters. Every Life Counts.*

> ⚠️ **Student hackathon prototype.** All data (vehicles, hospitals, callers, junctions, road risk) is simulated. No real GPS, no real backend, no real personal data. Labelled throughout the UI as "Simulated demo – sample data."

LIFEWAY is one web platform that connects emergency vehicles, hospitals, fire & rescue, traffic police and the public during an emergency — built so a dispatcher can see an incident, assign the nearest vehicle, find the right hospital, and warn traffic police as the vehicle approaches each junction, all in a couple of clicks.

## Repository layout

```
lifeway/
├── README.md              You are here
├── docs/
│   └── LIFEWAY_Hackathon.pdf   Pitch deck
├── frontend/               React + Vite + Tailwind + Leaflet app (the demo)
│   └── (HTML/CSS/JS or React files)
├── backend/                 Placeholder for a future Flask/Node.js backend
│   └── (Flask/Node.js files)
├── demo/
│   └── screenshots/ or demo-video-link.md
└── LICENSE
```

## Tech stack

- **Frontend:** React + Vite + Tailwind CSS
- **Maps:** Leaflet + OpenStreetMap (no API key required)
- **Data:** local mock JSON files (`frontend/src/data/`) + an in-browser simulation engine (`frontend/src/hooks/useSimulation.js`)
- **Backend:** none required for the demo. The frontend is structured (one `AppContext`, clean data shapes) so a Flask or Node.js + Firebase backend can be dropped in later without a rewrite — see `backend/README.md`.

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build a static production bundle:

```bash
npm run build
npm run preview
```

## Roles (one-click demo login)

| Role | What they see |
|---|---|
| Admin / Dispatcher | Everything — map, incidents, nearest-vehicle table, simulation control panel |
| Ambulance Driver | Their assignment, route, nearest hospital, caller info |
| Fire & Rescue | Dispatch details and live location for their crew |
| Traffic Police | Junction-by-junction proximity alerts (500 m / 200 m / cleared) |
| Hospital Staff | Hospital-facing view of incoming incidents |
| Public User | No login — big "Report Emergency" button |

## 2-minute demo script

1. **Login** → open the Login page → click **Demo login** under **Admin / Dispatcher**.
2. On the Dashboard, open the **Simulation Control Panel** in the side panel and click **Start Demo**.
3. Watch the stepper at the top move through all 8 steps automatically:
   `Emergency reported → Location identified → Nearest vehicle selected → Tracking begins → Route & hospital identified → Police alerted → Police manage traffic → Vehicle reaches destination`.
4. Watch the map: the assigned ambulance animates along its route toward the incident and then the recommended hospital.
5. Switch role to **Traffic Police** (log out, demo login again) to see the **ALERT** (500 m) and **URGENT** (200 m, red flashing) cards fire as the same simulated vehicle nears a junction, followed by a green **CLEARED** notice.
6. Visit **Hospitals** to show facility filtering (Trauma / ICU / Blood bank / General emergency) and the **RECOMMENDED** tag.
7. Visit **Risk Map** to toggle the accident-risk layer (red/yellow/green road segments) on and off.
8. Visit **Future Scope** to show the "PROPOSED" cards and the sample response-time chart.
9. Close by pointing at the footer disclaimer: *"Student project proposal — benefits are expected, not yet measured; needs real-world testing."*

Alternatively, as a **Public User**, click **Report Emergency** yourself, then switch to **Admin / Dispatcher** to assign a vehicle to the incident you just created.

## Feature list (built in this prototype)

1. Live Vehicle Tracking Map (ambulance circle icons, fire-engine square icons, status badges, type/status filters)
2. Emergency Reporting (public, 2 clicks: type → location → submit)
3. Nearest Vehicle & Personnel Allocation (ranked table, "✓ Best" badge, one-click Assign)
4. Nearby Hospital Finder (distance, ETA, facility filters, RECOMMENDED tag, Call/Navigate buttons)
5. Accident-Prone Road Map (red/yellow/green segments, toggle layer, reason on hover/tap)
6. Emergency Caller Information Panel (authorized roles only, masked sample number)
7. Traffic Police Proximity Alerts (500 m ALERT, 200 m URGENT with flashing border, CLEARED notice, "notifications only" banner, 500 m alert-zone circles on the map)
8. Simulation Control Panel (Start Demo / Trigger Accident / Reset, live 8-step progress stepper)
9. Proposed Future Features page (6 "PROPOSED" cards + mock Response Analytics chart)

Plus: dark mode, large-text mode, toast notifications, collapsible side panel, 3-step onboarding tour, mobile-first responsive layout.

## Sample data

Chennai-like placeholder city layout: 6 ambulances (A-01…A-06), 2 fire engines (F-01, F-02), 5 hospitals with differing facilities, 6 junctions with police booths, and 10 road segments with risk levels. Registration numbers and names are placeholders (e.g. `TN-00-AB-1001`, `[Driver Name]`).

## Known limitations (by design, for the demo)

- Distances are straight-line (haversine), not routed road distance.
- The simulation engine runs entirely client-side; refreshing the page resets it.
- No authentication — "Demo login" is mock role selection only.
