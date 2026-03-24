import { useState } from "react";

/**
 * RESET WINDOW MODAL
 * Allow franchise to release up to 2 players and get refunds (75% first, 50% second)
 */
export function ResetWindowModal({ isOpen, onClose, players, onPlayerRelease }) {
  const [selectedPlayers, setSelectedPlayers] = useState([]);

  const releasedPlayers = players.filter(p => p.released);
  const releasableCount = 2 - releasedPlayers.length;

  const handleTogglePlayer = (playerId) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(prev => prev.filter(id => id !== playerId));
    } else if (selectedPlayers.length < releasableCount) {
      setSelectedPlayers(prev => [...prev, playerId]);
    }
  };

  const calculateRefund = (price, releaseCount) => {
    // First release: 75%, Second release: 50%
    return releaseCount === 0 ? price * 0.75 : price * 0.5;
  };

  const totalRefund = selectedPlayers.reduce((sum, id) => {
    const player = players.find(p => p.id === id);
    const refund = calculateRefund(player.soldPrice, selectedPlayers.indexOf(id));
    return sum + refund;
  }, 0);

  const handleSubmit = () => {
    selectedPlayers.forEach((playerId, idx) => {
      const player = players.find(p => p.id === playerId);
      const refund = calculateRefund(player.soldPrice, idx);
      onPlayerRelease(playerId, refund);
    });
    setSelectedPlayers([]);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 300,
    }} onClick={onClose}>
      <div style={{
        background: "var(--surface)", borderRadius: 16,
        padding: 32, maxWidth: 600, width: "90%",
        border: "2px solid rgba(250,192,0,0.3)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: 8, color: "var(--gold)" }}>
          🔄 Strategic Reset Window
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--text-dim)", marginBottom: 20 }}>
          Release up to 2 players to reclaim budget. First release: 75% refund, Second: 50% refund
        </p>

        {/* Already Released */}
        {releasedPlayers.length > 0 && (
          <div style={{ background: "rgba(0,0,0,0.3)", padding: 12, borderRadius: 8, marginBottom: 16 }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: 8, textTransform: "uppercase" }}>
              Already Released ({releasedPlayers.length}/2)
            </div>
            {releasedPlayers.map(p => (
              <div key={p.id} style={{ padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ fontWeight: 600, color: "var(--gold)" }}>{p.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-dim)" }}>Refund: ₹{(p.releasedAt * 0.75 / 100).toFixed(2)}Cr (75%)</div>
              </div>
            ))}
          </div>
        )}

        {/* Selectable Players */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: 12, textTransform: "uppercase" }}>
            Select Players to Release ({selectedPlayers.length}/{releasableCount})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {players.filter(p => !p.released).map(p => (
              <button
                key={p.id}
                onClick={() => handleTogglePlayer(p.id)}
                disabled={!selectedPlayers.includes(p.id) && selectedPlayers.length >= releasableCount}
                style={{
                  padding: "12px", borderRadius: 8,
                  border: selectedPlayers.includes(p.id) ? "2px solid #ff6b6b" : "1px solid var(--border)",
                  background: selectedPlayers.includes(p.id) ? "rgba(255,107,107,0.15)" : "rgba(0,0,0,0.2)",
                  color: "var(--text)", fontFamily: "var(--font-ui)",
                  cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                  opacity: !selectedPlayers.includes(p.id) && selectedPlayers.length >= releasableCount ? 0.5 : 1,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {selectedPlayers.includes(p.id) ? "✓" : ""} {p.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-dim)" }}>Sold for: ₹{(p.soldPrice / 100).toFixed(2)}Cr</div>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#22c55e", fontWeight: 700 }}>
                    Refund: ₹{(calculateRefund(p.soldPrice, selectedPlayers.length) / 100).toFixed(2)}Cr
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Refund Summary */}
        {selectedPlayers.length > 0 && (
          <div style={{
            background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
            borderRadius: 8, padding: 12, marginBottom: 20,
          }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: 4 }}>Total Refund</div>
            <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#22c55e" }}>
              ₹{(totalRefund / 100).toFixed(2)}Cr
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => { handleSubmit(); onClose(); }}
            disabled={selectedPlayers.length === 0}
            style={{
              flex: 1, padding: "12px 16px", borderRadius: 8,
              border: "1px solid rgba(34,197,94,0.3)",
              background: selectedPlayers.length > 0 ? "rgba(34,197,94,0.2)" : "rgba(0,0,0,0.3)",
              color: selectedPlayers.length > 0 ? "#22c55e" : "var(--text-dim)",
              fontFamily: "var(--font-ui)", fontWeight: 700,
              cursor: selectedPlayers.length > 0 ? "pointer" : "default",
            }}
          >
            ✓ Confirm Release
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: "12px 16px", borderRadius: 8,
              border: "1px solid var(--border)",
              background: "rgba(0,0,0,0.2)",
              color: "var(--text-dim)", fontFamily: "var(--font-ui)", fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * RTM (RIGHT TO MATCH) MODAL
 * Show when opponent bids on released player; franchise can match bid
 */
export function RTMModal({ isOpen, onClose, player, currentBid, onRTMAccept }) {
  if (!isOpen || !player) return null;

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 300,
    }} onClick={onClose}>
      <div style={{
        background: "var(--surface)", borderRadius: 16,
        padding: 32, maxWidth: 500, width: "90%",
        border: "2px solid rgba(0,180,255,0.3)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
        textAlign: "center",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: "2rem", marginBottom: 16 }}>🎯</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: 8, color: "var(--blue)" }}>
          Right to Match
        </h2>
        <p style={{ fontSize: "0.95rem", color: "var(--text-dim)", marginBottom: 20 }}>
          {player.name} has been released. Another team just bid!
        </p>

        {/* Player Info */}
        <div style={{
          background: "var(--surface2)", borderRadius: 12, padding: 16,
          marginBottom: 20, border: "1px solid var(--border)",
        }}>
          <div style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 12 }}>{player.name}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: 4 }}>Role</div>
              <div style={{ fontWeight: 600 }}>{player.role}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: 4 }}>Opponent Bid</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--gold)" }}>
                ₹{(currentBid / 100).toFixed(2)}Cr
              </div>
            </div>
          </div>
        </div>

        <p style={{ fontSize: "0.85rem", color: "var(--text-dim)", marginBottom: 24 }}>
          Match the bid to retain this player!
        </p>

        {/* Actions */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => { onRTMAccept(currentBid); onClose(); }}
            style={{
              flex: 1, padding: "16px", borderRadius: 8,
              border: "1px solid rgba(0,180,255,0.3)",
              background: "rgba(0,180,255,0.15)",
              color: "var(--blue)", fontFamily: "var(--font-ui)", fontWeight: 700,
              fontSize: "1rem", cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(0,180,255,0.25)"}
            onMouseLeave={e => e.target.style.background = "rgba(0,180,255,0.15)"}
          >
            ✓ Match Bid
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: "16px", borderRadius: 8,
              border: "1px solid var(--border)",
              background: "rgba(0,0,0,0.2)",
              color: "var(--text-dim)", fontFamily: "var(--font-ui)", fontWeight: 700,
              fontSize: "1rem", cursor: "pointer",
            }}
          >
            Pass
          </button>
        </div>
      </div>
    </div>
  );
}
