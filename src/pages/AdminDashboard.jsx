import { useState, useMemo } from "react";
import MainLayout from "../components/MainLayout.jsx";
import PlayerCard from "../components/PlayerCard.jsx";
import TeamCard from "../components/TeamCard.jsx";
import GameHeader from "../components/GameHeader.jsx";
import { PLAYERS, TEAMS, ROLE_COLORS, fmt } from "../lib/api.js";
import socket from "../lib/socket.js";

// PLAYER SETS (Batsman, WK, All-rounder, Bowler)
const PLAYER_SETS = [
  { id: 'batter', name: 'Batsman', role: 'Batter', emoji: '🏏', color: '#fac000' },
  { id: 'wk', name: 'Wicket-Keeper', role: 'WK-Batter', emoji: '🧤', color: '#a855f7' },
  { id: 'ar', name: 'All-Rounder', role: 'All-Rounder', emoji: '⚡', color: '#22c55e' },
  { id: 'bowler', name: 'Bowler', role: 'Bowler', emoji: '🎯', color: '#00b4ff' }
];

const ROLES = ["All", "Batter", "WK-Batter", "All-Rounder", "Bowler"];
const COUNTRIES = ["All", "India", "Australia", "England", "S. Africa", "W. Indies", "New Zealand", "Afghanistan"];

export default function AdminDashboard({ onLogout, auctionState, onAuctionUpdate }) {
  const [players, setPlayers] = auctionState.players;
  const [teams, setTeams] = auctionState.teams;
  const [activePlayer, setActivePlayer] = auctionState.activePlayer;
  const [auctionLive, setAuctionLive] = auctionState.auctionLive;

  const [filterRole, setFilterRole] = useState("All");
  const [filterCountry, setFilterCountry] = useState("All");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("players"); // players | teams | stats | sets
  const [currentBid, setCurrentBid] = useState(0);
  const [currentBidTeam, setCurrentBidTeam] = useState(null);
  const [currentSet, setCurrentSet] = useState(null); // Active set being auctioned
  const [showSetModal, setShowSetModal] = useState(false); // Show set selection modal

  const filtered = useMemo(() => players.filter(p => {
    const matchRole = filterRole === "All" || p.role === filterRole;
    const matchCountry = filterCountry === "All" || p.country === filterCountry;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchCountry && matchSearch;
  }), [players, filterRole, filterCountry, search]);

  const unsold = filtered.filter(p => !p.sold);
  const sold = filtered.filter(p => p.sold);

  const startAuction = (player) => {
    const updated = { ...player, onAuction: true };
    setActivePlayer(updated);
    setAuctionLive(true);
    setCurrentBid(player.basePrice);
    setCurrentBidTeam(null);
    socket.emit("auction:start", { player: updated, basePrice: player.basePrice });
  };

  const markSold = (teamId, price) => {
    if (!activePlayer) return;
    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    // Update player
    setPlayers(prev => prev.map(p =>
      p.id === activePlayer.id ? { ...p, sold: true, soldTo: teamId, soldPrice: price } : p
    ));
    // Update team budget
    setTeams(prev => prev.map(t =>
      t.id === teamId ? { ...t, spent: t.spent + price } : t
    ));

    socket.emit("auction:sold", { playerId: activePlayer.id, teamId, price });
    setActivePlayer(null);
    setAuctionLive(false);
    setCurrentBid(0);
    setCurrentBidTeam(null);
  };

  const markUnsold = () => {
    if (!activePlayer) return;
    socket.emit("auction:unsold", { playerId: activePlayer.id });
    setActivePlayer(null);
    setAuctionLive(false);
    setCurrentBid(0);
    setCurrentBidTeam(null);
  };

  const totalSold = players.filter(p => p.sold).length;
  const totalSpent = teams.reduce((sum, t) => sum + t.spent, 0);

  const teamPlayerCounts = teams.reduce((acc, t) => {
    acc[t.id] = players.filter(p => p.soldTo === t.id).length;
    return acc;
  }, {});

  return (
    <MainLayout role="admin" onLogout={onLogout}>
      <GameHeader />
      
      {/* Top stats bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Total Players", value: players.length, color: "var(--blue)" },
          { label: "Sold", value: totalSold, color: "#22c55e" },
          { label: "Remaining", value: players.length - totalSold, color: "var(--gold)" },
          { label: "Total Spent", value: fmt(totalSpent), color: "#a855f7" },
        ].map(s => (
          <div key={s.label} style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "16px 20px", fontFamily: "var(--font-ui)",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: s.color, letterSpacing: "0.05em" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* SET SELECTION MODAL */}
      {showSetModal && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 200,
        }} onClick={() => setShowSetModal(false)}>
          <div style={{
            background: "var(--surface)", borderRadius: 16,
            padding: 32, maxWidth: 500, width: "90%",
            border: "1px solid var(--border)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: 24, color: "var(--gold)" }}>
              Select Auction Set
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {PLAYER_SETS.map(set => {
                const setPlayers = players.filter(p => p.role === set.role && !p.sold);
                return (
                  <button
                    key={set.id}
                    onClick={() => { setCurrentSet(set); setShowSetModal(false); }}
                    style={{
                      padding: 16, borderRadius: 12,
                      border: "2px solid " + set.color,
                      background: "rgba(0,0,0,0.3)",
                      color: set.color, fontFamily: "var(--font-ui)",
                      fontSize: "0.9rem", fontWeight: 700,
                      cursor: "pointer", textAlign: "center",
                      transition: "all 0.3s",
                    }}
                    onMouseEnter={e => e.target.style.background = "rgba(" + set.color + ",0.2)"}
                    onMouseLeave={e => e.target.style.background = "rgba(0,0,0,0.3)"}
                  >
                    <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>{set.emoji}</div>
                    <div style={{ fontWeight: 700 }}>{set.name}</div>
                    <div style={{ fontSize: "0.75rem", opacity: 0.7 }}>{setPlayers.length} players</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab nav */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {["players", "teams", "live"].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "10px 20px",
              borderRadius: "8px 8px 0 0",
              border: "none",
              background: tab === t ? "var(--surface)" : "transparent",
              borderBottom: tab === t ? "2px solid var(--gold)" : "2px solid transparent",
              color: tab === t ? "var(--gold)" : "var(--text-dim)",
              fontFamily: "var(--font-ui)",
              fontSize: "0.85rem",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.2s",
              marginBottom: -1,
            }}
          >
            {t === "live" ? "🔴 LIVE CONTROL" : t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ── PLAYERS TAB WITH SETS ── */}
      {tab === "players" && (
        <div>
          {/* Start Set Button */}
          <div style={{ marginBottom: 20 }}>
            <button
              onClick={() => setShowSetModal(true)}
              style={{
                padding: "12px 24px", borderRadius: 8,
                border: "2px solid var(--gold)",
                background: "rgba(250,192,0,0.1)",
                color: "var(--gold)", fontFamily: "var(--font-ui)",
                fontSize: "0.9rem", fontWeight: 700,
                letterSpacing: "0.1em", textTransform: "uppercase",
                cursor: "pointer", transition: "all 0.3s",
              }}
              onMouseEnter={e => { e.target.style.background = "rgba(250,192,0,0.25)"; }}
              onMouseLeave={e => { e.target.style.background = "rgba(250,192,0,0.1)"; }}
            >
              {currentSet ? `📌 ${currentSet.emoji} ${currentSet.name.toUpperCase()}` : "🎯 START NEW SET"}
            </button>
            {currentSet && (
              <button
                onClick={() => setCurrentSet(null)}
                style={{
                  marginLeft: 12, padding: "8px 16px", borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--text-dim)", fontFamily: "var(--font-ui)",
                  fontSize: "0.75rem", cursor: "pointer",
                }}
              >
                Clear Set
              </button>
            )}
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search player..."
              style={{
                padding: "8px 14px", borderRadius: 8,
                border: "1px solid var(--border)", background: "var(--surface)",
                color: "var(--text)", fontFamily: "var(--font-ui)", fontSize: "0.85rem",
                outline: "none", width: 200,
              }}
            />
            <FilterDropdown label="Role" value={filterRole} options={ROLES}onChange={setFilterRole} />
            <FilterDropdown label="Country" value={filterCountry} options={COUNTRIES} onChange={setFilterCountry} />
          </div>

          {/* SET PLAYERS (if set selected) */}
          {currentSet && (
            <>
              <SectionHeader title={`${currentSet.name} Players (${currentSet.emoji})`} count={players.filter(p => p.role === currentSet.role && !p.sold).length} color={currentSet.color} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12, marginBottom: 28 }}>
                {players.filter(p => p.role === currentSet.role && !p.sold).map(p => (
                  <div key={p.id} style={{ position: "relative", paddingBottom: !auctionLive ? "42px" : "0" }}>
                    <PlayerCard player={p} isActive={activePlayer?.id === p.id} />
                    {!auctionLive && (
                      <button
                        onClick={() => startAuction(p)}
                        style={{
                          position: "absolute", bottom: 8, right: 8, left: 8,
                          padding: "6px 12px", borderRadius: 6,
                          border: "1px solid rgba(250,192,0,0.5)",
                          background: "rgba(250,192,0,0.12)",
                          color: "var(--gold)", fontFamily: "var(--font-ui)",
                          fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em",
                          cursor: "pointer", transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "rgba(250,192,0,0.25)";
                          e.target.style.borderColor = "rgba(250,192,0,0.8)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "rgba(250,192,0,0.12)";
                          e.target.style.borderColor = "rgba(250,192,0,0.5)";
                        }}
                      >
                        START BID
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ALL PLAYERS (if no set selected) */}
          {!currentSet && (
            <>
              <SectionHeader title="Available Players" count={unsold.length} color="var(--blue)" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12, marginBottom: 28 }}>
                {unsold.map(p => (
                  <div key={p.id} style={{ position: "relative", paddingBottom: !auctionLive ? "42px" : "0" }}>
                    <PlayerCard player={p} isActive={activePlayer?.id === p.id} />
                    {!auctionLive && (
                      <button
                        onClick={() => startAuction(p)}
                        style={{
                          position: "absolute", bottom: 8, right: 8, left: 8,
                          padding: "6px 12px", borderRadius: 6,
                          border: "1px solid rgba(250,192,0,0.5)",
                          background: "rgba(250,192,0,0.12)",
                          color: "var(--gold)", fontFamily: "var(--font-ui)",
                          fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em",
                          cursor: "pointer", transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "rgba(250,192,0,0.25)";
                          e.target.style.borderColor = "rgba(250,192,0,0.8)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "rgba(250,192,0,0.12)";
                          e.target.style.borderColor = "rgba(250,192,0,0.5)";
                        }}
                      >
                        START BID
                      </button>
                    )}
                  </div>
                ))}
                {unsold.length === 0 && <EmptyState text="No available players match filters" />}
              </div>

              {/* Sold players */}
              {sold.length > 0 && (
                <>
                  <SectionHeader title="Sold Players" count={sold.length} color="#22c55e" />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
                    {sold.map(p => <PlayerCard key={p.id} player={p} />)}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ── TEAMS TAB ── */}
      {tab === "teams" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
            {teams.map(team => {
              const squad = players.filter(p => p.soldTo === team.id);
              return (
                <div key={team.id} style={{
                  background: "var(--surface)", border: "1px solid var(--border)",
                  borderRadius: 14, overflow: "hidden",
                }}>
                  <TeamCard team={team} playerCount={teamPlayerCounts[team.id]} />
                  {squad.length > 0 && (
                    <div style={{ padding: "0 14px 14px" }}>
                      <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8, paddingTop: 8, borderTop: "1px solid var(--border)" }}>Squad</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {squad.map(p => (
                          <div key={p.id} style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "5px 10px", borderRadius: 6, background: "var(--surface2)",
                            fontSize: "0.8rem",
                          }}>
                            <span style={{ color: "var(--text)" }}>{p.img} {p.name}</span>
                            <span style={{ color: "var(--gold)", fontWeight: 700 }}>{fmt(p.soldPrice)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── LIVE CONTROL TAB ── */}
      {tab === "live" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, alignItems: "start" }}>
          {/* Active player */}
          <div>
            {activePlayer ? (
              <div>
                <SectionHeader title="On the Block" color="var(--gold)" />
                <div style={{
                  background: "var(--surface)",
                  border: "1px solid rgba(250,192,0,0.3)",
                  borderRadius: 14,
                  padding: 20,
                  marginBottom: 16,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  alignItems: "center",
                }}>
                  <div>
                    <div style={{ fontSize: "2rem", marginBottom: 4 }}>{activePlayer.img}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "var(--gold)", letterSpacing: "0.05em" }}>{activePlayer.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", marginTop: 4 }}>{activePlayer.role} · {activePlayer.country}</div>
                    <div style={{ fontSize: "0.9rem", color: "var(--blue)", marginTop: 8, fontWeight: 700 }}>Base: {fmt(activePlayer.basePrice)}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Mark Sold To:</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 300, overflowY: "auto" }}>
                      {teams.map(team => (
                        <button
                          key={team.id}
                          onClick={() => { setCurrentBid(currentBid); setCurrentBidTeam(team); markSold(team.id, currentBid); }}
                          style={{
                            padding: "8px 12px", borderRadius: 8,
                            border: `1px solid ${team.color}44`,
                            background: `${team.color}0d`,
                            color: team.color, fontFamily: "var(--font-ui)",
                            fontSize: "0.8rem", fontWeight: 700,
                            cursor: "pointer", textAlign: "left",
                            transition: "all 0.15s",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = `${team.color}22`; }}
                          onMouseLeave={e => { e.currentTarget.style.background = `${team.color}0d`; }}
                        >
                          {team.logo} {team.short} · Rem: {fmt(team.budget - team.spent)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CURRENT BID CARD */}
                <div style={{
                  background: "linear-gradient(135deg, rgba(0,180,255,0.08), rgba(250,192,0,0.05))",
                  border: "2px solid rgba(0,180,255,0.4)",
                  borderRadius: 14,
                  padding: 20,
                  marginBottom: 16,
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8 }}>Current Bid</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "2.4rem", color: "var(--blue)", letterSpacing: "0.08em" }}>
                    {fmt(currentBid)}
                  </div>
                </div>

                <button
                  onClick={markUnsold}
                  style={{
                    padding: "10px 24px", borderRadius: 8,
                    border: "1px solid rgba(239,68,68,0.4)",
                    background: "rgba(239,68,68,0.08)",
                    color: "#ef4444", fontFamily: "var(--font-ui)",
                    fontSize: "0.85rem", fontWeight: 700,
                    cursor: "pointer", letterSpacing: "0.1em",
                  }}
                >
                  MARK UNSOLD
                </button>
              </div>
            ) : (
              <div style={{
                background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 14, padding: "40px", textAlign: "center",
              }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🏏</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--text-dim)", letterSpacing: "0.1em" }}>
                  NO PLAYER ON THE BLOCK
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", marginTop: 8 }}>
                  Go to Players tab → click "START BID" on any player
                </div>
              </div>
            )}
          </div>

          {/* Quick player list */}
          <div>
            <SectionHeader title="Quick Start" color="var(--blue)" />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {players.filter(p => !p.sold).slice(0, 8).map(p => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 14px", borderRadius: 8,
                  background: "var(--surface)", border: "1px solid var(--border)",
                }}>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text)" }}>{p.name}</div>
                    <div style={{ fontSize: "0.65rem", color: "var(--text-dim)" }}>{p.role} · {fmt(p.basePrice)}</div>
                  </div>
                  {!auctionLive && (
                    <button
                      onClick={() => { startAuction(p); setTab("live"); }}
                      style={{
                        padding: "4px 12px", borderRadius: 6,
                        border: "1px solid rgba(250,192,0,0.4)",
                        background: "rgba(250,192,0,0.08)",
                        color: "var(--gold)", fontFamily: "var(--font-ui)",
                        fontSize: "0.7rem", fontWeight: 700, cursor: "pointer",
                      }}
                    >▶</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

function SectionHeader({ title, count, color = "var(--text)" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color, margin: 0, letterSpacing: "0.08em" }}>{title}</h2>
      {count !== undefined && (
        <span style={{
          padding: "2px 10px", borderRadius: 20,
          background: "var(--surface2)",
          fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-ui)", fontWeight: 700,
        }}>{count}</span>
      )}
    </div>
  );
}

function FilterDropdown({ label, value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        padding: "8px 14px", borderRadius: 8,
        border: "1px solid var(--border)", background: "var(--surface)",
        color: "var(--text)", fontFamily: "var(--font-ui)", fontSize: "0.85rem",
        outline: "none", cursor: "pointer",
      }}
    >
      {options.map(o => <option key={o} value={o}>{o === "All" ? `${label}: All` : o}</option>)}
    </select>
  );
}

function EmptyState({ text }) {
  return (
    <div style={{
      padding: "40px", textAlign: "center", color: "var(--text-dim)",
      fontFamily: "var(--font-ui)", fontSize: "0.85rem", letterSpacing: "0.1em",
      gridColumn: "1 / -1",
    }}>
      {text}
    </div>
  );
}
