"use client"

import { useState } from "react"

export default function SettingsPage() {
  const [backendUrl, setBackendUrl] = useState("http://localhost:9000")
  const [warehouseUrl, setWarehouseUrl] = useState("http://localhost:4000")
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div style={{ maxWidth: "800px" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "0.5rem" }}>
        Settings
      </h1>
      <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginBottom: "2rem" }}>
        Configure admin panel connections and preferences
      </p>

      {saved && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "8px", background: "rgba(34,197,94,0.15)", color: "#4ade80", fontSize: "0.875rem", marginBottom: "1.5rem", border: "1px solid rgba(34,197,94,0.3)" }}>
          ✅ Settings saved successfully
        </div>
      )}

      {/* API Connections */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>🔌 API Connections</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "#94a3b8", marginBottom: "0.4rem", fontWeight: 600 }}>
              Backend API URL
            </label>
            <input className="input-field" value={backendUrl} onChange={(e) => setBackendUrl(e.target.value)} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "#94a3b8", marginBottom: "0.4rem", fontWeight: 600 }}>
              Warehouse Orchestrator URL
            </label>
            <input className="input-field" value={warehouseUrl} onChange={(e) => setWarehouseUrl(e.target.value)} />
          </div>
        </div>
      </div>

      {/* System Info */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>ℹ️ System Info</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.875rem" }}>
          {[
            ["Platform", "AItron v2.0"],
            ["AI Engine", "Grok (xAI)"],
            ["Frontend", "localhost:8000"],
            ["Backend", "localhost:9000"],
            ["Admin", "localhost:3001"],
            ["Warehouse", "localhost:4000"],
          ].map(([label, value]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid #2d2d44" }}>
              <span style={{ color: "#94a3b8" }}>{label}</span>
              <span style={{ fontWeight: 600, color: "#e2e8f0" }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="btn-primary" onClick={handleSave}>
        Save Settings
      </button>
    </div>
  )
}
