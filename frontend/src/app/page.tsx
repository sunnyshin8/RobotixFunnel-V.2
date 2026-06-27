import Link from "next/link"

export const metadata = {
  title: "RobotixFunnel | AI-Powered Robotised E-Commerce",
  description: "AI-powered warehouse robotics simulation with autonomous AGV robots, Grok Vision hazard detection, and real-time 3D digital twin.",
}

export default function HomePage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f2f5f7 0%, #ffffff 50%, #f2f5f7 100%)",
        color: "#2d3748",
        fontFamily: "var(--font-inter), Inter, system-ui, sans-serif",
      }}
    >
      {/* Hero Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          padding: "2rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: "absolute",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        />

        {/* Logo */}
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "24px",
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            marginBottom: "2rem",
            boxShadow: "8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff",
          }}
        >
          🤖
        </div>

        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: "1.5rem",
            background: "linear-gradient(135deg, #1e293b, #3b82f6, #8b5cf6, #1e293b)",
            backgroundSize: "200% 200%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          RobotixFunnel
        </h1>

        <p
          style={{
            fontSize: "1.25rem",
            color: "#718096",
            maxWidth: "600px",
            lineHeight: 1.6,
            marginBottom: "3rem",
          }}
        >
          AI-Powered Robotised E-Commerce with autonomous warehouse robots,
          Grok Vision hazard detection, and real-time 3D digital twin simulation.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
          <a
            href="http://localhost:4000"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.875rem 2rem",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
              color: "white",
              fontWeight: 700,
              fontSize: "1rem",
              textDecoration: "none",
              boxShadow: "0 4px 20px rgba(99, 102, 241, 0.2)",
              transition: "transform 0.2s, box-shadow 0.2s",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            🌐 3D Warehouse Dashboard
          </a>
          <Link
            href="/store"
            style={{
              padding: "0.875rem 2rem",
              borderRadius: "16px",
              background: "#ffffff",
              border: "1px solid #e6eaf0",
              color: "#2d3748",
              fontWeight: 600,
              fontSize: "1rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              boxShadow: "3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff",
            }}
          >
            🛒 Go to Store
          </Link>
          <a
            href="http://localhost:3001"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.875rem 2rem",
              borderRadius: "16px",
              background: "#ffffff",
              border: "1px solid #e6eaf0",
              color: "#2d3748",
              fontWeight: 600,
              fontSize: "1rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              boxShadow: "3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff",
            }}
          >
            📊 Admin Panel
          </a>
        </div>

        {/* Feature Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.5rem",
            maxWidth: "1000px",
            width: "100%",
            marginTop: "5rem",
          }}
        >
          {[
            { icon: "🤖", title: "4 AGV Robots", desc: "Autonomous fleet with A* pathfinding on a 60×40 grid" },
            { icon: "🧠", title: "Grok AI Vision", desc: "Real-time hazard detection and route optimization" },
            { icon: "📦", title: "Order Fulfillment", desc: "QUEUED → PICKING → PACKING → SHIPPING → DONE" },
            { icon: "🌐", title: "3D Digital Twin", desc: "Three.js WebGL warehouse visualization with WebSocket" },
          ].map((f, i) => (
            <div
              key={i}
              style={{
                background: "#ffffff",
                border: "1px solid #e6eaf0",
                borderRadius: "24px",
                padding: "1.5rem",
                textAlign: "left",
                transition: "border-color 0.3s, background 0.3s",
                boxShadow: "8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{f.icon}</div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem", color: "#2d3748" }}>{f.title}</h3>
              <p style={{ fontSize: "0.875rem", color: "#718096", lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Tech Stack */}
        <div style={{ marginTop: "4rem", color: "#718096", fontSize: "0.8rem" }}>
          Built with Next.js · Fastify · Grok (xAI) · Three.js · Socket.IO · PostgreSQL
        </div>
      </div>
    </div>
  )
}
