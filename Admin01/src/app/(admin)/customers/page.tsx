"use client"

const mockCustomers = [
  { id: "C001", name: "Ion Popescu", email: "ion.popescu@email.com", orders: 12, spent: "$1,245.00", joined: "2026-01-15" },
  { id: "C002", name: "Maria Ionescu", email: "maria.ionescu@email.com", orders: 8, spent: "$689.50", joined: "2026-02-03" },
  { id: "C003", name: "Alex Marin", email: "alex.marin@email.com", orders: 23, spent: "$3,120.00", joined: "2025-11-20" },
  { id: "C004", name: "Elena Vasile", email: "elena.vasile@email.com", orders: 5, spent: "$345.80", joined: "2026-03-10" },
  { id: "C005", name: "Andrei Radu", email: "andrei.radu@email.com", orders: 17, spent: "$2,456.90", joined: "2025-12-01" },
  { id: "C006", name: "Diana Popa", email: "diana.popa@email.com", orders: 3, spent: "$159.00", joined: "2026-04-22" },
]

export default function CustomersPage() {
  return (
    <div style={{ maxWidth: "1400px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Customers
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            {mockCustomers.length} registered customers
          </p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {mockCustomers.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "8px",
                      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 700, fontSize: "0.8rem",
                    }}>
                      {c.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                  </div>
                </td>
                <td style={{ color: "#94a3b8" }}>{c.email}</td>
                <td>{c.orders}</td>
                <td style={{ fontWeight: 600, color: "#4ade80" }}>{c.spent}</td>
                <td style={{ color: "#94a3b8" }}>{c.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
