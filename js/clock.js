const swElapsed = () =>
  SW.run ? SW.elapsed + Date.now() - SW.start : SW.elapsed;
const fcRemain = () =>
  FC.run ? Math.max(0, FC.endsAt - Date.now()) : FC.remain;

function repTxt(a) {
  if (!a.days.length) return "One-time";
  if (a.days.length == 7) return "Every day";
  const n = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return a.days.map((d) => n[d]).join(" · ");
}
function beep() {
  try {
    ACtx = ACtx || new (window.AudioContext || window.webkitAudioContext)();
    if (ACtx.state == "suspended") ACtx.resume();
    [0, 0.28, 0.56].forEach((o) => {
      const os = ACtx.createOscillator(),
        gn = ACtx.createGain();
      os.frequency.value = 880;
      gn.gain.setValueAtTime(0.0001, ACtx.currentTime + o);
      gn.gain.exponentialRampToValueAtTime(0.25, ACtx.currentTime + o + 0.03);
      gn.gain.exponentialRampToValueAtTime(0.0001, ACtx.currentTime + o + 0.22);
      os.connect(gn);
      gn.connect(ACtx.destination);
      os.start(ACtx.currentTime + o);
      os.stop(ACtx.currentTime + o + 0.25);
    });
  } catch (e) {}
}
let alarmAudio = null,
  prevAudio = null,
  prevTimer = null,
  vibInt = null;
function sndDef(k) {
  return ALARM_SOUNDS[k] || ALARM_SOUNDS[PST.sound] || ALARM_SOUNDS.digital;
}
function sndVol() {
  const v = +PST.soundVol;
  return (isNaN(v) ? 80 : Math.min(100, Math.max(0, v))) / 100;
}
function stopAlarmSound() {
  if (alarmAudio) {
    try {
      alarmAudio.pause();
    } catch (e) {}
    alarmAudio = null;
  }
}
function playAlarmSound(loop) {
  stopAlarmSound();
  const a = new Audio(sndDef().file);
  a.loop = !!loop;
  a.volume = sndVol();
  alarmAudio = a;
  return a
    .play()
    .then(() => {
      if (alarmAudio !== a) {
        a.pause();
        return false;
      }
      return true;
    })
    .catch(() => {
      if (alarmAudio === a) alarmAudio = null;
      return false;
    });
}
function previewAlarmSound(key) {
  if (prevAudio) {
    try {
      prevAudio.pause();
    } catch (e) {}
    prevAudio = null;
  }
  clearTimeout(prevTimer);
  const a = new Audio(sndDef(key).file);
  a.volume = sndVol();
  prevAudio = a;
  a.play().catch(() => {});
  prevTimer = setTimeout(() => {
    if (prevAudio === a) {
      a.pause();
      prevAudio = null;
    }
  }, 6000);
}
function stopVibrate() {
  if (vibInt) {
    clearInterval(vibInt);
    vibInt = null;
  }
  try {
    navigator.vibrate && navigator.vibrate(0);
  } catch (e) {}
}
function startVibrate() {
  stopVibrate();
  const vib = () => {
    try {
      navigator.vibrate && navigator.vibrate([300, 150, 300, 150]);
    } catch (e) {}
  };
  vib();
  vibInt = setInterval(vib, 3000);
}
function stopRing() {
  RING = null;
  if (ringInt) clearInterval(ringInt);
  ringInt = null;
  stopAlarmSound();
  stopVibrate();
  const r = $("#rg");
  if (r) r.innerHTML = "";
}
function fireAlarm(a) {
  if (RING && RING.id == a.id) return;
  RING = a;
  a.lastFired = ds(new Date());
  saveCK();
  const now = new Date();
  $("#rg").innerHTML =
    `<div class="ov" style="z-index:60"><div class="mo ck-ringmo" style="text-align:center;border-color:var(--r)"><div class="ck-ringic">${I("ck")}</div><h3 style="font-size:28px;margin:4px 0">${E(a.label || "Alarm")}</h3><div style="color:var(--mu)">${now.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })} · ${a.time}</div><div class="top" style="justify-content:center;margin-top:16px"><button class="btn b" data-a="alSnooze">Snooze 5 min</button><button class="btn r" data-a="alDismiss">Dismiss</button></div></div></div>`;
  playAlarmSound(true).then((ok) => {
    if (!ok && RING) ringInt = setInterval(beep, 5000);
  });
  startVibrate();
  try {
    if (window.Notification && Notification.permission == "granted")
      new Notification(a.label || "GOALZ alarm", { body: "Time: " + a.time });
  } catch (e) {}
}
function nextAlarm() {
  let best = null;
  const now = Date.now();
  CK.alarms
    .filter((a) => a.enabled)
    .forEach((a) => {
      let dt = null;
      if (a.snoozeUntil && a.snoozeUntil > now) dt = new Date(a.snoozeUntil);
      else {
        const hm = a.time.split(":").map(Number);
        for (let i = 0; i < 8; i++) {
          const d = new Date(now);
          d.setDate(d.getDate() + i);
          d.setHours(hm[0], hm[1], 0, 0);
          if (d.getTime() <= now) continue;
          if (a.days.length && !a.days.includes(d.getDay())) continue;
          dt = d;
          break;
        }
      }
      if (dt && (!best || dt.getTime() < best.dt))
        best = { dt: dt.getTime(), a };
    });
  return best;
}
function nextText() {
  const n = nextAlarm();
  if (!n) return "No alarm set";
  const diff = n.dt - Date.now(),
    h = Math.floor(diff / 3600000),
    m = Math.floor((diff % 3600000) / 60000);
  return (
    "Next: " +
    n.a.time +
    " (" +
    (n.a.label || "Alarm") +
    ") - in " +
    h +
    "h " +
    p2(m) +
    "m"
  );
}
function tickClock() {
  const now = Date.now();
  if (SW.run) {
    const el = $("#sw-time");
    if (el) {
      const ms = swElapsed();
      el.textContent = fmtSW(ms);
      const r = $("#sw-ring");
      if (r) {
        const C = 326.7;
        r.style.strokeDashoffset = C * (1 - (ms % 60000) / 60000);
        r.style.stroke =
          "hsl(" + (190 + (Math.floor(ms / 1000) % 170)) + " 90% 62%)";
      }
    }
  }
  if (FC.run) {
    const rem = fcRemain();
    if (rem <= 0) {
      FC.run = false;
      FC.remain = 0;
      FC.done = true;
      FC.logged = false;
      persistFC();
      playAlarmSound(false).then((ok) => {
        if (!ok) beep();
      });
      toast("Focus time up");
      if (V.tab == "ck") render();
    } else {
      const t = $("#fc-time");
      if (t) t.textContent = fmtDur(rem);
      const b = $("#fc-bar");
      if (b)
        b.style.width = ((FC.min * 60000 - rem) / (FC.min * 60000)) * 100 + "%";
    }
  }
  const set = (id, v) => {
    const e = $(id);
    if (e) e.textContent = v;
  };
  if ($("#ex-d")) {
    const tgt = CK.exam ? pd(CK.exam).getTime() : 0,
      diff = tgt - now,
      msg = $("#ex-msg");
    if (!tgt) {
      set("#ex-d", "--");
      set("#ex-h", "--");
      set("#ex-m", "--");
      set("#ex-s", "--");
      if (msg) msg.textContent = "Pick your exam date above";
    } else if (diff <= 0) {
      set("#ex-d", "0");
      set("#ex-h", "0");
      set("#ex-m", "00");
      set("#ex-s", "00");
      if (msg) msg.textContent = "Exam time is here - all the best!";
    } else {
      set("#ex-d", Math.floor(diff / 86400000));
      set("#ex-h", Math.floor((diff % 86400000) / 3600000));
      set("#ex-m", p2(Math.floor((diff % 3600000) / 60000)));
      set("#ex-s", p2(Math.floor((diff % 60000) / 1000)));
      if (msg) msg.textContent = (CK.examLabel || "Exam") + " - " + CK.exam;
    }
  }
  set("#wz-local", wz(undefined));
  set("#wz-utc", wz("UTC"));
  set("#wz-ny", wz("America/New_York"));
  set("#al-next", nextText());
  set(
    "#ckst-sw",
    SW.run
      ? "Running - " + fmtSW(swElapsed())
      : CK.laps.length
        ? CK.laps.length + " lap(s) saved"
        : "Laps & splits",
  );
  set(
    "#ckst-fc",
    FC.run
      ? "Running - " + fmtDur(fcRemain())
      : FC.done
        ? "Finished - tap to log"
        : FC.min + " min preset ready",
  );
  set(
    "#ckst-exam",
    CK.exam
      ? Math.max(0, Math.floor((pd(CK.exam).getTime() - now) / 86400000)) +
          " days to go"
      : "Set your exam date",
  );
  set("#ckst-alarm", nextText());
  CK.alarms.forEach((a) => {
    if (!a.enabled || RING) return;
    const today = ds(new Date(now));
    if (a.snoozeUntil) {
      if (now >= a.snoozeUntil) {
        a.snoozeUntil = 0;
        fireAlarm(a);
      }
      return;
    }
    if (a.lastFired == today) return;
    const hm = a.time.split(":").map(Number),
      d = new Date(now);
    if (
      d.getHours() == hm[0] &&
      d.getMinutes() == hm[1] &&
      (!a.days.length || a.days.includes(d.getDay()))
    )
      fireAlarm(a);
  });
}
function clockV() {
  const sw = swElapsed(),
    C = 326.7,
    frac = (sw % 60000) / 60000,
    now = Date.now(),
    tgt = CK.exam ? pd(CK.exam).getTime() : 0,
    ed = tgt - now,
    dr = CK.draft || { time: "06:00", label: "" };
  const exD = !tgt ? "--" : ed <= 0 ? "0" : Math.floor(ed / 86400000),
    exH = !tgt ? "--" : ed <= 0 ? "0" : Math.floor((ed % 86400000) / 3600000),
    exM = !tgt ? "--" : ed <= 0 ? "00" : p2(Math.floor((ed % 3600000) / 60000)),
    exS = !tgt ? "--" : ed <= 0 ? "00" : p2(Math.floor((ed % 60000) / 1000));
  const exMsg = !tgt
    ? "Pick your exam date above"
    : ed <= 0
      ? "Exam time is here - all the best!"
      : (CK.examLabel || "Exam") + " - " + CK.exam;
  const laps = CK.laps,
    minL = laps.length ? Math.min(...laps.map((l) => l.split)) : 0,
    maxL = laps.length > 1 ? Math.max(...laps.map((l) => l.split)) : 0,
    rem = fcRemain(),
    canNotif =
      typeof Notification != "undefined" &&
      Notification.permission == "default";
  const als = [...CK.alarms].sort((a, b) => a.time.localeCompare(b.time));
  const view = CK.view || "menu",
    fname = {
      sw: "Stopwatch",
      fc: "Focus timer",
      exam: "Exam countdown",
      alarm: "Alarms",
    },
    feats = [
      [
        "sw",
        "Stopwatch",
        "Race yourself with laps and a colour ring",
        "sw",
        SW.run
          ? "Running - " + fmtSW(sw)
          : CK.laps.length
            ? CK.laps.length + " lap(s) saved"
            : "Laps & splits",
      ],
      [
        "fc",
        "Focus Timer",
        "Sprint, then log it as a goal",
        "goals",
        FC.run
          ? "Running - " + fmtDur(fcRemain())
          : FC.done
            ? "Finished - tap to log"
            : FC.min + " min preset ready",
      ],
      [
        "exam",
        "Exam Countdown",
        "Days left to your exam",
        "cal",
        CK.exam
          ? Math.max(0, Math.floor((pd(CK.exam).getTime() - now) / 86400000)) +
            " days to go"
          : "Set your exam date",
      ],
      ["alarm", "Alarms", "Wake-up calls with repeat days", "ck", nextText()],
    ];
  return `<h2>Clock</h2><div class="top"><span class="grow" style="color:var(--mu)">Your time lab - race yourself with the stopwatch, sprint with the focus timer, never miss a wake-up alarm, and count down to exam day.</span></div>
${view == "menu" ? `<div class="ckhub">${feats.map((f, fi) => `<button type="button" class="ckbig" style="--d:${fi}" data-a="ckView" data-i="${f[0]}"><span class="ckbigic">${I(f[3])}</span><span class="ckbigt">${f[1]}</span><span class="ckbigd">${f[2]}</span><span class="ckbigs" id="ckst-${f[0]}">${f[4]}</span></button>`).join("")}</div>` : `<div class="top"><button class="btn b sm" data-a="ckView" data-i="menu">${I("l")} All features</button><b class="grow" style="font-size:18px">${fname[view] || ""}</b></div>`}<div class="card${SW.run ? " ck-live" : ""}" style="text-align:center;${view == "sw" ? "" : "display:none"}"><b style="font-size:17px">Stopwatch</b><div style="color:var(--mu);font-size:12px;margin-bottom:8px">The ring fills every minute and changes colour as you run.</div><div style="position:relative;width:170px;height:170px;margin:4px auto"><svg width="170" height="170" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--p2)" stroke-width="9"/><circle id="sw-ring" cx="60" cy="60" r="52" fill="none" stroke="hsl(${190 + (Math.floor(sw / 1000) % 170)} 90% 62%)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 60 60)"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div id="sw-time" class="ck-time">${fmtSW(sw)}</div><small style="color:var(--mu)">${SW.run ? "running" : "paused"} · ${laps.length} lap${laps.length == 1 ? "" : "s"}</small></div></div><label style="max-width:340px;margin:6px auto;text-align:left">Session label<input class="in" id="sw-label" data-c="swlabel" placeholder="e.g. Study - FR (Accounts)" value="${E(CK.swLabel || "")}"></label><div class="top" style="justify-content:center;margin:0"><button class="btn g" data-a="ckGo">${SW.run ? "Pause" : "Start"}</button><button class="btn b" data-a="ckLap">${I("plus")} Lap</button><button class="btn r" data-a="ckReset">Reset</button></div>${laps.length ? `<div style="text-align:left;margin-top:14px"><b>Laps</b>${laps.map((l) => `<div class="laprow"><span style="min-width:52px">Lap ${l.n}</span><b>${fmtSW(l.split)}</b><span style="color:var(--mu)">${fmtSW(l.total)}</span>${laps.length > 1 && l.split == minL ? '<span class="chip" style="--c:var(--g)">fastest</span>' : laps.length > 1 && l.split == maxL ? '<span class="chip" style="--c:var(--y)">slowest</span>' : ""}</div>`).join("")}</div>` : '<div style="color:var(--mu);font-size:13px;margin-top:10px">Press Lap after Start to record splits.</div>'}</div>
<div class="card${FC.run ? " ck-live" : ""}" style="text-align:center;${view == "fc" ? "" : "display:none"}"><b style="font-size:17px">Focus timer</b><div style="color:var(--mu);font-size:12px;margin-bottom:8px">Pick a sprint. When it ends, log it straight into Goals as achieved.</div><div id="fc-time" style="font-size:42px;font-weight:700">${FC.done ? "00:00" : fmtDur(rem)}</div><div class="pg${FC.run ? " ck-shimmer" : ""}"><i id="fc-bar" style="width:${FC.done ? 100 : ((FC.min * 60000 - rem) / (FC.min * 60000)) * 100}%"></i></div><div class="top" style="justify-content:center"><div class="seg">${[25, 50, 90].map((m) => `<button class="btn sm ${FC.min == m ? "on" : ""}" data-a="fcPreset" data-i="${m}">${m}m</button>`).join("")}</div></div><div class="top" style="justify-content:center"><input type="number" id="fc-min" class="in" style="width:92px;margin:0" min="1" max="600" value="${FC.min}"><button class="btn sm b" data-a="fcCustom">Set minutes</button></div><label style="max-width:340px;margin:4px auto;text-align:left">What are you studying?<input class="in" id="fc-label" data-c="fclabel" placeholder="e.g. Accounts - AS 10" value="${E(CK.focusLabel || "")}"></label><div class="top" style="justify-content:center;margin:0"><button class="btn g" data-a="fcToggle">${FC.run ? "Pause" : FC.done ? "Start again" : "Start"}</button><button class="btn r" data-a="fcReset">Reset</button>${FC.done && !FC.logged ? '<button class="btn g" data-a="fcLog">✓ Log as achieved goal</button>' : ""}</div></div>
<div class="card" style="${view == "exam" ? "" : "display:none"}"><b style="font-size:17px">Exam countdown</b><div class="rw" style="margin-top:10px"><label>Exam name<input class="in" data-c="examlabel" value="${E(CK.examLabel || "")}" placeholder="CA Final"></label><label>Exam date<input type="date" class="in" data-c="exam" value="${E(CK.exam || "")}"></label></div><div class="kp ck-count" style="margin-top:4px"><div style="--c:var(--y)"><b id="ex-d">${exD}</b><span>days</span></div><div style="--c:var(--g)"><b id="ex-h">${exH}</b><span>hours</span></div><div style="--c:var(--b)"><b id="ex-m">${exM}</b><span>minutes</span></div><div style="--c:var(--r)"><b id="ex-s">${exS}</b><span>seconds</span></div></div><div id="ex-msg" style="color:var(--mu);font-size:13px">${E(exMsg)}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${[
    ["Local", "wz-local", undefined],
    ["UTC", "wz-utc", "UTC"],
    ["New York", "wz-ny", "America/New_York"],
  ]
    .map(
      (w) =>
        `<span class="chip">${w[0]}: <b id="${w[1]}">${wz(w[2])}</b></span>`,
    )
    .join("")}</div></div>
<div class="card" style="${view == "alarm" ? "" : "display:none"}"><b style="font-size:17px">Alarms</b><div id="al-next" style="color:var(--mu);font-size:13px;margin:6px 0 4px">${nextText()}</div><div style="color:var(--mu);font-size:12px">Alarms ring while GOALZ is open in a browser tab. ${canNotif ? "" : ""}</div>${canNotif ? '<button class="btn b sm" data-a="alNotify" style="margin:8px 0">Allow notifications</button>' : ""}<div class="rw" style="margin-top:12px"><label>Alarm time<input type="time" class="in" id="al-time" value="${E(dr.time || "06:00")}"></label><label>Label<input class="in" id="al-label" placeholder="Wake up · Study time" value="${E(dr.label || "")}"></label></div><label>Repeat days <span>(none selected = one-time)</span></label><div class="chips" style="margin-bottom:12px">${[
    [1, "Mon"],
    [2, "Tue"],
    [3, "Wed"],
    [4, "Thu"],
    [5, "Fri"],
    [6, "Sat"],
    [0, "Sun"],
  ]
    .map(
      (d) =>
        `<button type="button" class="chip dchip ${CK.draftDays.includes(d[0]) ? "on" : ""}" data-a="alDay" data-i="${d[0]}">${d[1]}</button>`,
    )
    .join(
      "",
    )}</div><button class="btn g" data-a="alAdd">${I("plus")} Add alarm</button>${als.length ? als.map((a) => `<div class="alrow"><div style="min-width:92px"><div style="font-size:24px;font-weight:700">${a.time}</div><small style="color:var(--mu)">${repTxt(a)}</small></div><div class="grow"><b>${E(a.label || "Alarm")}</b>${a.snoozeUntil ? '<div style="margin-top:4px"><span class="chip" style="--c:var(--b)">snoozed</span></div>' : ""}</div><button class="btn sm ${a.enabled ? "g" : ""}" data-a="alTog" data-i="${a.id}" aria-pressed="${!!a.enabled}">${a.enabled ? "On" : "Off"}</button><button class="btn r sm" data-a="alDel" data-i="${a.id}" aria-label="Delete alarm">${I("trash")}</button></div>`).join("") : '<div style="color:var(--mu);font-size:13px;margin-top:12px">No alarms yet. Set one above.</div>'}</div>`;
}
