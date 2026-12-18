$(".side").insertAdjacentHTML(
  "beforeend",
  [
    ["db", "Dashboard"],
    ["goals", "Goals"],
    ["nb", "Notebook"],
    ["ck", "Clock"],
    ["tl", "Tools"],
    ["an", "Analysis"],
    ["se", "Settings"],
  ]
    .map(
      (a) =>
        `<button class="nv" data-a="nav" data-i="${a[0]}">${I(a[0])}<span>${a[1]}</span></button>`,
    )
    .join(""),
);
applyTheme();
function render() {
  FL = [];
  $("#mn").innerHTML =
    V.tab == "db"
      ? dashV()
      : V.tab == "goals"
        ? goalsV()
        : V.tab == "nb"
          ? nbook()
          : V.tab == "ck"
            ? clockV()
            : V.tab == "tl"
              ? toolsV()
              : V.tab == "se"
                ? settingsV()
                : ana();
  document
    .querySelectorAll(".nv")
    .forEach((b) => b.classList.toggle("on", b.dataset.i == V.tab));
  $("#md").innerHTML = M ? modal() : PI ? prev() : "";
  if (V.tab == "nb" && V.note) {
    resolveNoteImgs();
    initNbBoxes();
  }
}
const A = {
  tog(i) {
    V.open[i] = !V.open[i];
    render();
  },
  fail(i) {
    const g = gg(i);
    if (!g || g.del) return;
    g.failed = !g.failed;
    if (g.failed) {
      g.done = false;
      g.doneAt = null;
    }
    g.ua = Date.now();
    save();
    render();
    toast(g.failed ? "Marked as failed" : "Failed mark removed");
  },
  ckView(i) {
    const tEl = $("#al-time"),
      lEl = $("#al-label");
    if (tEl && CK.draft) {
      CK.draft.time = tEl.value;
      CK.draft.label = lEl.value;
    }
    CK.view = i;
    saveCK();
    render();
  },
  tlRmImg(i) {
    TF.imgpdf.splice(+i, 1);
    tlRenderImgs();
    tlInfo("imgpdf", (TF.imgpdf || []).length + " image(s) selected");
  },
  tlView(i) {
    TL.view = i;
    saveTL();
    render();
  },
  async tlGo(i, t) {
    try {
      await tlRun(i, t);
    } catch (e) {
      toast(e && e.message ? e.message : "Something went wrong");
    }
  },
  nFmt(i, t) {
    nFmtOp(t.dataset.op, t.dataset.val);
  },
  nLink() {
    nLink();
  },
  prevf(i) {
    const f = FL[+i];
    if (f) openFilePreview(f);
  },
  prevM(i) {
    const f = M && M.files[+i];
    if (f) openFilePreview(f);
  },
  async pvDl() {
    if (!PVF) return;
    const b = await fileBlob(PVF);
    if (b) put(PVF.n, b);
    else toast("This backup kept only the file name");
  },
  pvClose() {
    const pvEl = document.getElementById("pv");
    if (pvEl) pvEl.innerHTML = "";
    if (PVURL) {
      URL.revokeObjectURL(PVURL);
      PVURL = "";
    }
    PVF = null;
  },
  anStatus(i) {
    V.anList = { kind: "status", key: i };
    render();
  },
  anList(i) {
    const pp = String(i).split(":");
    V.anList = { kind: pp[0], key: pp.slice(1).join(":") };
    render();
  },
  anBack() {
    V.anList = null;
    render();
  },
  gFilt(i) {
    const pp = String(i).split(":");
    V.gf[pp[0]] = pp.slice(1).join(":");
    render();
  },
  gClear() {
    V.gq = "";
    V.gf = { status: "all", cat: "all", pr: "all" };
    render();
  },
  gOpenNote(i) {
    V.tab = "nb";
    V.note = i;
    render();
  },
  calTog() {
    V.cal = !V.cal;
    render();
  },
  calPrev() {
    const d = pd(V.at);
    d.setDate(1);
    d.setMonth(d.getMonth() - 1);
    V.at = ds(d);
    render();
  },
  calNext() {
    const d = pd(V.at);
    d.setDate(1);
    d.setMonth(d.getMonth() + 1);
    V.at = ds(d);
    render();
  },
  calDay(i) {
    V.cal = false;
    V.scope = "day";
    V.at = i;
    render();
  },
  subAdd() {
    M.tasks.push({ id: uid(), text: "", done: false });
    render();
  },
  subDel(i) {
    M.tasks.splice(+i, 1);
    render();
  },
  carry(i) {
    const g = gg(i);
    if (g) {
      g.date = carryDate(g);
      g.ua = Date.now();
      save();
      render();
      toast("Moved to current period");
    }
  },
  dbCarryAll() {
    let nn = 0;
    const today = ds(new Date());
    S.goals.forEach((g) => {
      if (!g.del && !g.done && !g.failed && periodEnd(g) < today) {
        g.date = carryDate(g);
        g.ua = Date.now();
        nn++;
      }
    });
    save();
    render();
    toast(nn ? nn + " goal(s) carried to today" : "Nothing overdue to carry");
  },
  dbToday() {
    V.tab = "goals";
    V.scope = "day";
    V.at = ds(new Date());
    V.cal = false;
    render();
  },
  dbFocus() {
    V.tab = "ck";
    CK.view = "fc";
    saveCK();
    render();
  },
  calGo() {
    V.tab = "goals";
    V.cal = true;
    render();
  },
  setTheme(i) {
    PST.theme = i;
    savePST();
    applyTheme();
    makeStk();
    render();
  },
  setSound(i) {
    PST.sound = i;
    savePST();
    previewAlarmSound(i);
    render();
  },
  sndPrev(i) {
    previewAlarmSound(i);
  },
  rtNew() {
    let nn = PST.routines.length + 1,
      name = "Preset " + nn,
      k = 1;
    while (PST.routines.some((r) => r.name == name))
      name = "Preset " + (nn + k++);
    const r = {
      id: uid(),
      name,
      items: [
        { id: uid(), time: "06:00", label: "", type: "study" },
        { id: uid(), time: "08:00", label: "", type: "study" },
        { id: uid(), time: "20:00", label: "", type: "revision" },
      ],
    };
    PST.routines.push(r);
    PST.activeRoutine = r.id;
    savePST();
    render();
    toast("Preset created - rename it and add your slots");
  },
  rtSel(i) {
    PST.activeRoutine = i;
    savePST();
    render();
  },
  rtAddSlot() {
    const a = activeRoutine();
    if (!a) return toast("Create a preset first");
    a.items.push({ id: uid(), time: "", label: "", type: "study" });
    savePST();
    render();
  },
  rtDel(i) {
    const a = activeRoutine();
    if (a) {
      a.items.splice(+i, 1);
      savePST();
      render();
    }
  },
  rtDup() {
    const a = activeRoutine();
    if (!a) return;
    const c = JSON.parse(JSON.stringify(a));
    c.id = uid();
    c.name = a.name + " copy";
    c.items.forEach((it) => (it.id = uid()));
    PST.routines.push(c);
    PST.activeRoutine = c.id;
    savePST();
    render();
    toast("Preset duplicated");
  },
  rtDelPreset() {
    const a = activeRoutine();
    if (!a) return;
    PST.routines = PST.routines.filter((r) => r.id != a.id);
    PST.activeRoutine = PST.routines[0] ? PST.routines[0].id : "";
    savePST();
    render();
    toast("Preset deleted");
  },
  rtApply() {
    const a = activeRoutine();
    if (!a) return toast("Create a preset first");
    const items = sortRoutineItems(a.items).filter((it) =>
      ["study", "revision", "exercise"].includes(it.type),
    );
    if (!items.length)
      return toast("No study, revision or exercise slots in this preset");
    items.forEach((it) => {
      S.goals.push({
        id: uid(),
        t: fmt12(it.time) + " - " + it.label,
        scope: "day",
        date: ds(new Date()),
        pr: "md",
        cat: it.type == "exercise" ? "Health" : "CA",
        catx: "",
        note: "From routine preset: " + a.name,
        files: [],
        links: [],
        rel: [],
        tasks: [],
        repeat: "",
        done: false,
        failed: false,
        del: false,
        cr: Date.now(),
        ua: Date.now(),
      });
    });
    save();
    toast(items.length + " routine block(s) added to today");
    render();
  },
  rtPdf() {
    const a = activeRoutine();
    if (!a) return toast("Create a preset first");
    put(
      "daily-routine.pdf",
      new Blob([tlTextPdf(routineText(a), a.name || "My Daily Routine")], {
        type: "application/pdf",
      }),
    );
  },
  rtTxt() {
    const a = activeRoutine();
    if (!a) return toast("Create a preset first");
    put("daily-routine.txt", routineText(a));
  },
  ckGo() {
    if (SW.run) {
      SW.elapsed += Date.now() - SW.start;
      SW.run = false;
    } else {
      SW.start = Date.now();
      SW.run = true;
    }
    render();
  },
  ckLap() {
    const t = swElapsed();
    if (t <= 0) return toast("Start the stopwatch first");
    const prev = CK.laps.length ? CK.laps[CK.laps.length - 1].total : 0;
    CK.laps.push({ n: CK.laps.length + 1, split: t - prev, total: t });
    saveCK();
    render();
  },
  ckReset() {
    SW = { run: false, start: 0, elapsed: 0 };
    CK.laps = [];
    saveCK();
    render();
  },
  fcPreset(i) {
    FC.min = +i;
    FC.remain = FC.min * 60000;
    FC.run = false;
    FC.endsAt = 0;
    FC.done = false;
    FC.logged = false;
    persistFC();
    render();
  },
  fcCustom() {
    A.fcPreset(
      Math.min(600, Math.max(1, parseInt(($("#fc-min") || {}).value) || 25)),
    );
  },
  fcToggle() {
    if (FC.done) {
      FC.done = false;
      FC.logged = false;
      FC.remain = FC.min * 60000;
    }
    if (FC.run) {
      FC.remain = Math.max(0, FC.endsAt - Date.now());
      FC.run = false;
    } else {
      FC.endsAt = Date.now() + FC.remain;
      FC.run = true;
    }
    persistFC();
    render();
  },
  fcReset() {
    FC.run = false;
    FC.endsAt = 0;
    FC.remain = FC.min * 60000;
    FC.done = false;
    FC.logged = false;
    persistFC();
    render();
  },
  fcLog() {
    const now = Date.now();
    S.goals.push({
      id: uid(),
      t: (CK.focusLabel || "Focus study") + " - " + FC.min + " min",
      scope: "day",
      date: ds(new Date()),
      pr: "kn",
      cat: "CA",
      catx: "",
      note: "",
      files: [],
      links: [],
      rel: [],
      done: true,
      failed: false,
      del: false,
      cr: now,
      ua: now,
      doneAt: now,
    });
    FC.logged = true;
    persistFC();
    save();
    toast("Logged as achieved goal");
    render();
  },
  alDay(i) {
    const tEl = $("#al-time"),
      lEl = $("#al-label");
    if (tEl) CK.draft.time = tEl.value;
    if (lEl) CK.draft.label = lEl.value;
    const d = +i;
    CK.draftDays = CK.draftDays.includes(d)
      ? CK.draftDays.filter((x) => x != d)
      : [...CK.draftDays, d].sort((a, b) => a - b);
    saveCK();
    render();
  },
  alAdd() {
    const tEl = $("#al-time"),
      lEl = $("#al-label"),
      time = tEl ? tEl.value : "",
      label = lEl ? lEl.value.trim() : "";
    if (!time) return toast("Pick an alarm time");
    CK.alarms.push({
      id: uid(),
      time,
      label: label || "Alarm",
      days: [...CK.draftDays],
      enabled: true,
      lastFired: "",
      snoozeUntil: 0,
    });
    CK.alarms.sort((a, b) => a.time.localeCompare(b.time));
    CK.draft = { time, label: "" };
    saveCK();
    render();
    toast("Alarm set for " + time);
  },
  alTog(i) {
    const a = CK.alarms.find((x) => x.id == i);
    if (a) {
      a.enabled = !a.enabled;
      if (!a.enabled) a.snoozeUntil = 0;
      saveCK();
      render();
    }
  },
  alDel(i) {
    CK.alarms = CK.alarms.filter((x) => x.id != i);
    saveCK();
    render();
  },
  alNotify() {
    try {
      Notification.requestPermission().then(() => render());
    } catch (e) {}
  },
  alSnooze() {
    if (!RING) return;
    const a = CK.alarms.find((x) => x.id == RING.id);
    if (a) a.snoozeUntil = Date.now() + 300000;
    saveCK();
    stopRing();
    toast("Snoozed for 5 minutes");
  },
  alDismiss() {
    if (RING) {
      const a = CK.alarms.find((x) => x.id == RING.id);
      if (a) {
        if (!a.days.length) a.enabled = false;
        a.snoozeUntil = 0;
        saveCK();
      }
    }
    stopRing();
  },
  sc(i) {
    V.scope = i;
    render();
  },
  pv() {
    shift(-1);
    render();
  },
  nx() {
    shift(1);
    render();
  },
  td() {
    V.at = ds(new Date());
    render();
  },
  nav(i) {
    V.tab = i;
    V.note = null;
    render();
  },
  add() {
    M = {
      t: "",
      scope: V.scope,
      date: V.at,
      pr: "md",
      cat: "Work",
      catx: "",
      note: "",
      files: [],
      links: [],
      rel: [],
      repeat: "",
      tasks: [0, 1, 2].map(() => ({ id: uid(), text: "", done: false })),
    };
    render();
  },
  edt(i) {
    M = JSON.parse(JSON.stringify(gg(i)));
    M.pr = normPr(M);
    M.tasks = normTasks(M);
    M.repeat = M.repeat || "";
    M.files = M.files || [];
    M.links = M.links || [];
    M.rel = M.rel || [];
    render();
  },
  del(i) {
    gg(i).del = true;
    gg(i).ua = Date.now();
    save();
    render();
    toast("Goal deleted. You can undo it from the list");
  },
  und(i) {
    gg(i).del = false;
    gg(i).ua = Date.now();
    save();
    render();
  },
  cls() {
    M = null;
    render();
  },
  pr(i) {
    M.pr = i;
    render();
  },
  rmf(i) {
    M.files.splice(i, 1);
    render();
  },
  ok() {
    if (!M.t.trim()) return toast("Give your goal a title");
    M.tasks = (M.tasks || [])
      .filter((t) => String(t.text || "").trim())
      .map((t) => ({
        id: t.id || uid(),
        text: String(t.text).trim(),
        done: !!t.done,
      }));
    if (M.repeat == "none") M.repeat = "";
    const wasDone = M.id ? !!gg(M.id).done : false;
    M.ua = Date.now();
    if (M.id) {
      Object.assign(gg(M.id), M);
    } else {
      M.id = uid();
      M.done = false;
      M.failed = false;
      M.del = false;
      M.cr = Date.now();
      S.goals.push(M);
    }
    const tg = gg(M.id);
    if (tg.tasks.length) {
      if (tg.tasks.every((t) => t.done)) {
        if (!tg.done) {
          tg.done = true;
          tg.failed = false;
          tg.doneAt = Date.now();
          spawnNext(tg);
        }
      } else if (tg.done && !wasDone) {
        tg.done = false;
        tg.doneAt = null;
      }
    }
    save();
    V.scope = M.scope;
    V.at = M.date;
    M = null;
    render();
  },
  jump(i) {
    const g = gg(i);
    if (!g) return;
    V.tab = "goals";
    V.scope = g.scope;
    V.at = g.date;
    V.open[i] = 1;
    render();
  },
  async dlf(i, t, e) {
    e.preventDefault();
    const f = FL[i];
    const b = await fileBlob(f);
    if (!b) return toast("This backup type kept only the file name");
    put(f.n, b);
  },
  nn() {
    const sec = nbCurSection();
    const n = {
      id: uid(),
      t: "",
      cat: sec == "Goal related" ? "goal" : "other",
      catx:
        sec != "__all" && sec != "Goal related" && sec != "Other" ? sec : "",
      goal: "",
      body: "",
      files: [],
      links: [],
      at: Date.now(),
      ua: Date.now(),
    };
    S.notes.push(n);
    V.note = n.id;
    save();
    render();
  },
  nbSection(i) {
    nbSetCurSection(i);
    render();
  },
  nbNewSec() {
    const f = document.getElementById("nb-secform");
    if (f) f.style.display = f.style.display == "none" ? "block" : "none";
    const inp = document.getElementById("nb-secname");
    if (inp) inp.focus();
  },
  nbAddSection() {
    const inp = document.getElementById("nb-secname"),
      name = ((inp && inp.value) || "").trim().slice(0, 40);
    if (!name) return toast("Type a section name first");
    const list = nbExtraSections();
    if (!list.includes(name) && name != "Goal related") {
      list.push(name);
      nbSaveSections(list);
    }
    nbSetCurSection(name);
    render();
    toast("Section added");
  },
  nbDup(i) {
    const n = S.notes.find((x) => x.id == i);
    if (!n) return;
    const c = JSON.parse(JSON.stringify(n));
    c.id = uid();
    c.t = (n.t || "Untitled") + " copy";
    c.at = Date.now();
    c.ua = Date.now();
    S.notes.push(c);
    V.note = c.id;
    save();
    render();
    toast("Page duplicated");
  },
  nIns(i) {
    nbIns(i);
  },
  opn(i) {
    V.note = i;
    render();
  },
  bk() {
    V.note = null;
    render();
  },
  dn() {
    const n = cur();
    n.del = true;
    n.ua = Date.now();
    V.note = null;
    save();
    render();
    toast("Note deleted");
  },
  tx() {
    const n = cur();
    put(safe(n.t) + ".txt", noteTxt(n));
  },
  pf() {
    const n = cur(),
      { d, ln } = pdf();
    ln(n.t || "Untitled", 20);
    ln(fd(n.at), 10, [120, 120, 120]);
    ln(" ");
    ln(htmlToText(n.body, n.files), 12);
    put(safe(n.t) + ".pdf", d.output("arraybuffer"));
  },
  im() {
    png(cur());
  },
  xl,
  xp,
  async ej() {
    put(
      "goalz-backup-" + ds(new Date()) + ".json",
      JSON.stringify(await exportState()),
    );
  },
  xi() {
    PI = null;
    render();
  },
  ai() {
    SNAP = {
      t: Date.now(),
      s: JSON.parse(
        JSON.stringify(S, (k, v) => (k == "_blob" ? undefined : v)),
      ),
    };
    saveDBNow();
    PI.r.w.forEach(([k, x]) => {
      const i = S[k].findIndex((y) => y.id == x.id);
      if (i < 0) {
        S[k].push(x);
        return;
      }
      (x.files || []).forEach((f) => {
        if (!f.d) {
          const o = (S[k][i].files || []).find((q) => q.n == f.n && q.d);
          if (o) f.d = o.d;
        }
      });
      S[k][i] = x;
    });
    const r = PI.r;
    PI = null;
    save();
    render();
    toast(
      "Imported: " +
        r.n +
        " new, " +
        r.u +
        " updated. You can undo it in Backup",
    );
  },
  async us() {
    if (!SNAP) return toast("Nothing to undo");
    S = Object.assign(
      { goals: [], notes: [] },
      JSON.parse(JSON.stringify(SNAP.s)),
    );
    await hydrateFiles(S);
    SNAP = null;
    try {
      localStorage.removeItem("goalz-snap");
    } catch (e) {}
    saveDBNow();
    render();
    toast("Import undone");
  },
};
document.addEventListener("click", (e) => {
  const at = e.target.closest("[data-att]");
  if (at && cur()) {
    const f = (cur().files || []).find((x) => x.id == at.dataset.att);
    if (f) {
      e.preventDefault();
      openFilePreview(f);
      return;
    }
  }
  const t = e.target.closest("[data-a]");
  if (t && A[t.dataset.a]) {
    if (t.tagName == "A") e.preventDefault();
    A[t.dataset.a](t.dataset.i, t, e);
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.c == "guiscale") {
    PST.guiScale = +t.value;
    savePST();
    document.documentElement.style.zoom = +t.value / 100;
    const l = document.getElementById("guiscale-lab");
    if (l) l.textContent = t.value + "%";
    return;
  }
  if (t.id == "nb-search") {
    V.nq = t.value;
    render();
    const el = document.getElementById("nb-search");
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(el.value.length, el.value.length);
      } catch (e) {}
    }
    return;
  }
  if ((t.id == "nbody" || (t.closest && t.closest("#nbody"))) && cur()) {
    nbSave();
    return;
  }
  if (t.id == "g-search") {
    V.gq = t.value;
    render();
    const el = document.getElementById("g-search");
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(el.value.length, el.value.length);
      } catch (e) {}
    }
    return;
  }
  if (t.id == "wordcount-text") {
    tlOut("wordcount", tlWordText(tlWordCount(t.value)));
    return;
  }
  if (t.dataset.rt !== undefined) {
    const a = activeRoutine();
    const it = a && a.items[+t.dataset.rt];
    if (it) {
      it[t.dataset.f] = t.value;
      savePST();
    }
    return;
  }
  if (t.dataset.mt !== undefined && M) {
    if (M.tasks[+t.dataset.mt]) M.tasks[+t.dataset.mt].text = t.value;
    return;
  }
  const m = t.dataset.m,
    n = t.dataset.n,
    v = (k) =>
      k == "links"
        ? t.value
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : t.value;
  if (m && M) M[m] = v(m);
  if (n == "catsec" && cur()) {
    nbSetSection(cur(), t.value);
    cur().ua = Date.now();
    nbSetCurSection(t.value);
    save();
    render();
    return;
  }
  if (n && cur()) {
    cur()[n] = v(n);
    cur().ua = Date.now();
    save();
  }
});
document.addEventListener("change", (e) => {
  const t = e.target,
    c = t.dataset.c;
  if (t.dataset.tlf) {
    toolFile(t);
  } else if (c == "chk") {
    const g = gg(t.dataset.i);
    g.done = t.checked;
    if (g.done) {
      g.failed = false;
      (g.tasks || []).forEach((tt) => (tt.done = true));
      spawnNext(g);
    }
    g.ua = Date.now();
    g.doneAt = t.checked ? Date.now() : null;
    save();
    render();
    toast(g.done ? "Marked as achieved" : "Achieved mark removed");
  } else if (c == "subt") {
    const pp = t.dataset.i.split(":"),
      gg2 = gg(pp[0]),
      tt = gg2 ? gg2.tasks.find((x) => x.id == pp[1]) : null;
    if (gg2 && tt) {
      tt.done = t.checked;
      const allD = gg2.tasks.length && gg2.tasks.every((x) => x.done);
      if (allD && !gg2.done) {
        gg2.done = true;
        gg2.failed = false;
        gg2.doneAt = Date.now();
        spawnNext(gg2);
      } else if (!allD && gg2.done) {
        gg2.done = false;
        gg2.doneAt = null;
      }
      gg2.ua = Date.now();
      save();
      render();
      toast(gg2.done ? "Goal achieved - all tasks done ✓" : "Task updated");
    }
  } else if (c == "gfcat") {
    V.gf.cat = t.value;
    render();
  } else if (c == "gfpr") {
    V.gf.pr = t.value;
    render();
  } else if (c == "nbsort") {
    V.nsort = t.value;
    render();
  } else if (c == "emimode") {
    render();
  } else if (c == "sndvol") {
    PST.soundVol = +t.value;
    savePST();
    const l = document.getElementById("sndvol-lab");
    if (l) l.textContent = t.value + "%";
  } else if (c == "rtname") {
    const a = activeRoutine();
    if (a) {
      a.name = t.value;
      savePST();
      render();
    }
  } else if (t.dataset.rt !== undefined) {
    const a = activeRoutine();
    const it = a && a.items[+t.dataset.rt];
    if (it) {
      it[t.dataset.f] = t.value;
      savePST();
      render();
    }
  } else if (c == "jmp" && t.value) {
    V.at = t.value;
    render();
  } else if (c == "exam") {
    CK.exam = t.value;
    saveCK();
    render();
  } else if (c == "examlabel") {
    CK.examLabel = t.value;
    saveCK();
  } else if (c == "swlabel") {
    CK.swLabel = t.value;
    saveCK();
  } else if (c == "fclabel") {
    CK.focusLabel = t.value;
    saveCK();
  } else if (c == "gf") att(M.files, t.files);
  else if (c == "nf") att(cur().files, t.files, 1);
  else if (c == "rel") M.rel = [...t.selectedOptions].map((o) => o.value);
  else if ((c == "imp" || c == "imj") && t.files[0]) {
    imp(t.files[0]);
    t.value = "";
  } else if (
    t.dataset.m == "cat" ||
    t.dataset.m == "scope" ||
    t.dataset.n == "cat" ||
    (t.dataset.m == "date" && M.scope == "week")
  )
    render();
});
$("#mn").innerHTML = '<div class="empty"><p>Loading your lab…</p></div>';
initStorage().then(() => {
  applyTheme();
  makeStk();
  render();
});
function makeStk() {
  const th = THEMES[PST.theme] || THEMES.original,
    e = th.stk || [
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
    ];
  let h = "";
  for (let k = 0; k < 72; k++) {
    const r = Math.floor(k / 8),
      c = k % 8;
    h += `<span style="left:${c * 12.5 + (r % 2 ? 6 : 0) + ((k * 7) % 5)}%;top:${r * 11 + ((k * 3) % 6)}%;transform:rotate(${((k * 47) % 60) - 30}deg);font-size:${22 + ((k * 5) % 16)}px">${e[(k * 5) % e.length]}</span>`;
  }
  const se = document.getElementById("stk");
  if (se) se.innerHTML = h;
}
makeStk();
setInterval(tickClock, 200);
document.addEventListener("selectionchange", () => {
  try {
    const ed = document.getElementById("nbody"),
      s = getSelection();
    if (ed && s.rangeCount && s.anchorNode && ed.contains(s.anchorNode))
      window.__nSel = s.getRangeAt(0).cloneRange();
  } catch (e) {}
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  if (navigator.storage && navigator.storage.persist)
    navigator.storage.persist();
}
