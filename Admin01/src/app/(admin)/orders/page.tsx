"use client"

import { useState } from "react"

const mockOrders = [
  { id: "ORD-2F8A1", customer: "Ion Popescu", items: 3, total: "$127.50", status: "COMPLETED", date: "2026-05-13" },
  { id: "ORD-3C9B2", customer: "Maria Ionescu", items: 1, total: "$49.99", status: "PICKING", date: "2026-05-13" },
  { id: "ORD-4D0C3", customer: "Alex Marin", items: 5, total: "$312.00", status: "PACKING", date: "2026-05-13" },
  { id: "ORD-5E1D4", customer: "Elena Vasile", items: 2, total: "$89.90", status: "SHIPPING", date: "2026-05-12" },
  { id: "ORD-6F2E5", customer: "Andrei Radu", items: 4, total: "$245.80", status: "QUEUED", date: "2026-05-12" },
  { id: "ORD-7G3F6", customer: "Diana Popa", items: 1, total: "$59.00", status: "COMPLETED", date: "2026-05-12" },
  { id: "ORD-8H4G7", customer: "Mihai Stan", items: 2, total: "$135.00", status: "COMPLETED", date: "2026-05-11" },
]

const statusStyle: Record<string, { bg: string; color: string }> = {
  COMPLETED: { bg: "rgba(34,197,94,0.15)", color: "#4ade80" },
  PICKING: { bg: "rgba(245,158,11,0.15)", color: "#fbbf24" },
  PACKING: { bg: "rgba(236,72,153,0.15)", color: "#f472b6" },
  SHIPPING: { bg: "rgba(59,130,246,0.15)", color: "#60a5fa" },
  QUEUED: { bg: "rgba(148,163,184,0.15)", color: "#94a3b8" },
}

export default function OrdersPage() {
  const [filter, setFilter] = useState("ALL")
  const filtered = filter === "ALL" ? mockOrders : mockOrders.filter((o) => o.status === filter)

  return (
    <div style={{ maxWidth: "1400px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Orders
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            Manage and track all warehouse orders
          </p>
        </div>
        <button className="btn-primary">+ New Order</button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {["ALL", "QUEUED", "PICKING", "PACKING", "SHIPPING", "COMPLETED"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "0.4rem 1rem",
              borderRadius: "8px",
              border: filter === f ? "1px solid #6366f1" : "1px solid #2d2d44",
              background: filter === f ? "rgba(99,102,241,0.15)" : "#1a1a2e",
              color: filter === f ? "#818cf8" : "#94a3b8",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => {
              const s = statusStyle[order.status] || statusStyle.QUEUED
              return (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600, color: "#818cf8" }}>{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.items}</td>
                  <td style={{ fontWeight: 600 }}>{order.total}</td>
                  <td>
                    <span style={{ display: "inline-block", padding: "0.2rem 0.6rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 600, background: s.bg, color: s.color }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ color: "#94a3b8" }}>{order.date}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
