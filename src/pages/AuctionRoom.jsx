import { useState, useEffect, useRef } from "react";
import MainLayout from "../components/MainLayout.jsx";
import Timer from "../components/Timer.jsx";
import BidPanel from "../components/BidPanel.jsx";
import { TEAMS, ROLE_COLORS, fmt } from "../lib/api.js";
import socket from "../lib/socket.js";

const TIMER_DURATION = 30;
const PLAYER_SET_TABS = [
  { id: "batsman", label: "Batsman", role: "Batter" },
  { id: "wicket-keeper", label: "Wicket Keeper", role: "WK-Batter" },
  { id: "all-rounder", label: "All Rounder", role: "All-Rounder" },
  { id: "bowler", label: "Bowler", role: "Bowler" },
];
const POWER_CARDS = ["Double Credit", "Credit Steal", "Bonus Purse"];

export default function AuctionRoom({ role, myTeam, auctionState, onLogout }) {
  const [activePlayer] = auctionState.activePlayer;
  const [auctionLive] = auctionState.auctionLive;
  const [teams] = auctionState.teams;
  const [players] = auctionState.players;

  const [currentBid, setCurrentBid] = useState(0);
  const [currentLeader, setCurrentLeader] = useState(null);
  const [timer, setTimer] = useState(TIMER_DURATION);
  const [timerRunning, setTimerRunning] = useState(false);
  const [bidLog, setBidLog] = useState([]);
  const [soldBanner, setSoldBanner] = useState(null);
  const [selectedSet, setSelectedSet] = useState(PLAYER_SET_TABS[0].id);
  const [activePowerCard, setActivePowerCard] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showRTMModal, setShowRTMModal] = useState(false);
  const [resetSelections, setResetSelections] = useState([]);
  const [mockReleased, setMockReleased] = useState(false);
  const [mockSpent, setMockSpent] = useState(0);
  const timerRef = useRef(null);
  const logRef = useRef(null);

  // Reset when new player comes up
  useEffect(() => {
    if (activePlayer) {
      setCurrentBid(activePlayer.basePrice);
      setCurrentLeader(null);
      setTimer(TIMER_DURATION);
      setTimerRunning(true);
      setSoldBanner(null);
      setBidLog(prev => [
        { type: "start", text: `Auction started for ${activePlayer.name}`, time: now(), color: "var(--blue)" },
        ...prev,
      ]);
    } else {
      setTimerRunning(false);
    }
  }, [activePlayer?.id]);

  // Timer countdown
  useEffect(() => {
    if (!timerRunning) return;
    timerRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setTimerRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerRunning]);

  // Listen for bids from socket
  useEffect(() => {
    const unsub = socket.on("bid:placed", ({ teamId, amount }) => {
      setCurrentBid(amount);
      setCurrentLeader(teamId);
      setTimer(TIMER_DURATION); // reset timer on new bid
      setTimerRunning(true);
      const team = TEAMS.find(t => t.id === teamId);
      setBidLog(prev => [
        { type: "bid", text: `${team?.short || teamId} bid ${fmt(amount)}`, time: now(), color: "var(--gold)" },
        ...prev,
      ]);
      scrollLog();
    });
    return unsub;
  }, []);

  // Listen for sold/unsold
  useEffect(() => {
    const unsubSold = socket.on("auction:sold", ({ playerId, teamId, price }) => {
      const team = TEAMS.find(t => t.id === teamId);
      setSoldBanner({ type: "sold", team, price });
      setTimerRunning(false);
      setBidLog(prev => [
        { type: "sold", text: `SOLD to ${team?.short} for ${fmt(price)}`, time: now(), color: "#22c55e" },
        ...prev,
      ]);
    });
    const unsubUnsold = socket.on("auction:unsold", () => {
      setSoldBanner({ type: "unsold" });
      setTimerRunning(false);
      setBidLog(prev => [
        { type: "unsold", text: "UNSOLD — no bids placed", time: now(), color: "#ef4444" },
        ...prev,
      ]);
    });
    return () => { unsubSold(); unsubUnsold(); };
  }, []);

  const handleBid = (amount) => {
    if (!myTeam || !auctionLive) return;
    socket.emit("bid:placed", { teamId: myTeam.id, amount });
    // Optimistically update
    setCurrentBid(amount);
    setCurrentLeader(myTeam.id);
    setTimer(TIMER_DURATION);
    setTimerRunning(true);
    setBidLog(prev => [
      { type: "bid", text: `You (${myTeam.short}) bid ${fmt(amount)}`, time: now(), color: "var(--gold)" },
      ...prev,
    ]);
    setMockSpent(amount);
  };

  const scrollLog = () => {
    if (logRef.current) logRef.current.scrollTop = 0;
  };

  const myTeamData = teams.find(t => t.id === myTeam?.id) || myTeam;
  const soldPlayers = players.filter(p => p.sold);
  const totalPurse = myTeam?.budget || 0;
  const remainingPurse = Math.max(0, totalPurse - Math.max(myTeamData?.spent || 0, mockSpent));
  const selectedSetRole = PLAYER_SET_TABS.find(t => t.id === selectedSet)?.role || "Batter";
  const setPlayers = players.filter(p => p.role === selectedSetRole);
  const auctionStatus = soldBanner
    ? soldBanner.type === "sold"
      ? "SOLD"
      : "UNSOLD"
    : activePlayer
      ? "LIVE"
      : "WAITING FOR AUCTIONEER";
  const resetCandidates = soldPlayers.slice(-8);
  const toggleResetSelection = (id) => {
    setResetSelections(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  };

  return (
    <MainLayout
      role={role}
      teamName={myTeam?.short}
      teamColor={myTeam?.color}
      budget={myTeam?.budget}
      spent={myTeamData?.spent || 0}
      onLogout={onLogout}
    >
      {/* SOLD / UNSOLD banner */}
      {soldBanner && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.8)",
          animation: "fadeUp 0.3s ease both",
        }}
          onClick={() => setSoldBanner(null)}
        >
          <div style={{
            background: "var(--surface)",
            border: `2px solid ${soldBanner.type === "sold" ? "#22c55e" : "#ef4444"}`,
            borderRadius: 20, padding: "48px 64px",
            textAlign: "center",
            animation: "sold-pop 0.5s cubic-bezier(.34,1.56,.64,1) both",
          }}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>
              {soldBanner.type === "sold" ? "🔨" : "❌"}
            </div>
            <div style={{
              fontFamily: "var(--font-display)",
              fontSize: "4rem", letterSpacing: "0.1em",
              color: soldBanner.type === "sold" ? "#22c55e" : "#ef4444",
            }}>
              {soldBanner.type === "sold" ? "SOLD!" : "UNSOLD"}
            </div>
            {soldBanner.type === "sold" && (
              <>
                <div style={{ fontFamily: "var(--font-ui)", fontSize: "1.2rem", color: "var(--gold)", marginTop: 8, fontWeight: 700 }}>
                  {soldBanner.team?.name}
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", color: "var(--text)", marginTop: 4 }}>
                  {fmt(soldBanner.price)}
                </div>
              </>
            )}
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: 16, fontFamily: "var(--font-ui)" }}>
              Click anywhere to continue
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
        {/* LEFT: Main auction stage */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Active player spotlight */}
          {activePlayer ? (
            <div style={{
              background: "var(--surface)",
              border: "1px solid rgba(250,192,0,0.25)",
              borderRadius: 16,
              padding: "28px",
              position: "relative",
              overflow: "hidden",
            }}>
              {/* Background glow */}
              <div style={{
                position: "absolute", top: -60, right: -60, width: 200, height: 200,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(250,192,0,0.08), transparent 70%)",
                pointerEvents: "none",
              }} />

              <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
                {/* Avatar */}
                <div style={{
                  width: 90, height: 90, borderRadius: "50%",
                  background: "var(--surface2)",
                  border: `3px solid ${ROLE_COLORS[activePlayer.role]?.border || "var(--gold)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 40, flexShrink: 0,
                  boxShadow: `0 0 30px ${ROLE_COLORS[activePlayer.role]?.border || "rgba(250,192,0,0.3)"}`,
                }}>
                  {activePlayer.img}
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
                    color: "var(--gold)",
                    letterSpacing: "0.06em",
                    lineHeight: 1,
                  }}>
                    {activePlayer.name}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <RoleBadge role={activePlayer.role} />
                    <Chip label={activePlayer.country} />
                    <Chip label={`${activePlayer.caps} Caps`} color="var(--blue)" />
                    <Chip label={`Rating ${activePlayer.rating}`} color="#22c55e" />
                  </div>
                </div>

                {/* Timer */}
                <div style={{ flexShrink: 0 }}>
                  <Timer seconds={timer} total={TIMER_DURATION} running={timerRunning} />
                </div>
              </div>

              <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <StatusPill status={auctionStatus} />
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setMockReleased(v => !v)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "1px solid var(--border)",
                      background: mockReleased ? "rgba(239,68,68,0.14)" : "var(--surface2)",
                      color: mockReleased ? "#ef4444" : "var(--text-dim)",
                      fontFamily: "var(--font-ui)",
                      fontSize: "0.7rem",
                      letterSpacing: "0.08em",
                      cursor: "pointer",
                    }}
                  >
                    {mockReleased ? "RELEASED" : "MARK RELEASED"}
                  </button>
                  {mockReleased && (
                    <button
                      onClick={() => setShowRTMModal(true)}
                      style={{
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid rgba(0,180,255,0.5)",
                        background: "rgba(0,180,255,0.12)",
                        color: "var(--blue)",
                        fontFamily: "var(--font-ui)",
                        fontSize: "0.7rem",
                        letterSpacing: "0.08em",
                        cursor: "pointer",
                      }}
                    >
                      RTM AVAILABLE
                    </button>
                  )}
                </div>
              </div>

              {/* Current bid display */}
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginTop: 24,
                padding: "16px 24px",
                borderRadius: 10,
                background: "var(--surface2)",
                border: "1px solid var(--border)",
              }}>
                <div>
                  <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase" }}>Current Bid</div>
                  <div style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "2.4rem",
                    color: "var(--gold)",
                    letterSpacing: "0.05em",
                    lineHeight: 1,
                    animation: "bid-flash 0.5s ease",
                  }}>
                    {fmt(currentBid)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase" }}>Leader</div>
                  {currentLeader ? (
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "#22c55e", letterSpacing: "0.1em" }}>
                      {TEAMS.find(t => t.id === currentLeader)?.short || currentLeader.toUpperCase()}
                    </div>
                  ) : (
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", color: "var(--text-dim)" }}>—</div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 16, padding: "60px",
              textAlign: "center",
            }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🎯</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "var(--text-dim)", letterSpacing: "0.1em" }}>
                WAITING FOR NEXT PLAYER
              </div>
              <div style={{ fontFamily: "var(--font-ui)", fontSize: "0.85rem", color: "var(--text-dim)", marginTop: 8 }}>
                {role === "admin" ? "Go to Players tab to start a bid" : "Admin will start the next auction soon"}
              </div>
            </div>
          )}

          {/* Teams budget overview */}
          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "16px 20px",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12, fontFamily: "var(--font-ui)" }}>
              Team Budgets
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8 }}>
              {teams.map(team => {
                const rem = team.budget - team.spent;
                const pct = (team.spent / team.budget) * 100;
                const isLeading = currentLeader === team.id;
                return (
                  <div key={team.id} style={{
                    padding: "8px 10px", borderRadius: 8,
                    background: isLeading ? `${team.color}15` : "var(--surface2)",
                    border: `1px solid ${isLeading ? `${team.color}66` : "var(--border)"}`,
                    transition: "all 0.3s",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: team.color, fontFamily: "var(--font-ui)" }}>{team.short}</span>
                      {isLeading && <span style={{ fontSize: "0.6rem", color: "#22c55e", fontFamily: "var(--font-ui)", fontWeight: 700 }}>LEAD</span>}
                    </div>
                    <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: pct > 80 ? "#ef4444" : team.color, borderRadius: 2 }} />
                    </div>
                    <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginTop: 4, fontFamily: "var(--font-ui)" }}>{fmt(rem)} left</div>
                  </div>
                );
              })}
            </div>
          </div>

          {!auctionLive && (
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 14, padding: "16px 20px",
            }}>
              <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12, fontFamily: "var(--font-ui)" }}>
                Player Sets
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                {PLAYER_SET_TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedSet(tab.id)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: selectedSet === tab.id ? "1px solid var(--gold)" : "1px solid var(--border)",
                      background: selectedSet === tab.id ? "rgba(250,192,0,0.15)" : "var(--surface2)",
                      color: selectedSet === tab.id ? "var(--gold)" : "var(--text-dim)",
                      fontFamily: "var(--font-ui)",
                      fontSize: "0.72rem",
                      letterSpacing: "0.07em",
                      cursor: "pointer",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 170, overflowY: "auto" }}>
                {setPlayers.map(p => (
                  <div key={p.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "6px 10px", borderRadius: 6, background: "var(--surface2)",
                    border: "1px solid var(--border)",
                  }}>
                    <span style={{ fontSize: "0.78rem", color: "var(--text)", fontFamily: "var(--font-ui)" }}>
                      {p.img} {p.name}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "var(--gold)", fontFamily: "var(--font-ui)" }}>
                      {fmt(p.basePrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bid log */}
          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "16px 20px",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12, fontFamily: "var(--font-ui)" }}>
              Bid Log
            </div>
            <div ref={logRef} style={{ maxHeight: 160, overflowY: "auto", display: "flex", flexDirection: "column", gap: 5 }}>
              {bidLog.length === 0 && (
                <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", fontFamily: "var(--font-ui)" }}>No activity yet</div>
              )}
              {bidLog.map((entry, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "5px 10px", borderRadius: 6, background: "var(--surface2)",
                  fontFamily: "var(--font-ui)", animation: i === 0 ? "bid-flash 0.5s ease" : "none",
                }}>
                  <span style={{ fontSize: "0.8rem", color: entry.color, fontWeight: 600 }}>{entry.text}</span>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>{entry.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Bid panel + sold list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "14px 16px", fontFamily: "var(--font-ui)",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>
              Purse
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InfoStat label="Total Purse" value={fmt(totalPurse)} valueColor="var(--gold)" />
              <InfoStat label="Remaining" value={fmt(remainingPurse)} valueColor={remainingPurse < totalPurse * 0.25 ? "#ef4444" : "#22c55e"} />
            </div>
          </div>

          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "14px 16px", fontFamily: "var(--font-ui)",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>
              Power Cards
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {POWER_CARDS.map(card => {
                const active = activePowerCard === card;
                return (
                  <button
                    key={card}
                    onClick={() => setActivePowerCard(card)}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: active ? "1px solid var(--gold)" : "1px solid var(--border)",
                      background: active ? "rgba(250,192,0,0.14)" : "var(--surface2)",
                      color: active ? "var(--gold)" : "var(--text)",
                      fontFamily: "var(--font-ui)",
                      fontSize: "0.8rem",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    {card}
                  </button>
                );
              })}
            </div>
            {activePowerCard && (
              <div style={{ marginTop: 8, fontSize: "0.72rem", color: "#22c55e", letterSpacing: "0.08em" }}>
                Power Activated: {activePowerCard}
              </div>
            )}
          </div>

          {role === "franchise" && (
            <BidPanel
              currentBid={currentBid}
              currentLeader={currentLeader}
              myTeamId={myTeam?.id}
              myTeamShort={myTeam?.short}
              budget={myTeam?.budget}
              spent={myTeamData?.spent || 0}
              onBid={handleBid}
              disabled={!auctionLive || !activePlayer}
            />
          )}

          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "14px 16px", fontFamily: "var(--font-ui)",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>
              Team Composition
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InfoStat label="Batsman" value="4" />
              <InfoStat label="WK" value="1" />
              <InfoStat label="AR" value="2" />
              <InfoStat label="Bowler" value="3" />
            </div>
            <button
              onClick={() => setShowResetModal(true)}
              style={{
                marginTop: 10,
                width: "100%",
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid rgba(250,192,0,0.35)",
                background: "rgba(250,192,0,0.08)",
                color: "var(--gold)",
                fontFamily: "var(--font-ui)",
                fontSize: "0.75rem",
                letterSpacing: "0.1em",
                cursor: "pointer",
              }}
            >
              OPEN RESET WINDOW
            </button>
          </div>

          {/* Recent sold */}
          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "16px",
          }}>
            <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10, fontFamily: "var(--font-ui)" }}>
              Recently Sold ({soldPlayers.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 300, overflowY: "auto" }}>
              {soldPlayers.slice(-8).reverse().map(p => {
                const team = TEAMS.find(t => t.id === p.soldTo);
                return (
                  <div key={p.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "6px 10px", borderRadius: 6, background: "var(--surface2)",
                  }}>
                    <div>
                      <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text)", fontFamily: "var(--font-ui)" }}>{p.name}</div>
                      <div style={{ fontSize: "0.65rem", color: team?.color || "var(--text-dim)", fontFamily: "var(--font-ui)" }}>{team?.short}</div>
                    </div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--gold)", fontFamily: "var(--font-ui)" }}>{fmt(p.soldPrice)}</div>
                  </div>
                );
              })}
              {soldPlayers.length === 0 && (
                <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-ui)" }}>No players sold yet</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showResetModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 220,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.78)",
        }}
          onClick={() => setShowResetModal(false)}
        >
          <div style={{
            width: "min(560px, 92vw)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            padding: 18,
            fontFamily: "var(--font-ui)",
          }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--gold)", letterSpacing: "0.08em", marginBottom: 8 }}>
              Reset Window
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", marginBottom: 12 }}>
              Select up to 2 players
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }}>
              {resetCandidates.map(p => (
                <label key={p.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  gap: 8, padding: "8px 10px", borderRadius: 8, background: "var(--surface2)",
                  border: "1px solid var(--border)", cursor: "pointer",
                }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--text)" }}>
                    <input
                      type="checkbox"
                      checked={resetSelections.includes(p.id)}
                      onChange={() => toggleResetSelection(p.id)}
                      disabled={!resetSelections.includes(p.id) && resetSelections.length >= 2}
                      style={{ marginRight: 8 }}
                    />
                    {p.name}
                  </span>
                  <span style={{ fontSize: "0.76rem", color: "var(--gold)" }}>{fmt(p.soldPrice || 0)}</span>
                </label>
              ))}
              {resetCandidates.length === 0 && (
                <div style={{ fontSize: "0.78rem", color: "var(--text-dim)" }}>No sold players yet. This is a visual mock window.</div>
              )}
            </div>
            <div style={{
              marginTop: 12,
              padding: "10px 12px",
              borderRadius: 8,
              background: "rgba(34,197,94,0.08)",
              border: "1px solid rgba(34,197,94,0.2)",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 8,
            }}>
              <div style={{ fontSize: "0.78rem", color: "var(--text)" }}>Player 1 refund: <span style={{ color: "#22c55e" }}>75%</span></div>
              <div style={{ fontSize: "0.78rem", color: "var(--text)" }}>Player 2 refund: <span style={{ color: "#22c55e" }}>50%</span></div>
            </div>
            <button
              onClick={() => setShowResetModal(false)}
              style={{
                marginTop: 12, width: "100%",
                padding: "9px 10px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--surface2)",
                color: "var(--text-dim)",
                fontFamily: "var(--font-ui)",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showRTMModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 220,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.78)",
        }}
          onClick={() => setShowRTMModal(false)}
        >
          <div style={{
            width: "min(420px, 92vw)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            padding: 18,
            textAlign: "center",
            fontFamily: "var(--font-ui)",
          }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--blue)", letterSpacing: "0.08em", marginBottom: 8 }}>
              Match or Raise Bid
            </div>
            <div style={{ fontSize: "0.84rem", color: "var(--text-dim)", marginBottom: 14 }}>
              RTM option is available for released player.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={modalActionBtn("rgba(0,180,255,0.12)", "var(--blue)")}>Match</button>
              <button style={modalActionBtn("rgba(250,192,0,0.12)", "var(--gold)")}>Raise</button>
            </div>
            <button
              onClick={() => setShowRTMModal(false)}
              style={{
                marginTop: 8, width: "100%",
                padding: "9px 10px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--surface2)",
                color: "var(--text-dim)",
                fontFamily: "var(--font-ui)",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

function RoleBadge({ role }) {
  const rc = ROLE_COLORS[role] || ROLE_COLORS["Batter"];
  return (
    <span style={{
      fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em",
      padding: "2px 10px", borderRadius: 4,
      background: rc.bg, border: `1px solid ${rc.border}`, color: rc.text,
      textTransform: "uppercase", fontFamily: "var(--font-ui)",
    }}>
      {role}
    </span>
  );
}

function Chip({ label, color = "var(--text-dim)" }) {
  return (
    <span style={{
      fontSize: "0.7rem", fontWeight: 600, padding: "2px 10px",
      borderRadius: 4, background: "var(--surface2)",
      border: "1px solid var(--border)", color,
      fontFamily: "var(--font-ui)", letterSpacing: "0.05em",
    }}>
      {label}
    </span>
  );
}

function StatusPill({ status }) {
  const colors = {
    LIVE: "#22c55e",
    SOLD: "#22c55e",
    UNSOLD: "#ef4444",
    "WAITING FOR AUCTIONEER": "var(--text-dim)",
  };
  return (
    <div style={{
      display: "inline-flex", alignItems: "center",
      padding: "4px 10px", borderRadius: 999,
      border: `1px solid ${colors[status] || "var(--border)"}`,
      color: colors[status] || "var(--text)",
      background: "var(--surface2)",
      fontFamily: "var(--font-ui)",
      fontSize: "0.7rem",
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      fontWeight: 700,
    }}>
      {status}
    </div>
  );
}

function InfoStat({ label, value, valueColor = "var(--text)" }) {
  return (
    <div style={{
      padding: "8px 10px",
      borderRadius: 8,
      background: "var(--surface2)",
      border: "1px solid var(--border)",
    }}>
      <div style={{ fontSize: "0.62rem", color: "var(--text-dim)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: "0.86rem", color: valueColor, marginTop: 2, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function modalActionBtn(bg, color) {
  return {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: bg,
    color,
    fontFamily: "var(--font-ui)",
    cursor: "pointer",
    fontWeight: 700,
    letterSpacing: "0.06em",
  };
}

function now() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
