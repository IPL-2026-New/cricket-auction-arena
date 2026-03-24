import { fmt } from "../lib/api.js";

export default function TeamCard({ team, playerCount = 0, isSelected = false, onClick }) {
  const remaining = team.budget - team.spent;
  const pct = (team.spent / team.budget) * 100;

  return (
    <div
      onClick={() => onClick && onClick(team)}
      style={{
        background: "var(--surface)",
        border: isSelected
          ? `1px solid ${team.color}88`
          : "1px solid var(--border)",
        borderRadius: 12,
        padding: "16px",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.22s",
        fontFamily: "var(--font-ui)",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={e => {
        if (onClick) {
          e.currentTarget.style.transform = "translateY(-2px)";
          e.currentTarget.style.borderColor = `${team.color}66`;
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "";
        e.currentTarget.style.borderColor = isSelected ? `${team.color}88` : "var(--border)";
      }}
    >
      {/* Color accent line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: team.color, opacity: isSelected ? 1 : 0.4,
      }} />

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 8,
          background: `${team.color}22`,
          border: `1px solid ${team.color}44`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20,
        }}>
          {team.logo}
        </div>
        <div>
          <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text)", letterSpacing: "0.05em" }}>{team.short}</div>
          <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.05em" }}>{playerCount} players</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Remaining</div>
          <div style={{ fontSize: "0.9rem", fontWeight: 700, color: remaining < 1000 ? "#ef4444" : "#22c55e" }}>
            {fmt(remaining)}
          </div>
        </div>
      </div>

      {/* Budget bar */}
      <div style={{ height: 4, background: "var(--surface2)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: pct > 80 ? "#ef4444" : team.color,
          borderRadius: 2, transition: "width 0.5s ease",
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: "0.6rem", color: "var(--text-dim)" }}>Spent {fmt(team.spent)}</span>
        <span style={{ fontSize: "0.6rem", color: "var(--text-dim)" }}>{pct.toFixed(0)}%</span>
      </div>
    </div>
  );
}
