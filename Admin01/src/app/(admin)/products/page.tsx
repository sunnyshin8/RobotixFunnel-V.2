"use client"

import { useState } from "react"

const mockProducts = [
  { id: "P001", name: "PNI Escort HP 8001L ASQ CB Radio", category: "CB Radios", stock: 24, price: "$89.99", status: "In Stock" },
  { id: "P002", name: "Camera IP PNI IP649 4MP WiFi", category: "Surveillance", stock: 15, price: "$129.00", status: "In Stock" },
  { id: "P003", name: "PNI SmartHome SM9W Smart Bulb", category: "Smart Home", stock: 45, price: "$12.99", status: "In Stock" },
  { id: "P004", name: "Antena CB PNI Extra 45 SWR 1.0", category: "Antennas", stock: 3, price: "$34.50", status: "Low Stock" },
  { id: "P005", name: "Midland Alan 48 Pro CB Radio", category: "CB Radios", stock: 0, price: "$159.00", status: "Out of Stock" },
  { id: "P006", name: "PNI House 400 WiFi Camera Kit", category: "Surveillance", stock: 8, price: "$249.00", status: "In Stock" },
  { id: "P007", name: "President TXMU667 PMR Radio", category: "PMR Radios", stock: 19, price: "$45.00", status: "In Stock" },
  { id: "P008", name: "Sirio Turbo 5000 CB Antenna", category: "Antennas", stock: 2, price: "$89.00", status: "Low Stock" },
]

const stockStyle: Record<string, { bg: string; color: string }> = {
  "In Stock": { bg: "rgba(34,197,94,0.15)", color: "#4ade80" },
  "Low Stock": { bg: "rgba(245,158,11,0.15)", color: "#fbbf24" },
  "Out of Stock": { bg: "rgba(239,68,68,0.15)", color: "#f87171" },
}

export default function ProductsPage() {
  const [search, setSearch] = useState("")
  const filtered = mockProducts.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: "1400px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Products
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            {mockProducts.length} products in catalog
          </p>
        </div>
        <button className="btn-primary">+ Add Product</button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: "1.5rem" }}>
        <input
          className="input-field"
          style={{ maxWidth: "400px" }}
          placeholder="Search products or categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
        {filtered.map((product) => {
          const s = stockStyle[product.status] || stockStyle["In Stock"]
          return (
            <div
              key={product.id}
              className="card animate-fade-in"
              style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "0.2rem 0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    background: "rgba(99,102,241,0.15)",
                    color: "#818cf8",
                  }}
                >
                  {product.category}
                </span>
                <span style={{ display: "inline-block", padding: "0.2rem 0.5rem", borderRadius: "6px", fontSize: "0.7rem", fontWeight: 600, background: s.bg, color: s.color }}>
                  {product.status}
                </span>
              </div>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem", lineHeight: 1.4 }}>
                {product.name}
              </h3>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#e2e8f0" }}>
                  {product.price}
                </span>
                <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                  📦 {product.stock} units
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
