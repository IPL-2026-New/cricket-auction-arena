import { ROLE_COLORS, fmt } from "../lib/api.js";

export default function PlayerCard({ player, onClick, isActive = false, compact = false }) {
  const rc = ROLE_COLORS[player.role] || ROLE_COLORS["Batter"];

  return (
    <div
      onClick={() => onClick && onClick(player)}
      style={{
        position: "relative",
        background: isActive
          ? "linear-gradient(135deg, rgba(250,192,0,0.08), rgba(0,180,255,0.05))"
          : "var(--surface)",
        border: isActive
          ? "1px solid rgba(250,192,0,0.45)"
          : "1px solid var(--border)",
        borderRadius: 12,
        padding: compact ? "12px 14px" : "16px",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.22s",
        animation: "fadeUp 0.4s ease both",
        overflow: "hidden",
        fontFamily: "var(--font-ui)",
      }}
      onMouseEnter={e => {
        if (onClick) {
          e.currentTarget.style.transform = "translateY(-2px)";
          e.currentTarget.style.borderColor = "rgba(250,192,0,0.4)";
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "";
        e.currentTarget.style.borderColor = isActive ? "rgba(250,192,0,0.45)" : "var(--border)";
      }}
    >
      {/* Sold overlay */}
      {player.sold && (
        <div
          style={{
            position: "absolute", inset: 0, zIndex: 5,
            background: "rgba(2,9,18,0.7)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            borderRadius: 12,
          }}
        >
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "#22c55e", letterSpacing: "0.15em" }}>SOLD</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontWeight: 600 }}>{player.soldTo?.toUpperCase()} · {fmt(player.soldPrice)}</div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Avatar */}
        <div
          style={{
            width: compact ? 40 : 52,
            height: compact ? 40 : 52,
            borderRadius: "50%",
            background: "var(--surface2)",
            border: `2px solid ${rc.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: compact ? 18 : 22,
            flexShrink: 0,
          }}
        >
          {player.img}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: compact ? "0.95rem" : "1.05rem",
            fontWeight: 700, color: "var(--text)",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {player.name}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
            <span
              style={{
                fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.12em",
                padding: "1px 7px", borderRadius: 4,
                background: rc.bg, border: `1px solid ${rc.border}`, color: rc.text,
                textTransform: "uppercase",
              }}
            >
              {player.role}
            </span>
            <span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>· {player.country}</span>
          </div>
        </div>

        {!compact && (
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Base</div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--gold)" }}>{fmt(player.basePrice)}</div>
          </div>
        )}
      </div>

      {!compact && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <Stat label="Rating" value={player.rating} color="#22c55e" />
          <Stat label="Caps" value={player.caps} color="var(--blue)" />
          {compact && <Stat label="Base" value={fmt(player.basePrice)} color="var(--gold)" />}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{
      flex: 1, textAlign: "center", padding: "5px 0",
      background: "var(--surface2)", borderRadius: 6,
    }}>
      <div style={{ fontSize: "0.85rem", fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: "0.6rem", color: "var(--text-dim)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}
