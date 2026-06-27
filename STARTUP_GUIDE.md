# 🚀 AItron Startup Checklist

## Prerequisites (Do First - REQUIRED)

### ✅ Step 1: Fix Node.js Installation
- [ ] Uninstall Node.js from Windows Settings
- [ ] Delete any node files from G:\ drive
- [ ] Download Node.js LTS from https://nodejs.org
- [ ] Install to: `C:\Program Files\nodejs\` (default)
- [ ] CHECK: "Automatically install necessary tools"
- [ ] Restart your computer
- [ ] Verify: Open new terminal and run:
  ```powershell
  node --version
  npm --version
  ```

### ✅ Step 2: Install PostgreSQL 
- [ ] Download from: https://www.postgresql.org/download/windows/
- [ ] Run installer, set password to: `robotix`
- [ ] Port: 5432 (default)
- [ ] Install pgAdmin (included)
- [ ] After install, open pgAdmin or SQL Shell and run:
  ```sql
  CREATE USER robotix WITH ENCRYPTED PASSWORD 'robotix';
  CREATE DATABASE robotixfunnel;
  GRANT ALL PRIVILEGES ON DATABASE robotixfunnel TO robotix;
  ```
- [ ] Verify connection works

### ✅ Step 3: Seed Database
Once PostgreSQL is set up and running:
```powershell
cd g:\AItron\backend-v2
npm install
npm run db:seed
```

## Launch Services

Once Steps 1-3 complete, run:

### Option A: All at once
```powershell
cd g:\AItron
.\start-all-fixed.ps1
```

### Option B: Manually (in separate terminals)
```powershell
# Terminal 1 - Backend
cd g:\AItron\backend-v2
npm run dev

# Terminal 2 - Frontend  
cd g:\AItron\frontend
npm run dev

# Terminal 3 - Admin
cd g:\AItron\Admin01
npm run dev

# Terminal 4 - Warehouse
cd g:\AItron\warehouse-orchestrator
npm run dev
```

## Check Services Are Running

- Frontend: http://localhost:8000
- Admin:    http://localhost:3001
- Backend:  http://localhost:9000
- Warehouse: http://localhost:4000

## Troubleshooting

| Error | Solution |
|-------|----------|
| "npm not found" | Reinstall Node.js in C:\Program Files\nodejs\ |
| Backend won't start | Verify PostgreSQL is running and database exists |
| "Cannot connect to database" | Check robotix user and robotixfunnel database created |
| Frontend 404 | Wait 20 seconds for dev server to compile, then refresh |
| EADDRINUSE on port | Another service using that port. Kill process or change port. |

## Notes
- Frontend takes longest to compile on first run (20-30 seconds)
- Backend needs PostgreSQL running FIRST
- All 4 services must run for full functionality
- Admin and Frontend will connect to Backend on port 9000
