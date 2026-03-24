import { useState } from "react";
import { ADMIN_PASSWORD } from "../lib/api.js";
import { GLOBAL_STYLES } from "../lib/theme.js";

export default function AdminLogin({ onLogin }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      if (pw === ADMIN_PASSWORD) {
        onLogin();
      } else {
        setError("Incorrect password. Try again.");
        setPw("");
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse 120% 80% at 50% 0%, #0a1628 0%, #050b14 55%, #000408 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-ui)",
        padding: 20,
      }}
    >
      <style>{GLOBAL_STYLES}</style>

      <div
        style={{
          width: "100%", maxWidth: 420,
          background: "rgba(10,22,40,0.9)",
          border: "1px solid rgba(250,192,0,0.25)",
          borderRadius: 20,
          padding: "40px 36px",
          boxShadow: "0 0 60px rgba(250,192,0,0.06), 0 24px 64px rgba(0,0,0,0.6)",
          animation: "fadeUp 0.5s ease both",
        }}
      >
        {/* Icon */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "rgba(250,192,0,0.1)",
            border: "1px solid rgba(250,192,0,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 16px",
          }}>
            🔐
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "2.2rem", letterSpacing: "0.1em",
            color: "var(--gold)", margin: 0,
          }}>
            ADMIN LOGIN
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--text-dim)", marginTop: 6, letterSpacing: "0.1em" }}>
            AUCTION CONTROL PANEL
          </p>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(250,192,0,0.3), transparent)", marginBottom: 28 }} />

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: "0.7rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
            Admin Password
          </label>
          <input
            type="password"
            value={pw}
            onChange={e => { setPw(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="Enter password"
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 10,
              border: `1px solid ${error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"}`,
              background: "rgba(255,255,255,0.04)",
              color: "var(--text)",
              fontFamily: "var(--font-ui)",
              fontSize: "1rem",
              outline: "none",
              transition: "border-color 0.2s",
              boxSizing: "border-box",
            }}
            onFocus={e => { e.target.style.borderColor = "rgba(250,192,0,0.5)"; }}
            onBlur={e => { e.target.style.borderColor = error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"; }}
          />
          {error && (
            <p style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: 6, letterSpacing: "0.05em" }}>⚠ {error}</p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !pw}
          style={{
            width: "100%",
            padding: "13px",
            borderRadius: 10,
            border: "none",
            background: !pw || loading
              ? "rgba(255,255,255,0.08)"
              : "linear-gradient(135deg, #d97706, #fac000)",
            color: !pw || loading ? "var(--text-dim)" : "#000",
            fontFamily: "var(--font-display)",
            fontSize: "1.15rem",
            letterSpacing: "0.15em",
            cursor: !pw || loading ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            boxShadow: pw && !loading ? "0 4px 24px rgba(250,192,0,0.3)" : "none",
          }}
          onMouseEnter={e => { if (pw && !loading) e.target.style.transform = "scale(1.02)"; }}
          onMouseLeave={e => { e.target.style.transform = ""; }}
        >
          {loading ? "VERIFYING..." : "ENTER ARENA"}
        </button>

        <p style={{ textAlign: "center", fontSize: "0.68rem", color: "var(--text-dim)", marginTop: 20, letterSpacing: "0.1em" }}>
          HINT: admin123
        </p>
      </div>
    </div>
  );
}
