export default function Navbar({ role, teamName, teamColor, budget, spent, onLogout }) {
  const remaining = budget - spent;

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        height: "60px",
        background: "rgba(2,9,18,0.92)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(250,192,0,0.2)",
        fontFamily: "var(--font-ui)",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 20 }}>🏏</span>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.3rem",
            letterSpacing: "0.1em",
            background: "linear-gradient(90deg, #fac000, #00b4ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          CRICKET AUCTION ARENA
        </span>
      </div>

      {/* Center info */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {role === "franchise" && (
          <>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "var(--text-dim)", textTransform: "uppercase" }}>Team</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: teamColor || "var(--gold)", letterSpacing: "0.1em" }}>{teamName}</div>
            </div>
            <div style={{ width: 1, height: 32, background: "var(--border)" }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "var(--text-dim)", textTransform: "uppercase" }}>Remaining</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: remaining < 1000 ? "#ef4444" : "#22c55e", letterSpacing: "0.05em" }}>
                ₹{(remaining / 100).toFixed(2)}Cr
              </div>
            </div>
          </>
        )}
        {role === "admin" && (
          <div
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "4px 12px", borderRadius: 6,
              background: "rgba(250,192,0,0.1)",
              border: "1px solid rgba(250,192,0,0.3)",
              fontSize: "0.75rem", fontWeight: 700,
              color: "var(--gold)", letterSpacing: "0.15em", textTransform: "uppercase",
            }}
          >
            🔐 Admin
          </div>
        )}
      </div>

      {/* Logout */}
      <button
        onClick={onLogout}
        style={{
          padding: "6px 18px",
          borderRadius: 6,
          border: "1px solid rgba(255,255,255,0.15)",
          background: "rgba(255,255,255,0.05)",
          color: "var(--text-dim)",
          fontFamily: "var(--font-ui)",
          fontSize: "0.8rem",
          fontWeight: 600,
          letterSpacing: "0.1em",
          cursor: "pointer",
          textTransform: "uppercase",
          transition: "all 0.2s",
        }}
        onMouseEnter={e => { e.target.style.borderColor = "rgba(250,192,0,0.5)"; e.target.style.color = "var(--gold)"; }}
        onMouseLeave={e => { e.target.style.borderColor = "rgba(255,255,255,0.15)"; e.target.style.color = "var(--text-dim)"; }}
      >
        Logout
      </button>
    </nav>
  );
}
