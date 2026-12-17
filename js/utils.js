const $ = (s) => document.querySelector(s),
  p2 = (n) => String(n).padStart(2, "0"),
  E = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const ds = (d) =>
    d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()),
  pd = (s) => new Date(s + "T00:00"),
  uid = () => Math.random().toString(36).slice(2, 10);
const fd = (t) =>
  new Date(t).toLocaleString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const toast = (m) => {
  const t = $("#ts");
  t.textContent = m;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 2600);
};
const url = (u) => {
  u = u.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : null;
};
function fmtSW(ms) {
  ms = Math.max(0, ms);
  const t = Math.floor(ms / 10),
    cs = t % 100,
    s = Math.floor(t / 100) % 60,
    m = Math.floor(t / 6000);
  return p2(m) + ":" + p2(s) + "." + p2(cs);
}
function fmtDur(ms) {
  const s = Math.ceil(Math.max(0, ms) / 1000),
    m = Math.floor(s / 60);
  return p2(m) + ":" + p2(s % 60);
}
// Alarm sounds (Mixkit free sound effects, hosted in assets/sounds/ so they work offline).
const ALARM_SOUNDS = {
  digital: { name: "Digital beep", file: "assets/sounds/digital.mp3" },
  classic: { name: "Classic alarm", file: "assets/sounds/classic.mp3" },
  morning: { name: "Morning clock", file: "assets/sounds/morning.mp3" },
  tone: { name: "Alarm tone", file: "assets/sounds/tone.mp3" },
  buzzer: { name: "Buzzer", file: "assets/sounds/buzzer.mp3" },
  beep: { name: "Beep", file: "assets/sounds/beep.mp3" },
  rooster: { name: "Rooster", file: "assets/sounds/rooster.mp3" },
};
function wz(z) {
  return new Date().toLocaleTimeString("en", {
    timeZone: z,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}
