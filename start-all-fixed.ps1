# Fixed start-all.ps1 - uses system npm
$ROOT = $PSScriptRoot

Write-Host "Starting AItron Services..." -ForegroundColor Green
Write-Host "Make sure Node.js and PostgreSQL are installed!" -ForegroundColor Yellow

# Backend (port 9000) - REQUIRES PostgreSQL
Write-Host "Launching Backend (port 9000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\backend-v2'; npm run dev"
Start-Sleep -Seconds 2

# Frontend (port 8000)
Write-Host "Launching Frontend (port 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\frontend'; npm run dev"
Start-Sleep -Seconds 2

# Admin Panel (port 3001)
Write-Host "Launching Admin Panel (port 3001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\Admin01'; npm run dev"
Start-Sleep -Seconds 2

# Warehouse Orchestrator (port 4000)
Write-Host "Launching Warehouse Orchestrator (port 4000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT\warehouse-orchestrator'; npm run dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "All 4 services are starting!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs:" -ForegroundColor Yellow
Write-Host "  Frontend:  http://localhost:8000" -ForegroundColor Gray
Write-Host "  Admin:     http://localhost:3001" -ForegroundColor Gray
Write-Host "  Backend:   http://localhost:9000" -ForegroundColor Gray
Write-Host "  Warehouse: http://localhost:4000" -ForegroundColor Gray
Write-Host ""
Write-Host "Wait 10-15 seconds for all services to start..." -ForegroundColor Yellow
