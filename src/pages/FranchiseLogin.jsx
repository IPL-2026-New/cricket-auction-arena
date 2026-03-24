import { useState } from "react";
import { TEAMS, TEAM_PINS } from "../lib/api.js";
import { GLOBAL_STYLES } from "../lib/theme.js";

export default function FranchiseLogin({ onLogin }) {
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=select team, 2=enter pin

  const handleTeamSelect = (team) => {
    setSelectedTeam(team);
    setPin("");
    setError("");
    setStep(2);
  };

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      if (pin === TEAM_PINS[selectedTeam.id]) {
        onLogin(selectedTeam);
      } else {
        setError("Incorrect PIN. Try again.");
        setPin("");
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse 120% 80% at 50% 0%, #0a1628 0%, #050b14 55%, #000408 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-ui)",
        padding: 20,
      }}
    >
      <style>{GLOBAL_STYLES}</style>

      <div style={{ width: "100%", maxWidth: step === 1 ? 700 : 420, animation: "fadeUp 0.5s ease both" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "rgba(0,180,255,0.1)",
            border: "1px solid rgba(0,180,255,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 16px",
          }}>
            🏏
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "2.2rem", letterSpacing: "0.1em",
            color: "var(--blue)", margin: 0,
          }}>
            FRANCHISE LOGIN
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--text-dim)", marginTop: 6, letterSpacing: "0.1em" }}>
            {step === 1 ? "SELECT YOUR TEAM" : `ENTER PIN FOR ${selectedTeam?.short}`}
          </p>
        </div>

        {/* Step 1: Team grid */}
        {step === 1 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))",
            gap: 12,
          }}>
            {TEAMS.map(team => (
              <button
                key={team.id}
                onClick={() => handleTeamSelect(team)}
                style={{
                  padding: "20px 16px",
                  borderRadius: 12,
                  border: `1px solid ${team.color}44`,
                  background: `${team.color}0d`,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  textAlign: "center",
                  fontFamily: "var(--font-ui)",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.borderColor = `${team.color}99`;
                  e.currentTarget.style.boxShadow = `0 8px 24px ${team.color}22`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "";
                  e.currentTarget.style.borderColor = `${team.color}44`;
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <div style={{ height: 2, background: team.color, position: "absolute", top: 0, left: 0, right: 0 }} />
                <div style={{ fontSize: 28, marginBottom: 8 }}>{team.logo}</div>
                <div style={{ fontWeight: 700, color: team.color, fontSize: "1rem", letterSpacing: "0.08em" }}>{team.short}</div>
                <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginTop: 3, letterSpacing: "0.05em" }}>{team.name}</div>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: PIN */}
        {step === 2 && (
          <div
            style={{
              background: "rgba(10,22,40,0.9)",
              border: `1px solid ${selectedTeam.color}44`,
              borderRadius: 20,
              padding: "36px",
              boxShadow: `0 0 60px ${selectedTeam.color}11, 0 24px 64px rgba(0,0,0,0.6)`,
            }}
          >
            {/* Team badge */}
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                background: `${selectedTeam.color}22`,
                border: `1px solid ${selectedTeam.color}55`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 26, margin: "0 auto 10px",
              }}>
                {selectedTeam.logo}
              </div>
              <div style={{ fontWeight: 700, color: selectedTeam.color, fontSize: "1.1rem", letterSpacing: "0.08em" }}>
                {selectedTeam.name}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: "0.7rem", color: "var(--text-dim)", letterSpacing: "0.15em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
                Team PIN
              </label>
              <input
                type="password"
                value={pin}
                onChange={e => { setPin(e.target.value); setError(""); }}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                placeholder="Enter 4-digit PIN"
                maxLength={4}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 10,
                  border: `1px solid ${error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"}`,
                  background: "rgba(255,255,255,0.04)",
                  color: "var(--text)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "1.1rem",
                  letterSpacing: "0.3em",
                  outline: "none",
                  boxSizing: "border-box",
                  textAlign: "center",
                }}
                onFocus={e => { e.target.style.borderColor = `${selectedTeam.color}77`; }}
                onBlur={e => { e.target.style.borderColor = error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"; }}
              />
              {error && <p style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: 6 }}>⚠ {error}</p>}
              <p style={{ fontSize: "0.68rem", color: "var(--text-dim)", marginTop: 6, letterSpacing: "0.08em" }}>
                HINT: PIN starts with position+1 (CSK=1234, MI=2345…)
              </p>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading || pin.length < 4}
              style={{
                width: "100%",
                padding: "13px",
                borderRadius: 10,
                border: "none",
                background: pin.length < 4 || loading
                  ? "rgba(255,255,255,0.08)"
                  : `linear-gradient(135deg, ${selectedTeam.color}cc, ${selectedTeam.color})`,
                color: pin.length < 4 || loading ? "var(--text-dim)" : "#000",
                fontFamily: "var(--font-display)",
                fontSize: "1.15rem",
                letterSpacing: "0.15em",
                cursor: pin.length < 4 || loading ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                marginBottom: 12,
              }}
            >
              {loading ? "VERIFYING..." : "JOIN AUCTION"}
            </button>

            <button
              onClick={() => setStep(1)}
              style={{
                width: "100%", padding: "8px",
                borderRadius: 8, border: "1px solid var(--border)",
                background: "transparent", color: "var(--text-dim)",
                fontFamily: "var(--font-ui)", fontSize: "0.8rem",
                cursor: "pointer", letterSpacing: "0.1em",
              }}
            >
              ← CHANGE TEAM
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
