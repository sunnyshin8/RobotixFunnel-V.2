@echo off
echo Starting AItron Services...

echo Launching Backend (port 9000)...
start "AItron Backend" cmd /k "cd /d backend-v2 && npm run dev"

echo Launching Frontend (port 8000)...
start "AItron Frontend" cmd /k "cd /d frontend && npm run dev"

echo Launching Admin Panel (port 3001)...
start "AItron Admin" cmd /k "cd /d Admin01 && npm run dev"

echo Launching Warehouse Orchestrator (port 4000)...
start "AItron Warehouse" cmd /k "cd /d warehouse-orchestrator && npm run dev"

echo All services are launching!
echo   Frontend:  http://localhost:8000
echo   Admin:     http://localhost:3001
echo   Backend:   http://localhost:9000
echo   Warehouse: http://localhost:4000
pause
