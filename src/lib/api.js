// ─── MOCK DATA ──────────────────────────────────────────────────────────────

export const TEAMS = [
  { id: "csk", name: "Chennai Super Kings", short: "CSK", color: "#FFD700", logo: "🦁", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "mi",  name: "Mumbai Indians",      short: "MI",  color: "#004BA0", logo: "🔵", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "rcb", name: "Royal Challengers",   short: "RCB", color: "#EC1C24", logo: "🔴", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "kkr", name: "Kolkata Knight Riders",short: "KKR",color: "#3A225D", logo: "🟣", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "dc",  name: "Delhi Capitals",      short: "DC",  color: "#17479E", logo: "💙", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "srh", name: "Sunrisers Hyderabad", short: "SRH", color: "#F7A721", logo: "🧡", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "gt",  name: "Gujarat Titans",      short: "GT",  color: "#1C1C59", logo: "🔷", budget: 9000, spent: 0, maxPlayers: 25 },
  { id: "lsg", name: "Lucknow Super Giants",short: "LSG", color: "#A0DBFF", logo: "🩵", budget: 9000, spent: 0, maxPlayers: 25 },
];

export const TEAM_PINS = {
  csk: "1234", mi: "2345", rcb: "3456", kkr: "4567",
  dc: "5678", srh: "6789", gt: "7890", lsg: "8901",
};

export const ADMIN_PASSWORD = "admin123";

export const PLAYERS = [
  // Batters
  { id: 1,  name: "Virat Kohli",      role: "Batter",       country: "India",       basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 98, caps: 265 },
  { id: 2,  name: "Rohit Sharma",     role: "Batter",       country: "India",       basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 96, caps: 237 },
  { id: 3,  name: "David Warner",     role: "Batter",       country: "Australia",   basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 94, caps: 192 },
  { id: 4,  name: "KL Rahul",         role: "Batter",       country: "India",       basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 91, caps: 178 },
  { id: 5,  name: "Faf du Plessis",   role: "Batter",       country: "S. Africa",   basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 88, caps: 143 },
  { id: 6,  name: "Shubman Gill",     role: "Batter",       country: "India",       basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 89, caps: 87  },
  { id: 7,  name: "Jos Buttler",      role: "Batter",       country: "England",     basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "🏏", rating: 93, caps: 161 },
  { id: 8,  name: "Quinton de Kock",  role: "WK-Batter",    country: "S. Africa",   basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "🧤", rating: 87, caps: 134 },
  // All-rounders
  { id: 9,  name: "Ben Stokes",       role: "All-Rounder",  country: "England",     basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 97, caps: 189 },
  { id: 10, name: "Hardik Pandya",    role: "All-Rounder",  country: "India",       basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 92, caps: 152 },
  { id: 11, name: "Andre Russell",    role: "All-Rounder",  country: "W. Indies",   basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 95, caps: 174 },
  { id: 12, name: "Suryakumar Yadav", role: "All-Rounder",  country: "India",       basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 96, caps: 133 },
  { id: 13, name: "Glenn Maxwell",    role: "All-Rounder",  country: "Australia",   basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 90, caps: 168 },
  { id: 14, name: "Ravindra Jadeja",  role: "All-Rounder",  country: "India",       basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 91, caps: 198 },
  // Bowlers
  { id: 15, name: "Jasprit Bumrah",   role: "Bowler",       country: "India",       basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 99, caps: 146 },
  { id: 16, name: "Pat Cummins",      role: "Bowler",       country: "Australia",   basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 95, caps: 167 },
  { id: 17, name: "Mohammed Shami",   role: "Bowler",       country: "India",       basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 90, caps: 131 },
  { id: 18, name: "Trent Boult",      role: "Bowler",       country: "New Zealand", basePrice: 100, sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 88, caps: 155 },
  { id: 19, name: "Rashid Khan",      role: "Bowler",       country: "Afghanistan", basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 97, caps: 143 },
  { id: 20, name: "Yuzvendra Chahal", role: "Bowler",       country: "India",       basePrice: 75,  sold: false, soldTo: null, soldPrice: null, img: "🎯", rating: 87, caps: 139 },
  { id: 21, name: "Sunil Narine",     role: "All-Rounder",  country: "W. Indies",   basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "⭐", rating: 93, caps: 177 },
  { id: 22, name: "MS Dhoni",         role: "WK-Batter",    country: "India",       basePrice: 200, sold: false, soldTo: null, soldPrice: null, img: "🧤", rating: 99, caps: 350 },
  { id: 23, name: "Rishabh Pant",     role: "WK-Batter",    country: "India",       basePrice: 150, sold: false, soldTo: null, soldPrice: null, img: "🧤", rating: 93, caps: 98  },
  { id: 24, name: "Heinrich Klaasen", role: "WK-Batter",    country: "S. Africa",   basePrice: 75,  sold: false, soldTo: null, soldPrice: null, img: "🧤", rating: 86, caps: 87  },
];

export const ROLE_COLORS = {
  "Batter":      { bg: "rgba(250,192,0,0.15)",  border: "rgba(250,192,0,0.5)",  text: "#fac000" },
  "WK-Batter":   { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.5)", text: "#a855f7" },
  "All-Rounder": { bg: "rgba(34,197,94,0.15)",  border: "rgba(34,197,94,0.5)",  text: "#22c55e" },
  "Bowler":      { bg: "rgba(0,180,255,0.15)",  border: "rgba(0,180,255,0.5)",  text: "#00b4ff" },
};

// Lakhs formatter
export const fmt = (val) => {
  if (val >= 100) return `₹${(val / 100).toFixed(2)}Cr`;
  return `₹${val}L`;
};
