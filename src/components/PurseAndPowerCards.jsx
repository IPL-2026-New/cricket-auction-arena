import { useState } from "react";

/**
 * PURSE & POWER CARDS WIDGET
 * Shows team purse, quiz earnings, and power card effects
 */
export default function PurseAndPowerCards({ myTeam, onPowerCardUse }) {
  const [usedCards, setUsedCards] = useState(new Set()); // Power cards used
  const [powerCardEffect, setPowerCardEffect] = useState(null); // Active effect

  // Mock purse data
  const BASE_PURSE = 9000;
  const QUIZ_EARNINGS = 1200;
  const TOTAL_PURSE = BASE_PURSE + QUIZ_EARNINGS;
  const SPENT = myTeam?.spent || 0;
  const REMAINING = TOTAL_PURSE - SPENT;

  const POWER_CARDS = [
    {
      id: 'double-credit',
      name: 'Double Credit',
      emoji: '2️⃣',
      description: 'Next bid counts as 2x',
      color: '#ff6b6b'
    },
    {
      id: 'credit-steal',
      name: 'Credit Steal',
      emoji: '💰',
      description: 'Steal opponent bid',
      color: '#4ecdc4'
    },
    {
      id: 'bonus-purse',
      name: 'Bonus Purse',
      emoji: '💎',
      description: '+500L purse',
      color: '#ffd700'
    }
  ];

  const handlePowerCard = (cardId) => {
    if (usedCards.has(cardId)) return; // Already used

    setUsedCards(prev => new Set([...prev, cardId]));
    setPowerCardEffect(cardId);

    // Clear effect after 3 seconds
    setTimeout(() => setPowerCardEffect(null), 3000);

    if (onPowerCardUse) {
      onPowerCardUse(cardId);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, fontFamily: "var(--font-ui)" }}>
      {/* PURSE DISPLAY */}
      <div style={{
        background: "linear-gradient(135deg, rgba(250,192,0,0.1), rgba(0,180,255,0.1))",
        border: "1px solid rgba(250,192,0,0.2)",
        borderRadius: 12, padding: "16px",
      }}>
        <div style={{ fontSize: "0.7rem", letterSpacing: "0.15em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 12 }}>
          💰 Purse Overview
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginBottom: 4 }}>Base</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--gold)" }}>₹{(BASE_PURSE / 100).toFixed(0)}Cr</div>
          </div>
          <div>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginBottom: 4 }}>Quiz Earnings</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#22c55e" }}>₹{(QUIZ_EARNINGS / 100).toFixed(1)}Cr</div>
          </div>
        </div>

        <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: 8, padding: "12px 16px" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginBottom: 6 }}>Total Available</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: "1.4rem", fontWeight: 700, color: "#ffd700" }}>₹{(TOTAL_PURSE / 100).toFixed(1)}Cr</span>
            <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.7)" }}>Spent: ₹{(SPENT / 100).toFixed(1)}Cr</span>
          </div>
          <div style={{ width: "100%", height: 8, background: "rgba(0,0,0,0.5)", borderRadius: 4, overflow: "hidden" }}>
            <div
              style={{
                width: `${(SPENT / TOTAL_PURSE) * 100}%`,
                height: "100%",
                background: SPENT / TOTAL_PURSE > 0.8 ? "#ff6b6b" : "var(--gold)",
                transition: "width 0.3s"
              }}
            />
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: "0.75rem", color: "var(--text-dim)" }}>
          💚 Remaining: <span style={{ color: "#22c55e", fontWeight: 700 }}>₹{(REMAINING / 100).toFixed(1)}Cr</span>
        </div>
      </div>

      {/* POWER CARDS */}
      <div style={{
        background: "rgba(250,192,0,0.05)",
        border: "1px solid rgba(250,192,0,0.15)",
        borderRadius: 12, padding: "16px",
      }}>
        <div style={{ fontSize: "0.7rem", letterSpacing: "0.15em", color: "var(--gold)", textTransform: "uppercase", marginBottom: 12, fontWeight: 700 }}>
          ⚡ Power Cards
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {POWER_CARDS.map(card => {
            const isUsed = usedCards.has(card.id);
            const isActive = powerCardEffect === card.id;

            return (
              <button
                key={card.id}
                onClick={() => !isUsed && handlePowerCard(card.id)}
                disabled={isUsed}
                style={{
                  padding: "10px 12px", borderRadius: 8,
                  border: `1px solid ${isActive ? card.color : "rgba(0,0,0,0.2)"}`,
                  background: isActive 
                    ? `${card.color}30`
                    : isUsed 
                    ? "rgba(0,0,0,0.2)"
                    : "rgba(0,0,0,0.1)",
                  color: isUsed ? "var(--text-dim)" : card.color,
                  fontFamily: "var(--font-ui)", fontSize: "0.8rem",
                  cursor: isUsed ? "default" : "pointer",
                  display: "flex", alignItems: "center", gap: 8,
                  transition: "all 0.3s",
                  opacity: isUsed ? 0.5 : 1,
                  textDecoration: isUsed ? "line-through" : "none",
                  animation: isActive ? "pulse 0.6s ease-out" : "none",
                }}
              >
                <span style={{ fontSize: "1.2rem" }}>{card.emoji}</span>
                <div style={{ textAlign: "left", flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{card.name}</div>
                  <div style={{ fontSize: "0.65rem", opacity: 0.8 }}>{card.description}</div>
                </div>
                {isUsed && <span style={{ fontSize: "0.8rem", marginLeft: "auto" }}>✓ Used</span>}
              </button>
            );
          })}
        </div>

        <style>{`
          @keyframes pulse {
            0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4); }
            70% { box-shadow: 0 0 0 8px rgba(255, 255, 255, 0); }
            100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
          }
        `}</style>
      </div>
    </div>
  );
}
