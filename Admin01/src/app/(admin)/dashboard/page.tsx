"use client"

import { useState, useEffect } from "react"

interface WarehouseState {
  tick: number
  robots: { id: string; name: string; status: string; battery: number; position: { x: number; y: number }; itemsCarried: any[] }[]
  metrics: {
    totalOrders: number
    completedOrders: number
    activeOrders: number
    failedOrders: number
    avgFulfillmentTime: number
    robotUtilization: number
    itemsPickedPerHour: number
    totalProductsInStock: number
  }
  tasks: { id: string; orderNumber: string; status: string; items: any[] }[]
  actionLog: { id: string; robotName: string; message: string; icon: string; timestamp: number }[]
}

const WAREHOUSE_URL = "http://localhost:4000"

export default function DashboardPage() {
  const [state, setState] = useState<WarehouseState | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>("")

  const fetchState = async () => {
    try {
      const res = await fetch(`${WAREHOUSE_URL}/api/state`)
      if (res.ok) {
        const data = await res.json()
        setState(data)
        setLastUpdated(new Date().toLocaleTimeString())
      }
    } catch {
      // Warehouse might not be running
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchState()
    const interval = setInterval(fetchState, 2000)
    return () => clearInterval(interval)
  }, [])

  const metrics = state?.metrics
  const robots = state?.robots || []
  const logs = state?.actionLog?.slice(-8).reverse() || []

  const statCards = [
    { label: "Total Orders", value: metrics?.totalOrders ?? 0, icon: "📦", color: "#6366f1" },
    { label: "Completed", value: metrics?.completedOrders ?? 0, icon: "✅", color: "#22c55e" },
    { label: "Active", value: metrics?.activeOrders ?? 0, icon: "⚡", color: "#f59e0b" },
    { label: "Fulfillment Time", value: `${metrics?.avgFulfillmentTime ?? 0}s`, icon: "⏱️", color: "#3b82f6" },
    { label: "Robot Utilization", value: `${metrics?.robotUtilization ?? 0}%`, icon: "🤖", color: "#8b5cf6" },
    { label: "Items/Hour", value: metrics?.itemsPickedPerHour ?? 0, icon: "📈", color: "#ec4899" },
  ]

  const statusColors: Record<string, string> = {
    IDLE: "#94a3b8",
    CHARGING: "#22c55e",
    MOVING: "#3b82f6",
    PICKING: "#f59e0b",
    CARRYING: "#8b5cf6",
    PACKING: "#ec4899",
  }

  return (
    <div style={{ maxWidth: "1400px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Dashboard
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            Real-time warehouse operations overview
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: state ? "#22c55e" : "#ef4444", boxShadow: state ? "0 0 8px rgba(34,197,94,0.5)" : "0 0 8px rgba(239,68,68,0.5)" }} />
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
            {state ? `Live · Tick ${state.tick}` : "Disconnected"}{lastUpdated && ` · ${lastUpdated}`}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {statCards.map((card, i) => (
          <div
            key={i}
            className="animate-fade-in"
            style={{
              background: "#1a1a2e",
              border: "1px solid #2d2d44",
              borderRadius: "12px",
              padding: "1.25rem",
              position: "relative",
              overflow: "hidden",
              animationDelay: `${i * 0.05}s`,
            }}
          >
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: `linear-gradient(90deg, ${card.color}, transparent)` }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
                  {card.label}
                </div>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#e2e8f0" }}>
                  {loading ? "—" : card.value}
                </div>
              </div>
              <span style={{ fontSize: "1.5rem" }}>{card.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* Robot Fleet Status */}
        <div style={{ background: "#1a1a2e", border: "1px solid #2d2d44", borderRadius: "12px", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            🤖 Robot Fleet
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {robots.map((robot) => (
              <div
                key={robot.id}
                style={{
                  background: "#16213e",
                  borderRadius: "10px",
                  padding: "1rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1px solid #2d2d44",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      background: `linear-gradient(135deg, ${statusColors[robot.status] || "#6366f1"}33, ${statusColors[robot.status] || "#6366f1"}11)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1rem",
                      border: `1px solid ${statusColors[robot.status] || "#6366f1"}55`,
                    }}
                  >
                    🤖
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{robot.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                      ({robot.position.x}, {robot.position.y})
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "0.15rem 0.5rem",
                      borderRadius: "6px",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      background: `${statusColors[robot.status] || "#6366f1"}22`,
                      color: statusColors[robot.status] || "#6366f1",
                    }}
                  >
                    {robot.status}
                  </span>
                  <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                    🔋 {Math.round(robot.battery)}%
                  </div>
                </div>
              </div>
            ))}
            {robots.length === 0 && (
              <div style={{ color: "#64748b", fontSize: "0.875rem", textAlign: "center", padding: "2rem" }}>
                {loading ? "Loading fleet data..." : "Warehouse orchestrator not connected"}
              </div>
            )}
          </div>
        </div>

        {/* Activity Log */}
        <div style={{ background: "#1a1a2e", border: "1px solid #2d2d44", borderRadius: "12px", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            📋 Activity Log
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {logs.map((log) => (
              <div
                key={log.id}
                style={{
                  background: "#16213e",
                  borderRadius: "8px",
                  padding: "0.75rem 1rem",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.75rem",
                  fontSize: "0.8rem",
                  border: "1px solid #2d2d44",
                }}
              >
                <span style={{ fontSize: "1rem" }}>{log.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#e2e8f0" }}>{log.message}</div>
                  <div style={{ color: "#64748b", fontSize: "0.7rem", marginTop: "0.2rem" }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div style={{ color: "#64748b", fontSize: "0.875rem", textAlign: "center", padding: "2rem" }}>
                No activity yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
