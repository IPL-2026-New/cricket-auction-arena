import { useState } from "react";
import MainLayout from "../components/MainLayout.jsx";
import PlayerCard from "../components/PlayerCard.jsx";
import { TEAMS, ROLE_COLORS, fmt } from "../lib/api.js";

export default function FranchiseDashboard({ myTeam, auctionState, onLogout, onEnterAuction }) {
  const [players] = auctionState.players;
  const [teams] = auctionState.teams;
  const [tab, setTab] = useState("squad");

  const myTeamData = teams.find(t => t.id === myTeam.id) || myTeam;
  const remaining = myTeamData.budget - myTeamData.spent;
  const squad = players.filter(p => p.soldTo === myTeam.id);

  const roleCounts = squad.reduce((acc, p) => {
    acc[p.role] = (acc[p.role] || 0) + 1;
    return acc;
  }, {});

  return (
    <MainLayout
      role="franchise"
      teamName={myTeam.short}
      teamColor={myTeam.color}
      budget={myTeam.budget}
      spent={myTeamData.spent}
      onLogout={onLogout}
    >
      {/* Team hero */}
      <div style={{
        background: "var(--surface)",
        border: `1px solid ${myTeam.color}33`,
        borderRadius: 16,
        padding: "28px 32px",
        marginBottom: 24,
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 3,
          background: myTeam.color,
        }} />
        <div style={{
          position: "absolute", top: -40, right: -40, width: 180, height: 180,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${myTeam.color}15, transparent 70%)`,
          pointerEvents: "none",
        }} />

        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div style={{
            width: 72, height: 72, borderRadius: 14,
            background: `${myTeam.color}22`,
            border: `2px solid ${myTeam.color}55`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 34, flexShrink: 0,
          }}>
            {myTeam.logo}
          </div>

          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", color: myTeam.color, letterSpacing: "0.08em" }}>
              {myTeam.name}
            </div>
            <div style={{ fontFamily: "var(--font-ui)", fontSize: "0.75rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 2 }}>
              {squad.length} / {myTeam.maxPlayers} Players Signed
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 16, marginLeft: "auto", flexWrap: "wrap" }}>
            {[
              { label: "Total Budget", value: fmt(myTeam.budget), color: "var(--text)" },
              { label: "Spent", value: fmt(myTeamData.spent), color: "var(--gold)" },
              { label: "Remaining", value: fmt(remaining), color: remaining < 1000 ? "#ef4444" : "#22c55e" },
            ].map(s => (
              <div key={s.label} style={{
                textAlign: "center",
                padding: "10px 16px",
                background: "var(--surface2)",
                borderRadius: 10,
                border: "1px solid var(--border)",
                fontFamily: "var(--font-ui)",
              }}>
                <div style={{ fontSize: "0.6rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: s.color, letterSpacing: "0.05em" }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Budget bar */}
        <div style={{ marginTop: 20 }}>
          <div style={{ height: 6, background: "var(--surface2)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              height: "100%",
              width: `${(myTeamData.spent / myTeamData.budget) * 100}%`,
              background: myTeam.color,
              borderRadius: 3,
              transition: "width 0.5s ease",
            }} />
          </div>
        </div>

        {/* Enter auction CTA */}
        <button
          onClick={onEnterAuction}
          style={{
            marginTop: 20,
            padding: "11px 28px",
            borderRadius: 10,
            border: `1px solid ${myTeam.color}66`,
            background: `${myTeam.color}22`,
            color: myTeam.color,
            fontFamily: "var(--font-display)",
            fontSize: "1rem",
            letterSpacing: "0.15em",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => {
            e.target.style.background = `${myTeam.color}33`;
            e.target.style.transform = "scale(1.02)";
          }}
          onMouseLeave={e => {
            e.target.style.background = `${myTeam.color}22`;
            e.target.style.transform = "";
          }}
        >
          🔴 ENTER LIVE AUCTION
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid var(--border)" }}>
        {["squad", "market", "standings"].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "10px 20px",
              borderRadius: "8px 8px 0 0",
              border: "none",
              background: tab === t ? "var(--surface)" : "transparent",
              borderBottom: `2px solid ${tab === t ? myTeam.color : "transparent"}`,
              color: tab === t ? myTeam.color : "var(--text-dim)",
              fontFamily: "var(--font-ui)",
              fontSize: "0.85rem",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              marginBottom: -1,
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Squad tab */}
      {tab === "squad" && (
        <div>
          {/* Role summary */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {Object.entries(ROLE_COLORS).map(([role, colors]) => (
              <div key={role} style={{
                padding: "6px 14px", borderRadius: 8,
                background: colors.bg, border: `1px solid ${colors.border}`,
                fontFamily: "var(--font-ui)", fontSize: "0.75rem", fontWeight: 700,
                color: colors.text, letterSpacing: "0.08em",
              }}>
                {role}: {roleCounts[role] || 0}
              </div>
            ))}
          </div>

          {squad.length === 0 ? (
            <div style={{
              padding: "60px", textAlign: "center",
              background: "var(--surface)", borderRadius: 14,
              border: "1px solid var(--border)",
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🏏</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--text-dim)", letterSpacing: "0.1em" }}>
                NO PLAYERS YET
              </div>
              <div style={{ fontFamily: "var(--font-ui)", fontSize: "0.85rem", color: "var(--text-dim)", marginTop: 8 }}>
                Enter the live auction to start bidding
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {squad.map(p => <PlayerCard key={p.id} player={p} />)}
            </div>
          )}
        </div>
      )}

      {/* Market tab - players available */}
      {tab === "market" && (
        <div>
          <div style={{ marginBottom: 16, fontFamily: "var(--font-ui)", fontSize: "0.85rem", color: "var(--text-dim)" }}>
            {players.filter(p => !p.sold).length} players still available
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {players.filter(p => !p.sold).map(p => <PlayerCard key={p.id} player={p} />)}
          </div>
        </div>
      )}

      {/* Standings tab */}
      {tab === "standings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[...teams].sort((a, b) => b.spent - a.spent).map((team, i) => {
            const pCount = players.filter(p => p.soldTo === team.id).length;
            const rem = team.budget - team.spent;
            return (
              <div key={team.id} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 18px",
                background: team.id === myTeam.id ? `${team.color}0d` : "var(--surface)",
                border: `1px solid ${team.id === myTeam.id ? `${team.color}44` : "var(--border)"}`,
                borderRadius: 10,
                fontFamily: "var(--font-ui)",
              }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--text-dim)", width: 28 }}>#{i + 1}</div>
                <div style={{ fontSize: 22 }}>{team.logo}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: team.id === myTeam.id ? team.color : "var(--text)", letterSpacing: "0.05em" }}>{team.short}</div>
                  <div style={{ fontSize: "0.65rem", color: "var(--text-dim)" }}>{pCount} players signed</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, color: "var(--gold)", fontSize: "0.95rem" }}>{fmt(team.spent)}</div>
                  <div style={{ fontSize: "0.65rem", color: rem < 1000 ? "#ef4444" : "#22c55e" }}>{fmt(rem)} left</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
}
