"use client"

import { useState, useEffect } from "react"

const WAREHOUSE_URL = "http://localhost:4000"

export default function WarehousePage() {
  const [robots, setRobots] = useState<any[]>([])
  const [zones, setZones] = useState<any[]>([])
  const [demoResult, setDemoResult] = useState<string>("")
  const [copilotInput, setCopilotInput] = useState("")
  const [copilotResponse, setCopilotResponse] = useState("")
  const [copilotLoading, setCopilotLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${WAREHOUSE_URL}/api/state`)
        if (res.ok) {
          const data = await res.json()
          setRobots(data.robots || [])
          setZones(data.zones || [])
        }
      } catch { }
    }
    fetchData()
    const interval = setInterval(fetchData, 2000)
    return () => clearInterval(interval)
  }, [])

  const triggerDemoOrder = async () => {
    try {
      const res = await fetch(`${WAREHOUSE_URL}/api/demo-order`, { method: "POST" })
      const data = await res.json()
      setDemoResult(`✅ Order ${data.task?.orderNumber || "created"} dispatched!`)
      setTimeout(() => setDemoResult(""), 4000)
    } catch {
      setDemoResult("❌ Failed :is the warehouse running?")
    }
  }

  const askCopilot = async () => {
    if (!copilotInput.trim()) return
    setCopilotLoading(true)
    try {
      const res = await fetch(`${WAREHOUSE_URL}/api/ai/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: copilotInput }),
      })
      const data = await res.json()
      setCopilotResponse(data.response || data.answer || JSON.stringify(data))
    } catch {
      setCopilotResponse("Failed to reach AI copilot")
    } finally {
      setCopilotLoading(false)
    }
  }

  const statusEmoji: Record<string, string> = {
    IDLE: "💤", CHARGING: "🔋", MOVING: "🚗", PICKING: "📦", CARRYING: "🏋️", PACKING: "📦",
  }

  return (
    <div style={{ maxWidth: "1400px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Warehouse Control
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            Digital twin robot fleet management & AI copilot
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn-primary" onClick={triggerDemoOrder}>
            🚀 Demo Order
          </button>
          <a
            href="http://localhost:4000"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "8px",
              border: "1px solid #2d2d44",
              background: "#1a1a2e",
              color: "#e2e8f0",
              fontSize: "0.875rem",
              fontWeight: 600,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            🌐 3D Dashboard
          </a>
        </div>
      </div>

      {demoResult && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "8px", background: demoResult.includes("✅") ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)", color: demoResult.includes("✅") ? "#4ade80" : "#f87171", fontSize: "0.875rem", marginBottom: "1.5rem", border: "1px solid", borderColor: demoResult.includes("✅") ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)" }}>
          {demoResult}
        </div>
      )}

      {/* Robot Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {robots.map((robot) => (
          <div key={robot.id} className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "12px",
                background: "linear-gradient(135deg, #6366f122, #8b5cf622)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem",
                border: "1px solid #6366f144",
              }}>
                {statusEmoji[robot.status] || "🤖"}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>{robot.name}</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                  Status: {robot.status}
                </div>
              </div>
            </div>

            {/* Battery Bar */}
            <div style={{ marginBottom: "0.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "0.25rem" }}>
                <span style={{ color: "#94a3b8" }}>Battery</span>
                <span style={{ color: robot.battery > 50 ? "#4ade80" : robot.battery > 20 ? "#fbbf24" : "#f87171", fontWeight: 600 }}>
                  {Math.round(robot.battery)}%
                </span>
              </div>
              <div style={{ height: "6px", background: "#2d2d44", borderRadius: "3px", overflow: "hidden" }}>
                <div style={{
                  width: `${robot.battery}%`,
                  height: "100%",
                  borderRadius: "3px",
                  background: robot.battery > 50 ? "linear-gradient(90deg, #22c55e, #4ade80)" : robot.battery > 20 ? "linear-gradient(90deg, #f59e0b, #fbbf24)" : "linear-gradient(90deg, #ef4444, #f87171)",
                  transition: "width 0.5s ease",
                }} />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "#94a3b8" }}>
              <span>📍 ({robot.position.x}, {robot.position.y})</span>
              <span>📦 {robot.itemsCarried?.length || 0} items</span>
            </div>
          </div>
        ))}
        {robots.length === 0 && (
          <div style={{ gridColumn: "1 / -1", color: "#64748b", textAlign: "center", padding: "3rem", background: "#1a1a2e", borderRadius: "12px", border: "1px solid #2d2d44" }}>
            Connect to warehouse orchestrator at localhost:4000
          </div>
        )}
      </div>

      {/* AI Copilot */}
      <div style={{ background: "#1a1a2e", border: "1px solid #2d2d44", borderRadius: "12px", padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          🧠 AI Copilot (Grok Powered)
        </h2>
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
          <input
            className="input-field"
            placeholder="Ask about warehouse performance, robot status, optimizations..."
            value={copilotInput}
            onChange={(e) => setCopilotInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askCopilot()}
          />
          <button className="btn-primary" onClick={askCopilot} disabled={copilotLoading}>
            {copilotLoading ? "..." : "Ask"}
          </button>
        </div>
        {copilotResponse && (
          <div style={{ background: "#16213e", borderRadius: "8px", padding: "1rem", fontSize: "0.875rem", lineHeight: 1.6, color: "#e2e8f0", border: "1px solid #2d2d44", whiteSpace: "pre-wrap" }}>
            {copilotResponse}
          </div>
        )}
      </div>
    </div>
  )
}
