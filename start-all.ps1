# start-all.ps1
$ROOT = $PSScriptRoot
$NPM = "C:\Users\asus\AppData\Roaming\npm\npm.cmd"

Write-Host "Starting AItron Services..." -ForegroundColor Green

# Backend (port 9000)
$cmd1 = "Set-Location `"$ROOT\backend-v2`"; & `"$NPM`" run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd1

# Frontend (port 8000)
$cmd2 = "Set-Location `"$ROOT\frontend`"; & `"$NPM`" run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd2

# Admin Panel (port 3001)
$cmd3 = "Set-Location `"$ROOT\Admin01`"; & `"$NPM`" run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd3

# Warehouse Orchestrator (port 4000)
$cmd4 = "Set-Location `"$ROOT\warehouse-orchestrator`"; & `"$NPM`" run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd4

Write-Host "All 4 services launched!" -ForegroundColor Cyan
Write-Host "Backend:9000 | Frontend:8000 | Admin:3001 | Warehouse:4000" -ForegroundColor Gray
