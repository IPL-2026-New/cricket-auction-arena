import { useEffect, useRef } from "react";

const RADIUS = 45;
const CIRC = 2 * Math.PI * RADIUS;

export default function Timer({ seconds, total = 30, running = true }) {
  const circleRef = useRef(null);
  const pct = seconds / total;
  const offset = CIRC * (1 - pct);

  const color = seconds <= 5 ? "#ef4444" : seconds <= 10 ? "#f97316" : "#fac000";

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = offset;
    }
  }, [offset]);

  return (
    <div style={{ position: "relative", width: 120, height: 120 }}>
      <svg width="120" height="120" style={{ transform: "rotate(-90deg)" }}>
        {/* Track */}
        <circle
          cx="60" cy="60" r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="6"
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx="60" cy="60" r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.9s linear, stroke 0.3s ease" }}
        />
      </svg>
      {/* Number */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-display)",
      }}>
        <div style={{
          fontSize: "2.2rem", lineHeight: 1, color,
          transition: "color 0.3s",
          animation: seconds <= 5 && running ? "pulse-dot 0.7s ease infinite" : "none",
        }}>
          {seconds}
        </div>
        <div style={{
          fontSize: "0.6rem", letterSpacing: "0.2em",
          color: "var(--text-dim)", fontFamily: "var(--font-ui)",
          textTransform: "uppercase", fontWeight: 600,
        }}>
          {running ? "secs" : "paused"}
        </div>
      </div>
    </div>
  );
}
