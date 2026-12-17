function fmt12(t) {
  if (!/^\d{1,2}:\d{2}$/.test(t || "")) return t || "--:--";
  const d = new Date(),
    pp = String(t).split(":").map(Number);
  d.setHours(pp[0], pp[1], 0, 0);
  return d.toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
function activeRoutine() {
  return (
    PST.routines.find((r) => r.id == PST.activeRoutine) ||
    PST.routines[0] ||
    null
  );
}
function sortRoutineItems(items) {
  return [...items]
    .filter((it) => String(it.label || "").trim())
    .sort((a, b) =>
      String(a.time || "99:99").localeCompare(String(b.time || "99:99")),
    );
}
function routineText(r) {
  const rt = r || activeRoutine();
  if (!rt) return "";
  const items = sortRoutineItems(rt.items || []);
  return (
    (rt.name || "My Daily Routine") +
    "\n\n" +
    items
      .map((it) => fmt12(it.time) + " - " + it.label + " [" + it.type + "]")
      .join("\n")
  );
}
function settingsV() {
  setTimeout(async () => {
    try {
      const e = document.getElementById("st-est");
      if (e && navigator.storage && navigator.storage.estimate) {
        const es = await navigator.storage.estimate();
        e.textContent =
          "Browser storage used: approx " +
          ((es.usage || 0) < 1024
            ? (es.usage || 0) + " B"
            : Math.round((es.usage || 0) / 1024) + " KB") +
          " of " +
          (es.quota ? Math.round(es.quota / 1048576) + " MB" : "unknown") +
          " allowed";
      }
    } catch (err) {}
  }, 60);
  const act = activeRoutine();
  return `<div class="fact-hero"><div><h2 style="margin:0">Settings</h2><div style="color:var(--mu);font-size:13px;margin-top:4px">Control room 🏭 · make GOALZ yours, tune the machine</div></div><div style="font-size:40px">🏭</div></div>
<div class="fact-panel"><b>🎨 Personalization</b><div style="color:var(--mu);font-size:13px;margin:6px 0 10px">Theme presets change the whole look of the app instantly.</div><div class="thgrid">${Object.entries(
    THEMES,
  )
    .map(
      ([k, th]) =>
        `<button type="button" class="thcard ${PST.theme == k ? "sel" : ""}" data-a="setTheme" data-i="${k}"><span class="thstrip">${[th.vars["--bg"], th.vars["--p2"], th.vars["--ln"], th.vars["--y"]].map((c) => `<i style="background:${c}"></i>`).join("")}</span><span class="thname">${th.name}</span><span class="thtag">${th.tag || ""}</span></button>`,
    )
    .join(
      "",
    )}</div><div style="color:var(--mu);font-size:13px;margin-top:8px">Current theme: <b style="color:var(--tx)">${(THEMES[PST.theme] || THEMES.original).name}</b> · accent is built into each theme</div><label style="margin-top:12px">GUI scale <span id="guiscale-lab" style="color:var(--tx)">${PST.guiScale || 100}%</span><input type="range" min="60" max="140" step="5" value="${PST.guiScale || 100}" data-c="guiscale" style="width:100%;accent-color:var(--y)"></label><div style="color:var(--mu);font-size:12px;margin-top:4px">Makes the whole interface bigger or smaller. Applies instantly and stays after reload.</div></div>
<div class="fact-panel"><b>🔊 Alarm sound</b><div style="color:var(--mu);font-size:13px;margin:6px 0 10px">Used by alarms and the focus-timer finish sound. Tap a sound to choose it and hear a preview.</div><div class="sndgrid">${Object.entries(
    ALARM_SOUNDS,
  )
    .map(
      ([k, s]) =>
        `<div class="sndrow ${PST.sound == k ? "sel" : ""}"><button type="button" class="sndmain" data-a="setSound" data-i="${k}"><span>${E(s.name)}</span>${PST.sound == k ? '<span class="chip" style="--c:var(--g)">On</span>' : ""}</button><button type="button" class="btn sm b" data-a="sndPrev" data-i="${k}">▶ Preview</button></div>`,
    )
    .join(
      "",
    )}</div><label style="margin-top:12px">Volume <span id="sndvol-lab" style="color:var(--tx)">${PST.soundVol}%</span><input type="range" min="0" max="100" step="5" value="${PST.soundVol}" data-c="sndvol" style="width:100%;accent-color:var(--y)"></label><div style="color:var(--mu);font-size:11px;margin-top:6px">Sounds: Mixkit free sound effects (mixkit.co). Alarms ring while GOALZ is open in a browser tab.</div></div>
<div class="fact-panel"><b>⏰ Daily Routine Presets</b><div style="color:var(--mu);font-size:13px;margin:6px 0">Create your own presets - nothing is created for you by default. Downloads and “Add blocks” use the active preset.</div><div class="top"><div class="seg" style="flex-wrap:wrap">${PST.routines.map((r) => `<button class="btn sm ${act && act.id == r.id ? "on" : ""}" data-a="rtSel" data-i="${r.id}">${E(r.name)}</button>`).join("")}</div><button class="btn g sm" data-a="rtNew">${I("plus")} New preset</button></div>${act ? `<label style="margin-top:12px">Preset name<input class="in" id="rt-name" data-c="rtname" value="${E(act.name)}" placeholder="Preset 1"></label><div id="rt-items">${act.items.map((it, i) => `<div class="taskrow"><input type="time" class="in" style="max-width:118px" data-rt="${i}" data-f="time" value="${E(it.time || "")}"><input class="in" data-rt="${i}" data-f="label" placeholder="Activity e.g. Deep study block" value="${E(it.label || "")}"><select class="in" style="max-width:132px;margin:0" data-rt="${i}" data-f="type">${["study", "revision", "exercise", "meal", "break", "other", "sleep"].map((tp) => `<option value="${tp}" ${it.type == tp ? "selected" : ""}>${tp}</option>`).join("")}</select><button type="button" class="btn sm r" data-a="rtDel" data-i="${i}" title="Remove slot">✕</button></div>`).join("")}</div><div class="top"><button class="btn sm b" data-a="rtAddSlot">+ Add time slot</button><button class="btn sm b" data-a="rtDup">Duplicate preset</button><button class="btn sm r" data-a="rtDelPreset">Delete preset</button></div><div class="tlout" style="display:block">${E(routineText(act) || "Add at least one time slot with an activity.")}</div><div class="top" style="margin-top:12px"><button class="btn g" data-a="rtPdf">${I("dl")} Download PDF</button><button class="btn b" data-a="rtTxt">${I("dl")} Download TXT</button><button class="btn g" data-a="rtApply">+ Add study blocks to today</button></div>` : '<div style="color:var(--mu);font-size:13px;margin-top:10px">No preset yet. Tap “+ New preset”, rename it, and add your time slots.</div>'}</div>
<div class="fact-panel"><b>💾 Storage on this device</b><div id="st-est" style="color:var(--mu);font-size:13px;margin-top:6px">Checking storage...</div><div style="color:var(--mu);font-size:13px;margin-top:4px">Your goals and notes live in this browser on this device. Export a backup regularly - it is your safety net.</div></div>
${bkp()}`;
}
