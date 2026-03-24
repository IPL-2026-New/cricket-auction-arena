import Navbar from "./Navbar.jsx";

export default function MainLayout({ role, teamName, teamColor, budget, spent, onLogout, children }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--dark)", color: "var(--text)" }}>
      <Navbar
        role={role}
        teamName={teamName}
        teamColor={teamColor}
        budget={budget}
        spent={spent}
        onLogout={onLogout}
      />
      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 20px" }}>
        {children}
      </main>
    </div>
  );
}
