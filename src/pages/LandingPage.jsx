import { useState } from "react";
import "./LandingPage.css";

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  delay: Math.random() * 6,
  duration: 6 + Math.random() * 8,
  size: 2 + Math.random() * 3,
  opacity: 0.15 + Math.random() * 0.35,
}));

export default function LandingPage({ onAdminLogin, onFranchiseLogin }) {
  const [franchiseHover, setFranchiseHover] = useState(false);

  return (
    <div className="landing-page">
      <div className="grid-overlay" />

      {PARTICLES.map((p) => (
        <div key={p.id} className="particle"
          style={{
            left: `${p.left}%`,
            "--size": `${p.size}px`,
            "--duration": `${p.duration}s`,
            "--delay": `${p.delay}s`,
            background: p.id % 3 === 0 
              ? `rgba(250, 192, 0, ${p.opacity})`
              : `rgba(0, 180, 255, ${p.opacity})`,
          }} />
      ))}

      <div className="gradient-line top" />

      <div className="content">
        <div className="badge-icon badge-reveal">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="12" stroke="#fac000" strokeWidth="1.5" strokeDasharray="4 2" />
            <path d="M10 22L22 10" stroke="#00b4ff" strokeWidth="2" strokeLinecap="round"/>
            <path d="M14 10L22 18" stroke="#fac000" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="10" cy="22" r="2.5" fill="#fac000" />
          </svg>
        </div>

        <h1 className="title-glow">
          CRICKET<br />AUCTION<br />ARENA
        </h1>

        <p className="tagline tagline-reveal">
          Where strategy meets bidding
        </p>

        <div className="divider tagline-reveal">
          <div className="divider-line" />
          <div className="divider-dot" />
          <div className="divider-line" />
        </div>

        <div className="buttons btn-reveal">
          <button
            onClick={onAdminLogin}
            className="btn-admin"
          >
            🔐 Admin Login
          </button>
          <button
            onClick={onFranchiseLogin}
            className="btn-franchise"
            style={{ color: franchiseHover ? "#fff" : "rgba(0,180,255,0.9)" }}
            onMouseEnter={() => setFranchiseHover(true)}
            onMouseLeave={() => setFranchiseHover(false)}
          >
            🏏 Franchise Login
          </button>
        </div>

        <div className="badge-status badge-reveal">
          <span className="status-item">
            <span className="dot-pulse" />
            LIVE
          </span>
          <span className="separator">•</span>
          <span>COMPETITIVE</span>
          <span className="separator">•</span>
          <span>REAL-TIME</span>
        </div>
      </div>

      <div className="gradient-line bottom" />

      <div className="corner-markers">
        {[0, 90, 180, 270].map((rot) => (
          <div key={rot} className="corner" style={{ transform: `rotate(${rot}deg)` }} />
        ))}
      </div>
    </div>
  );
}
