import { useState } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { GLOBAL_STYLES } from "./lib/theme.js";
import { PLAYERS as INITIAL_PLAYERS, TEAMS as INITIAL_TEAMS } from "./lib/api.js";


import LandingPage from "./pages/LandingPage.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import FranchiseLogin from "./pages/FranchiseLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import FranchiseDashboard from "./pages/FranchiseDashboard.jsx";
import AuctionRoom from "./pages/AuctionRoom.jsx";

// ── Pages / routes ────────────────────────────────────────────────────────────
// landing → adminLogin / franchiseLogin → adminDashboard / franchiseDashboard
// Both dashboard views can go to auctionRoom



export default function App() {
  const [page, setPage] = useState("landing");
  // "landing" | "adminLogin" | "franchiseLogin"
  // | "adminDashboard" | "adminAuction"
  // | "franchiseDashboard" | "franchiseAuction"

  const [myTeam, setMyTeam] = useState(null);

  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [activePlayer, setActivePlayer] = useState(null);
  const [auctionLive, setAuctionLive] = useState(false);

  const auctionState = {
    players: [players, setPlayers],
    teams: [teams, setTeams],
    activePlayer: [activePlayer, setActivePlayer],
    auctionLive: [auctionLive, setAuctionLive],
  };

  // ── Navigation helpers ───────────────────────────────────────────────────
  const handleAdminLogin = () => setPage("adminDashboard");
  const handleFranchiseLogin = (team) => { setMyTeam(team); setPage("franchiseDashboard"); };
  const handleLogout = () => { setPage("landing"); setMyTeam(null); };

  return (
    <>
      <style>{GLOBAL_STYLES}</style>

      {page === "landing" && (
        <LandingPage
          onAdminLogin={() => setPage("adminLogin")}
          onFranchiseLogin={() => setPage("franchiseLogin")}
        />
      )}

      {page === "adminLogin" && (
        <AdminLogin onLogin={handleAdminLogin} />
      )}

      {page === "franchiseLogin" && (
        <FranchiseLogin onLogin={handleFranchiseLogin} />
      )}

      {page === "adminDashboard" && (
        <AdminDashboard
          onLogout={handleLogout}
          onEnterAuction={() => setPage("adminAuction")}
          auctionState={auctionState}
        />
      )}

      {page === "adminAuction" && (
        <AuctionRoom
          role="admin"
          myTeam={null}
          auctionState={auctionState}
          onLogout={handleLogout}
        />
      )}

      {page === "franchiseDashboard" && (
        <FranchiseDashboard
          myTeam={myTeam}
          auctionState={auctionState}
          onLogout={handleLogout}
          onEnterAuction={() => setPage("franchiseAuction")}
        />
      )}

      {page === "franchiseAuction" && (
        <AuctionRoom
          role="franchise"
          myTeam={myTeam}
          auctionState={auctionState}
          onLogout={handleLogout}
        />
      )}
      <SpeedInsights />
    </>
  );
}
