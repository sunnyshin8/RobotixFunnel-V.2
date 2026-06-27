import Sidebar from "@/components/sidebar"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main
        style={{
          marginLeft: "260px",
          flex: 1,
          padding: "2rem",
          background: "#0f0f23",
          minHeight: "100vh",
        }}
      >
        {children}
      </main>
    </div>
  )
}
