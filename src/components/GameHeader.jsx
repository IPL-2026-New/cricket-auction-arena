import { useState, useEffect } from "react";

/**
 * GAME HEADER WITH LOGO ANIMATION
 * Shows "Cricket Tycoon" title with hover effects and glow
 */
export default function GameHeader() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      style={{
        padding: "24px",
        textAlign: "center",
        background: "linear-gradient(135deg, rgba(250,192,0,0.08), rgba(0,180,255,0.08))",
        borderBottom: "1px solid var(--border)",
        marginBottom: "24px",
        borderRadius: "12px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        transform: isHovered ? "scale(1.02)" : "scale(1)",
        boxShadow: isHovered ? "0 0 30px rgba(250,192,0,0.2)" : "none",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ fontSize: "2.5rem", marginBottom: "8px" }}>🏏</div>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "2.2rem",
          letterSpacing: "0.15em",
          background: isHovered
            ? "linear-gradient(90deg, #fac000, #00b4ff, #fac000)"
            : "linear-gradient(90deg, #fac000, #00b4ff)",
          backgroundSize: isHovered ? "200% 200%" : "auto",
          animation: isHovered ? "gradient-shift 2s ease infinite" : "none",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          margin: 0,
        }}
      >
        CRICKET TYCOON
      </h1>
      <p
        style={{
          fontSize: "0.9rem",
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          marginTop: "8px",
          textTransform: "uppercase",
        }}
      >
        IPL Auction Simulator
      </p>
      <style>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}
