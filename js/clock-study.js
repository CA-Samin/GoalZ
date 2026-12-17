/* GOALZ Clock study tools: persisted study cycles and session history. */
(() => {
  "use strict";
  const KEY = "goalz-clock-study-v1";
  const read = () => {
    try {
      return Object.assign(
        {
          mode: "focus",
          running: false,
          endsAt: 0,
          remainingMs: 0,
          focus: 25,
          shortBreak: 5,
          longBreak: 15,
          cycles: 4,
          cycle: 0,
          subject: "",
          topic: "",
          sessions: [],
        },
        JSON.parse(localStorage.getItem(KEY) || "{}"),
      );
    } catch {
      return {
        mode: "focus",
        running: false,
        endsAt: 0,
        remainingMs: 0,
        focus: 25,
        shortBreak: 5,
        longBreak: 15,
        cycles: 4,
        cycle: 0,
        subject: "",
        topic: "",
        sessions: [],
      };
    }
  };
  let s = read(),
    timer = null;
  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  };
  const esc = (x) =>
    String(x || "").replace(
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
  const remaining = () =>
    s.running
      ? Math.max(0, s.endsAt - Date.now())
      : s.remainingMs ||
        (s.mode === "focus"
          ? s.focus * 60000
          : (s.cycle > 0 && s.cycle % s.cycles === 0
              ? s.longBreak
              : s.shortBreak) * 60000);
  function panel() {
    const root = document.querySelector("#mn"),
      h = root && root.querySelector("h2");
    if (!root || !h || h.textContent.trim() !== "Clock") return;
    let box = document.getElementById("gz-study-cycle");
    if (!box) {
      box = document.createElement("section");
      box.id = "gz-study-cycle";
      box.className = "card";
      box.style.cssText = "border-color:var(--g);margin-top:14px";
      box.innerHTML =
        '<h3 style="margin:0 0 6px">Study cycle & session log</h3><p style="color:var(--mu);margin:0 0 10px;font-size:13px">A saved focus timer that resumes after refresh. Sessions are stored on this device.</p><div class="rw"><label>Subject<input class="in" id="gz-subject" maxlength="60" placeholder="e.g. CA Final — FR"></label><label>Chapter / topic<input class="in" id="gz-topic" maxlength="80" placeholder="e.g. Ind AS 115"></label></div><div class="rw"><label>Focus minutes<input class="in" id="gz-focus" type="number" min="1" max="240"></label><label>Short break<input class="in" id="gz-short" type="number" min="1" max="60"></label><label>Long break<input class="in" id="gz-long" type="number" min="1" max="120"></label><label>Long break every<input class="in" id="gz-cycles" type="number" min="2" max="12"></label></div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><strong id="gz-clock-readout" aria-live="polite" style="font-size:30px;font-variant-numeric:tabular-nums"></strong><span id="gz-clock-mode" style="color:var(--mu)"></span><button class="btn g" id="gz-start"></button><button class="btn r" id="gz-reset">Reset cycle</button></div><p id="gz-clock-msg" role="status" style="min-height:1.4em;color:var(--g)"></p><h4 style="margin:8px 0">Recent study sessions</h4><div id="gz-session-list"></div><p style="color:var(--mu);font-size:12px;margin-bottom:0">Browser alarms may not sound when this page is closed or suspended. Keep the app open and allow notifications; for dependable wake-up alarms use your device’s clock app.</p>';
      root.appendChild(box);
    }
  }
  const put = (id, v) => {
    const e = document.getElementById(id);
    if (e && e.value != v) e.value = v;
  };
  function draw() {
    panel();
    const box = document.getElementById("gz-study-cycle");
    if (!box) return;
    put("gz-subject", s.subject);
    put("gz-topic", s.topic);
    put("gz-focus", s.focus);
    put("gz-short", s.shortBreak);
    put("gz-long", s.longBreak);
    put("gz-cycles", s.cycles);
    const rem = remaining(),
      m = Math.floor(rem / 60000),
      sec = Math.floor((rem % 60000) / 1000);
    const r = document.getElementById("gz-clock-readout");
    const rv = String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
    if (r && r.textContent !== rv) r.textContent = rv;
    const mode = document.getElementById("gz-clock-mode");
    const mv =
      s.mode === "focus" ? "Focus session " + (s.cycle + 1) : "Break time";
    if (mode && mode.textContent !== mv) mode.textContent = mv;
    const b = document.getElementById("gz-start");
    const bv = s.running ? "Pause" : "Start";
    if (b && b.textContent !== bv) b.textContent = bv;
    const list = document.getElementById("gz-session-list");
    const lh =
      s.sessions
        .slice(0, 8)
        .map(
          (x) =>
            '<div style="padding:6px 0;border-bottom:1px solid var(--ln)"><b>' +
            esc(x.subject || "Study session") +
            "</b>" +
            (x.topic ? " · " + esc(x.topic) : "") +
            " — " +
            x.minutes +
            ' min <small style="color:var(--mu)">' +
            new Date(x.at).toLocaleString() +
            "</small></div>",
        )
        .join("") ||
      '<span style="color:var(--mu)">No completed sessions yet.</span>';
    if (list && list.innerHTML !== lh) list.innerHTML = lh;
  }
  function tick() {
    if (s.running && Date.now() >= s.endsAt) {
      s.running = false;
      if (s.mode === "focus") {
        const now = Date.now();
        s.sessions.unshift({
          subject: s.subject,
          topic: s.topic,
          minutes: s.focus,
          at: now,
        });
        s.sessions = s.sessions.slice(0, 100);
        s.cycle++;
        persist();
        try {
          const id = "study-" + now;
          S.goals.push({
            id,
            t:
              "Study: " +
              (s.subject || "Focus session") +
              (s.topic ? " — " + s.topic : ""),
            scope: "day",
            date: ds(new Date()),
            pr: "md",
            cat: "CA",
            catx: "",
            note: "Completed focus session (" + s.focus + " minutes).",
            files: [],
            links: [],
            rel: [],
            tasks: [],
            repeat: "",
            done: true,
            failed: false,
            del: false,
            cr: now,
            ua: now,
            doneAt: now,
          });
          save();
        } catch {}
        const msg = document.getElementById("gz-clock-msg");
        if (msg)
          msg.textContent =
            "Focus complete. Session saved to history and Goals.";
        s.remainingMs = 0;
        s.mode = "break";
      } else {
        s.remainingMs = 0;
        s.mode = "focus";
        const msg = document.getElementById("gz-clock-msg");
        if (msg)
          msg.textContent = "Break complete. Ready for the next focus session.";
      }
      persist();
    }
    draw();
  }
  function bind() {
    document.addEventListener("input", (e) => {
      const id = e.target.id;
      if (id === "gz-subject") s.subject = e.target.value;
      if (id === "gz-topic") s.topic = e.target.value;
      if (id === "gz-focus")
        s.focus = Math.min(240, Math.max(1, +e.target.value || 25));
      if (id === "gz-short")
        s.shortBreak = Math.min(60, Math.max(1, +e.target.value || 5));
      if (id === "gz-long")
        s.longBreak = Math.min(120, Math.max(1, +e.target.value || 15));
      if (id === "gz-cycles")
        s.cycles = Math.min(12, Math.max(2, +e.target.value || 4));
      if (id.startsWith("gz-")) persist();
    });
    document.addEventListener("click", (e) => {
      if (e.target.id === "gz-start") {
        if (s.running) {
          s.remainingMs = remaining();
          s.running = false;
          s.endsAt = 0;
        } else {
          s.running = true;
          s.endsAt =
            Date.now() +
            (s.remainingMs ||
              (s.mode === "focus"
                ? s.focus
                : s.cycle > 0 && s.cycle % s.cycles === 0
                  ? s.longBreak
                  : s.shortBreak) * 60000);
        }
        persist();
        draw();
      }
      if (e.target.id === "gz-reset") {
        s.running = false;
        s.endsAt = 0;
        s.remainingMs = 0;
        s.mode = "focus";
        s.cycle = 0;
        persist();
        const msg = document.getElementById("gz-clock-msg");
        if (msg) msg.textContent = "Cycle reset.";
        draw();
      }
    });
    new MutationObserver(draw).observe(
      document.getElementById("mn") || document.body,
      { childList: true, subtree: true },
    );
    draw();
    timer = setInterval(tick, 500);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  else bind();
})();
