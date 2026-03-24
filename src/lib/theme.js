// ─── GLOBAL THEME INJECTION ─────────────────────────────────────────────────
// Drop this once in your root component or index.css if preferred.
export const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: #020912; }

  :root {
    --gold: #fac000;
    --blue: #00b4ff;
    --dark: #020912;
    --surface: #0a1628;
    --surface2: #0f1e35;
    --border: rgba(255,255,255,0.07);
    --text: rgba(200,220,255,0.85);
    --text-dim: rgba(140,160,200,0.55);
    --font-display: 'Bebas Neue', 'Impact', sans-serif;
    --font-ui: 'Rajdhani', sans-serif;
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--dark); }
  ::-webkit-scrollbar-thumb { background: rgba(250,192,0,0.3); border-radius: 3px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.5; transform: scale(0.8); }
  }
  @keyframes shimmer-text {
    0%   { background-position: -400px 0; }
    100% { background-position: 400px 0; }
  }
  @keyframes countdown {
    from { stroke-dashoffset: 0; }
    to   { stroke-dashoffset: 283; }
  }
  @keyframes bid-flash {
    0%   { background: rgba(250,192,0,0.3); }
    100% { background: transparent; }
  }
  @keyframes sold-pop {
    0%   { transform: scale(0.5); opacity: 0; }
    60%  { transform: scale(1.15); opacity: 1; }
    100% { transform: scale(1); }
  }
`;
