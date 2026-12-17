const PR = {
  hi: [
    "High",
    "var(--r)",
    "🔥",
    "repeating-linear-gradient(45deg,#ff3b3b 0 8px,#ffb03a 8px 16px)",
  ],
  md: [
    "Medium",
    "#ff9a3d",
    "⚡",
    "repeating-linear-gradient(-45deg,#ffb03a 0 7px,#ffd23f 7px 14px)",
  ],
  lo: [
    "Low",
    "var(--g)",
    "🌿",
    "radial-gradient(circle at 3px 3px,#c9f8dc 1.4px,transparent 1.6px) 0 0/9px 9px,#2fbf71",
  ],
};
function normPr(g) {
  const pp = (g && g.pr) || "";
  return (
    {
      hi: "hi",
      high: "hi",
      af: "md",
      kn: "md",
      ex: "lo",
      fr: "lo",
      md: "md",
      lo: "lo",
    }[String(pp).toLowerCase()] || "md"
  );
}
const CATT = {
  Work: { e: "💼", c: "#4da3ff", g: "linear-gradient(160deg,#274156,#3d6f9e)" },
  CA: { e: "🧮", c: "#9db8ff", g: "linear-gradient(160deg,#1d2f6e,#a8861d)" },
  Career: {
    e: "🚀",
    c: "#b79bff",
    g: "linear-gradient(160deg,#3b1d6e,#7b3dff)",
  },
  College: {
    e: "🎓",
    c: "#56ccf2",
    g: "linear-gradient(160deg,#0f4c81,#38bdf8)",
  },
  Health: {
    e: "❤️",
    c: "#ff7d95",
    g: "linear-gradient(160deg,#7a1430,#ff4d6d)",
  },
  Sports: {
    e: "🏆",
    c: "#ffb03a",
    g: "linear-gradient(160deg,#8a3b00,#ff9a3d)",
  },
  Food: { e: "🍎", c: "#3ddc84", g: "linear-gradient(160deg,#14532d,#4ade80)" },
  Shopping: {
    e: "🛍️",
    c: "#f472b6",
    g: "linear-gradient(160deg,#831843,#f472b6)",
  },
  Other: {
    e: "✨",
    c: "#8b92a1",
    g: "linear-gradient(160deg,#3a3f4a,#8b92a1)",
  },
};
function catThemeName(name) {
  if (/chartered\s+account|accountancy/i.test(String(name || "")))
    return CATT.CA;
  const key = Object.keys(CATT).find(
    (k) =>
      k.toLowerCase() ==
      String(name || "")
        .trim()
        .toLowerCase(),
  );
  if (key) return CATT[key];
  const cols = [
    ["#4da3ff", "linear-gradient(160deg,#274156,#3d6f9e)"],
    ["#3ddc84", "linear-gradient(160deg,#14532d,#4ade80)"],
    ["#f472b6", "linear-gradient(160deg,#831843,#f472b6)"],
    ["#ffb03a", "linear-gradient(160deg,#8a3b00,#ff9a3d)"],
    ["#56ccf2", "linear-gradient(160deg,#0f4c81,#38bdf8)"],
    ["#b79bff", "linear-gradient(160deg,#3b1d6e,#7b3dff)"],
  ];
  let h = 0;
  String(name || "")
    .split("")
    .forEach((ch) => (h = (h * 31 + ch.charCodeAt(0)) >>> 0));
  const cc = cols[h % cols.length];
  return { e: "✨", c: cc[0], g: cc[1] };
}
function catTheme(g) {
  return catThemeName(cn(g));
}
function catShort(name) {
  const n = String(name || "Other")
    .trim()
    .replace(/\s+/g, " ");
  if (n.length <= 8) return n;
  if (/^chartered\s+account/i.test(n) || /accountancy/i.test(n)) return "CA";
  const w = n.split(" ");
  if (w.length >= 3) {
    const ini = w
      .map((x) => x[0])
      .join("")
      .toUpperCase();
    if (ini.length <= 5) return ini;
  }
  if (w.length > 1) return w[0].slice(0, 6) + "…";
  return n.slice(0, 6) + "…";
}
const CATS = [
    "Work",
    "CA",
    "Career",
    "College",
    "Health",
    "Sports",
    "Food",
    "Shopping",
    "Other",
  ],
  SC = [
    ["day", "Day", "y"],
    ["week", "Week", "g"],
    ["month", "Month", "b"],
    ["year", "Year", "r"],
  ];
const IC = {
  goals:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  nb: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V2H6.5A2.5 2.5 0 004 4.5zM4 19.5A2.5 2.5 0 006.5 22H20v-5"/>',
  an: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  ck: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  db: '<path d="M4 14a8 8 0 1 1 16 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.6"/>',
  se: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/>',
  sw: '<path d="M9 2h6M12 2v4M12 10v3l2 1.5"/><circle cx="12" cy="13" r="7"/>',
  tl: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/>',
  im: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 15l-5-5-9 9"/>',
  scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/>',
  resize: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  split:
    '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7l13 9M8 17L21 8"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/>',
  lk: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  bu: '<path d="M5 3h11l3 3v15H5zM8 3v5h8M8 21v-7h8v7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  undo: '<path d="M1 4v6h6M3.5 15a9 9 0 102.1-9.4L1 10"/>',
  cal: '<path d="M3 5h18v16H3zM16 3v4M8 3v4M3 10h18"/>',
  link: '<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/>',
  clip: '<path d="M21.4 11l-9.2 9.2a6 6 0 01-8.5-8.5l9.2-9.2a4 4 0 015.7 5.7l-9.2 9.2a2 2 0 01-2.8-2.8l8.5-8.5"/>',
  dl: '<path d="M21 15v4H3v-4M7 10l5 5 5-5M12 15V3"/>',
  up: '<path d="M21 15v4H3v-4M17 8l-5-5-5 5M12 3v12"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  l: '<path d="M15 18l-6-6 6-6"/>',
  r: '<path d="M9 6l6 6-6 6"/>',
};
const I = (n) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
const THEMES = {
  original: {
    name: "Original",
    tag: "The OG midnight grind 🌙",
    scheme: "dark",
    stk: [
      "🎯",
      "📚",
      "💪",
      "🏆",
      "✏️",
      "⭐",
      "🔥",
      "💡",
      "📅",
      "🍎",
      "🏃",
      "🎧",
      "🧠",
      "✅",
      "📝",
      "🚀",
    ],
    vars: {
      "--bg": "#14161a",
      "--p": "#1d2026",
      "--p2": "#262a32",
      "--ln": "#343944",
      "--tx": "#eceef2",
      "--mu": "#8b92a1",
      "--y": "#ffd23f",
      "--rad": "14px",
      "--font-head": "'Space Grotesk',system-ui,sans-serif",
      "--bgpat":
        "radial-gradient(600px 400px at 90% -5%,color-mix(in srgb,var(--y) 12%,transparent),transparent),radial-gradient(500px 400px at -5% 100%,color-mix(in srgb,var(--b) 12%,transparent),transparent),radial-gradient(#ffffff0d 1px,transparent 1px) 0 0/22px 22px",
    },
  },
  ironman: {
    name: "Iron Man",
    tag: "Arc-reactor energy ⚡",
    scheme: "dark",
    stk: ["⚙️", "🔧", "🤖", "🛠️", "💡", "🏭"],
    vars: {
      "--bg": "#140a0c",
      "--p": "#221114",
      "--p2": "#33181d",
      "--ln": "#8a3b2e",
      "--tx": "#fff1e6",
      "--mu": "#d29a8a",
      "--y": "#22d3ee",
      "--rad": "6px",
      "--font-head": "'Orbitron',sans-serif",
      "--bgpat":
        "repeating-radial-gradient(circle at 88% -10%,transparent 0 46px,color-mix(in srgb,var(--y) 9%,transparent) 46px 48px),radial-gradient(700px 420px at 88% -10%,color-mix(in srgb,var(--y) 16%,transparent),transparent),linear-gradient(160deg,transparent 60%,color-mix(in srgb,var(--ln) 22%,transparent))",
    },
  },
  captain: {
    name: "Captain America",
    tag: "Super-soldier discipline 🛡️",
    scheme: "dark",
    stk: ["🛡️", "⭐", "🎖️", "🏟️", "🧢"],
    vars: {
      "--bg": "#0a1226",
      "--p": "#101d3a",
      "--p2": "#1b2f5c",
      "--ln": "#3f62a6",
      "--tx": "#eef4ff",
      "--mu": "#93a7cc",
      "--y": "#38bdf8",
      "--rad": "20px",
      "--font-head": "'Rajdhani',sans-serif",
      "--bgpat":
        "repeating-radial-gradient(circle at 50% -35%,transparent 0 70px,color-mix(in srgb,var(--y) 10%,transparent) 70px 72px),radial-gradient(650px 380px at 50% -30%,color-mix(in srgb,var(--y) 14%,transparent),transparent),repeating-linear-gradient(180deg,transparent 0 118px,color-mix(in srgb,var(--r) 7%,transparent) 118px 126px)",
    },
  },
  baahubali: {
    name: "Baahubali",
    tag: "Royal beast mode 👑",
    scheme: "dark",
    stk: ["👑", "🏰", "🐘", "🗡️", "🌴"],
    vars: {
      "--bg": "#170d08",
      "--p": "#251307",
      "--p2": "#3d2008",
      "--ln": "#8a6420",
      "--tx": "#fdeed3",
      "--mu": "#c9a582",
      "--y": "#ffd23f",
      "--rad": "20px",
      "--font-head": "'Cinzel',serif",
      "--bgpat":
        "radial-gradient(circle at 50% 0,color-mix(in srgb,var(--y) 14%,transparent),transparent 55%),radial-gradient(#ffffff10 1.5px,transparent 1.6px) 0 0/26px 26px,repeating-linear-gradient(45deg,transparent 0 34px,color-mix(in srgb,var(--ln) 18%,transparent) 34px 36px)",
    },
  },
  doom: {
    name: "Dr Doom",
    tag: "Emperor mode 😤",
    scheme: "dark",
    stk: ["💀", "🌑", "⚔️", "🔮"],
    vars: {
      "--bg": "#08120c",
      "--p": "#0e2116",
      "--p2": "#17301f",
      "--ln": "#2f5d3f",
      "--tx": "#e8f5e9",
      "--mu": "#8fb996",
      "--y": "#ffd23f",
      "--rad": "4px",
      "--font-head": "'Marcellus',serif",
      "--bgpat":
        "repeating-linear-gradient(115deg,transparent 0 46px,color-mix(in srgb,var(--y) 6%,transparent) 46px 48px),radial-gradient(600px 400px at 10% 0%,color-mix(in srgb,var(--y) 10%,transparent),transparent),linear-gradient(180deg,color-mix(in srgb,var(--ln) 16%,transparent),transparent 40%)",
    },
  },
  kolkata: {
    name: "Kolkata",
    tag: "City of Joy rides 🌉",
    scheme: "dark",
    stk: ["🌉", "🚋", "🏛️", "🐟", "🍬"],
    vars: {
      "--bg": "#0d1b1e",
      "--p": "#132a2e",
      "--p2": "#1d3f44",
      "--ln": "#2f5d63",
      "--tx": "#e6f4f1",
      "--mu": "#8fb8b2",
      "--y": "#ffd23f",
      "--rad": "16px",
      "--font-head": "'Rajdhani',sans-serif",
      "--bgpat":
        "radial-gradient(700px 260px at 50% 115%,color-mix(in srgb,var(--y) 13%,transparent),transparent),repeating-radial-gradient(circle at 50% 118%,transparent 0 64px,color-mix(in srgb,var(--ln) 22%,transparent) 64px 66px),linear-gradient(transparent 0 calc(100% - 13px),color-mix(in srgb,var(--y) 10%,transparent) calc(100% - 13px))",
    },
  },
  spiderman: {
    name: "Spiderman",
    tag: "Your friendly neighbourhood focus 🕸️",
    scheme: "dark",
    stk: ["🕸️", "🕷️", "🦸", "💥", "🗽"],
    vars: {
      "--bg": "#0d1226",
      "--p": "#151d3d",
      "--p2": "#22306b",
      "--ln": "#b0303f",
      "--tx": "#eef2ff",
      "--mu": "#9aa7d0",
      "--y": "#ff4d5e",
      "--rad": "18px",
      "--font-head": "'Bangers',cursive",
      "--bgpat":
        "radial-gradient(#ffffff14 1.6px,transparent 1.7px) 0 0/14px 14px,radial-gradient(650px 420px at 90% -5%,color-mix(in srgb,var(--r) 18%,transparent),transparent),radial-gradient(550px 400px at -5% 105%,color-mix(in srgb,var(--b) 20%,transparent),transparent)",
    },
  },
};
let PST = {
  theme: "original",
  routines: [],
  activeRoutine: "",
  sound: "digital",
  soundVol: 80,
  guiScale: 100,
};
try {
  Object.assign(
    PST,
    JSON.parse(localStorage.getItem("goalz-settings") || "{}"),
  );
} catch (e) {}
if (!THEMES[PST.theme]) PST.theme = "original";
if (!ALARM_SOUNDS[PST.sound]) PST.sound = "digital";
PST.soundVol =
  PST.soundVol == null ? 80 : Math.min(100, Math.max(0, +PST.soundVol || 0));
PST.guiScale = Math.min(140, Math.max(60, parseInt(PST.guiScale) || 100));
delete PST.accent;
if (!Array.isArray(PST.routines)) PST.routines = [];
if (!PST.routines.some((r) => r.id == PST.activeRoutine))
  PST.activeRoutine = PST.routines[0] ? PST.routines[0].id : "";
const savePST = () => {
  scheduleSave();
};
function applyTheme() {
  if (!THEMES[PST.theme]) PST.theme = "original";
  delete PST.accent;
  const th = THEMES[PST.theme],
    r = document.documentElement;
  r.dataset.theme = PST.theme;
  Object.entries(th.vars).forEach(([k, v]) => r.style.setProperty(k, v));
  r.style.colorScheme = th.scheme;
  r.style.zoom = (PST.guiScale || 100) / 100;
}
