# LIFEWAY repo organizer. Run from the repo root (the folder that contains README.md).
# Uses `git mv` so file history is kept. Safe to re-run: it skips files already moved.

$ErrorActionPreference = "Stop"

if (-not (Test-Path ".git")) { Write-Host "Run this inside your cloned LIFEWAY folder."; exit 1 }

function Move-Files($names, $dest) {
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    foreach ($n in $names) {
        $matches = Get-ChildItem -File | Where-Object { $_.Name -like $n }
        foreach ($f in $matches) {
            git mv -- "$($f.Name)" "$dest/$($f.Name)"
            Write-Host "  $($f.Name)  ->  $dest/"
        }
    }
}

# ---------- docs ----------
Move-Files @("LIFEWAY_Hackathon.pdf", "LIFEWAY-Every*") "docs"

# ---------- frontend root (Vite config files) ----------
Move-Files @("index.html", "package.json", "vite.config.js", "tailwind.config.js", "postcss.config.js") "frontend"
if (Test-Path "env.example") { git mv -- "env.example" "frontend/.env.example"; Write-Host "  env.example -> frontend/.env.example" }

# ---------- frontend/src ----------
Move-Files @("main.jsx", "App.jsx", "AppContext.jsx", "index.css") "frontend/src"

# pages (one per route)
Move-Files @("Home.jsx", "Login.jsx", "Dashboard.jsx", "Hospitals.jsx", "RiskMap.jsx", "FutureScope.jsx", "About.jsx", "Team.jsx") "frontend/src/pages"

# reusable components
Move-Files @("Navbar.jsx", "Footer.jsx", "MapView.jsx", "HospitalList.jsx", "IncidentReportForm.jsx",
             "VehicleAllocationTable.jsx", "CallerInfoPanel.jsx", "PoliceAlertFeed.jsx",
             "SimulationControlPanel.jsx", "SimBanner.jsx", "ToastStack.jsx", "OnboardingTour.jsx") "frontend/src/components"

Move-Files @("useSimulation.js") "frontend/src/hooks"
Move-Files @("geo.js") "frontend/src/utils"
Move-Files @("client.js") "frontend/src/api"
Move-Files @("hospitals.json", "vehicles.json", "junctions.json", "roadSegments.json") "frontend/src/data"

# ---------- backend ----------
Move-Files @("alerts.py", "health.py", "hospitals.py", "incidents.py", "simulate.py", "vehicles.py") "backend/routes"
Move-Files @("geo.py", "validation.py") "backend/utils"
# app.py, requirements.txt, store.py (if you have them elsewhere) are handled below

if (Test-Path "app.py")              { New-Item -ItemType Directory -Force backend | Out-Null; git mv -- app.py backend/app.py }
if (Test-Path "requirements.txt")    { New-Item -ItemType Directory -Force backend | Out-Null; git mv -- requirements.txt backend/requirements.txt }
if (Test-Path "store.py")            { New-Item -ItemType Directory -Force backend/models | Out-Null; git mv -- store.py backend/models/store.py }

# The two mis-named "_init_" files are empty. Remove them and create proper __init__.py files.
Get-ChildItem -File | Where-Object { $_.Name -like "_init_*" } | ForEach-Object { git rm -q -- "$($_.Name)"; Write-Host "  removed $($_.Name)" }
foreach ($d in @("backend/routes", "backend/utils", "backend/models")) {
    New-Item -ItemType Directory -Force -Path $d | Out-Null
    if (-not (Test-Path "$d/__init__.py")) { New-Item -ItemType File -Path "$d/__init__.py" | Out-Null }
}

# ---------- demo folder ----------
New-Item -ItemType Directory -Force -Path "demo/screenshots" | Out-Null
if (-not (Test-Path "demo/screenshots/.gitkeep")) { New-Item -ItemType File -Path "demo/screenshots/.gitkeep" | Out-Null }

# ---------- .gitignore ----------
if (-not (Test-Path ".gitignore")) {
@"
node_modules/
dist/
.env
__pycache__/
*.pyc
.venv/
"@ | Set-Content ".gitignore"
}

git add -A
Write-Host "`nDone. Files still in the root folder (check these by hand):"
Get-ChildItem -File | Where-Object { $_.Name -notin @("README.md", ".gitignore", "LICENSE", "organize.ps1") } | ForEach-Object { Write-Host "  $($_.Name)" }
Write-Host "`nNext:  git commit -m `"Organize repo structure`"   then   git push"
