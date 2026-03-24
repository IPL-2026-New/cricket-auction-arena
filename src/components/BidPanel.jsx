import { useState } from "react";
import { fmt } from "../lib/api.js";

const QUICK_RAISES = [5, 10, 25, 50];

export default function BidPanel({ currentBid, currentLeader, myTeamId, myTeamShort, budget, spent, onBid, disabled = false }) {
  const [customAmt, setCustomAmt] = useState("");
  const remaining = budget - spent;
  const isLeading = currentLeader === myTeamId;

  const handleBid = (amount) => {
    const next = currentBid + amount;
    if (next > remaining) return;
    onBid(next);
  };

  const handleCustom = () => {
    const val = parseInt(customAmt);
    if (!val || val <= currentBid) return;
    if (val > remaining) return;
    onBid(val);
    setCustomAmt("");
  };

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 14,
        padding: "20px",
        fontFamily: "var(--font-ui)",
      }}
    >
      {/* Current bid display */}
      <div
        style={{
          textAlign: "center",
          padding: "16px",
          borderRadius: 10,
          background: isLeading ? "rgba(34,197,94,0.08)" : "rgba(250,192,0,0.06)",
          border: `1px solid ${isLeading ? "rgba(34,197,94,0.3)" : "rgba(250,192,0,0.2)"}`,
          marginBottom: 16,
          animation: "bid-flash 0.5s ease",
        }}
      >
        <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 4 }}>
          Current Bid
        </div>
        <div style={{
          fontFamily: "var(--font-display)",
          fontSize: "2.2rem",
          color: isLeading ? "#22c55e" : "var(--gold)",
          letterSpacing: "0.05em",
          lineHeight: 1,
        }}>
          {fmt(currentBid)}
        </div>
        {currentLeader && (
          <div style={{ fontSize: "0.7rem", color: "var(--text-dim)", marginTop: 6, fontWeight: 600 }}>
            {isLeading
              ? "✅ YOU ARE LEADING"
              : `⚡ ${currentLeader.toUpperCase()} IS LEADING`}
          </div>
        )}
      </div>

      {/* Budget info */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: "0.6rem", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Your Budget Left</div>
          <div style={{ fontSize: "0.95rem", fontWeight: 700, color: remaining < 200 ? "#ef4444" : "#22c55e" }}>{fmt(remaining)}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "0.6rem", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Next Min Bid</div>
          <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--blue)" }}>{fmt(currentBid + 5)}</div>
        </div>
      </div>

      {/* Quick raise buttons */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8 }}>Quick Raise</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
          {QUICK_RAISES.map((amt) => {
            const next = currentBid + amt;
            const canAfford = next <= remaining;
            return (
              <button
                key={amt}
                onClick={() => handleBid(amt)}
                disabled={disabled || !canAfford}
                style={{
                  padding: "8px 0",
                  borderRadius: 8,
                  border: `1px solid ${canAfford ? "rgba(250,192,0,0.4)" : "var(--border)"}`,
                  background: canAfford ? "rgba(250,192,0,0.08)" : "rgba(255,255,255,0.02)",
                  color: canAfford ? "var(--gold)" : "var(--text-dim)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: canAfford && !disabled ? "pointer" : "not-allowed",
                  transition: "all 0.15s",
                  letterSpacing: "0.05em",
                }}
                onMouseEnter={e => {
                  if (canAfford && !disabled) e.target.style.background = "rgba(250,192,0,0.18)";
                }}
                onMouseLeave={e => {
                  e.target.style.background = canAfford ? "rgba(250,192,0,0.08)" : "rgba(255,255,255,0.02)";
                }}
              >
                +{amt}L
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom amount */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <input
          type="number"
          placeholder="Custom (Lakhs)"
          value={customAmt}
          onChange={e => setCustomAmt(e.target.value)}
          disabled={disabled}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid var(--border)",
            background: "var(--surface2)",
            color: "var(--text)",
            fontFamily: "var(--font-ui)",
            fontSize: "0.85rem",
            outline: "none",
          }}
        />
        <button
          onClick={handleCustom}
          disabled={disabled || !customAmt}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "1px solid rgba(0,180,255,0.4)",
            background: "rgba(0,180,255,0.1)",
            color: "var(--blue)",
            fontFamily: "var(--font-ui)",
            fontSize: "0.8rem",
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.08em",
          }}
        >
          BID
        </button>
      </div>

      {/* Big bid button */}
      <button
        onClick={() => handleBid(10)}
        disabled={disabled || currentBid + 10 > remaining}
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: 10,
          border: "none",
          background: disabled
            ? "rgba(255,255,255,0.05)"
            : isLeading
            ? "linear-gradient(135deg, #16a34a, #22c55e)"
            : "linear-gradient(135deg, #d97706, #fac000)",
          color: disabled ? "var(--text-dim)" : "#000",
          fontFamily: "var(--font-display)",
          fontSize: "1.2rem",
          letterSpacing: "0.15em",
          cursor: disabled ? "not-allowed" : "pointer",
          transition: "all 0.2s",
          boxShadow: disabled ? "none" : "0 4px 20px rgba(250,192,0,0.3)",
        }}
        onMouseEnter={e => { if (!disabled) e.target.style.transform = "scale(1.02)"; }}
        onMouseLeave={e => { e.target.style.transform = ""; }}
      >
        {disabled ? "AUCTION PAUSED" : isLeading ? "✅ RAISE BID (+₹10L)" : "⚡ PLACE BID (+₹10L)"}
      </button>
    </div>
  );
}
