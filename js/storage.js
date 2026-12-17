const KEY = "goalz-v1";
let S = { goals: [], notes: [] };
try {
  S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}"));
} catch (e) {}
S.goals.forEach((g) => {
  g.cr = g.cr || Date.now();
  g.ua = g.ua || g.cr;
  g.pr = normPr(g);
  g.tasks = normTasks(g);
  g.repeat = g.repeat || "";
});
S.notes.forEach((n) => {
  n.ua = n.ua || n.at;
});
const save = () => {
  scheduleSave();
};
const legacySave = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    toast("Storage full. Try smaller attachments");
  }
};
let V = {
    tab: "db",
    scope: "day",
    at: ds(new Date()),
    note: null,
    open: {},
    gq: "",
    gf: { status: "all", cat: "all", pr: "all" },
    cal: false,
    anList: null,
  },
  M = null,
  FL = [];

let CK = {
  alarms: [],
  laps: [],
  exam: "",
  examLabel: "CA Final",
  swLabel: "",
  focusLabel: "",
  draftDays: [1, 2, 3, 4, 5],
  draft: { time: "06:00", label: "" },
  focus: null,
};
try {
  Object.assign(CK, JSON.parse(localStorage.getItem("goalz-clock") || "{}"));
} catch (e) {}
if (!CK.draft) CK.draft = { time: "06:00", label: "" };
if (!Array.isArray(CK.draftDays)) CK.draftDays = [1, 2, 3, 4, 5];
if (!Array.isArray(CK.alarms)) CK.alarms = [];
if (!Array.isArray(CK.laps)) CK.laps = [];
const saveCK = () => {
  scheduleSave();
};
let SW = { run: false, start: 0, elapsed: 0 };
let FC = Object.assign(
  {
    min: 25,
    remain: 1500000,
    run: false,
    endsAt: 0,
    done: false,
    logged: false,
  },
  CK.focus || {},
);
if (FC.run && FC.endsAt <= Date.now()) {
  FC.run = false;
  FC.remain = 0;
  FC.done = true;
}
const persistFC = () => {
  CK.focus = {
    min: FC.min,
    remain: FC.remain,
    run: FC.run,
    endsAt: FC.endsAt,
    done: FC.done,
    logged: FC.logged,
  };
  saveCK();
};
let RING = null,
  ringInt = null,
  ACtx = null;
let TL = { view: "menu" };
try {
  Object.assign(TL, JSON.parse(localStorage.getItem("goalz-tools") || "{}"));
} catch (e) {}
const saveTL = () => {
  scheduleSave();
};
let TF = {};
let PVF = null,
  PVURL = "";
let db = null,
  dbReady = false,
  dbFailed = false,
  SAVE_TIMER = null,
  SNAP = null;
function idbOpen() {
  return new Promise((res, rej) => {
    if (!("indexedDB" in window))
      return rej(new Error("IndexedDB unavailable"));
    const rq = indexedDB.open("goalz-db", 1);
    rq.onupgradeneeded = () => {
      const d = rq.result;
      if (!d.objectStoreNames.contains("kv"))
        d.createObjectStore("kv", { keyPath: "k" });
      if (!d.objectStoreNames.contains("files"))
        d.createObjectStore("files", { keyPath: "id" });
    };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
function txDone(tx) {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });
}
function idbGetAll(store) {
  return new Promise((res, rej) => {
    const rq = db.transaction(store, "readonly").objectStore(store).getAll();
    rq.onsuccess = () => res(rq.result || []);
    rq.onerror = () => rej(rq.error);
  });
}
function idbGet(store, key) {
  return new Promise((res, rej) => {
    const rq = db.transaction(store, "readonly").objectStore(store).get(key);
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function fileBlob(f) {
  if (!f) return null;
  if (f._blob instanceof Blob) return f._blob;
  if (f.d && f.d.startsWith("data:")) return d2b(f.d);
  if (f.d && f.d.startsWith("blob:")) return await (await fetch(f.d)).blob();
  return null;
}
function blobToDataURL(b) {
  return new Promise((res) => {
    if (!b) return res("");
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => res("");
    r.readAsDataURL(b);
  });
}
async function collectFiles(state) {
  const seen = new Map();
  const walk = (arr) => {
    (arr || []).forEach((it) => {
      (it.files || []).forEach((f) => {
        if (!f.id) f.id = uid();
        if (!seen.has(f.id)) seen.set(f.id, f);
      });
    });
  };
  walk(state.goals);
  walk(state.notes);
  const recs = [];
  for (const f of seen.values()) {
    let b = null;
    try {
      b = await fileBlob(f);
    } catch (e) {}
    if (b) {
      try {
        f._blob = b;
      } catch (e) {}
    }
    recs.push({ id: f.id, n: f.n, t: f.t, blob: b });
  }
  return recs;
}
function liteOf(state) {
  const c = JSON.parse(
    JSON.stringify(state, (k, v) => (k == "_blob" ? undefined : v)),
  );
  [...(c.goals || []), ...(c.notes || [])].forEach((it) => {
    (it.files || []).forEach((f) => {
      f.d = null;
    });
  });
  return c;
}
async function saveDBNow() {
  if (!db || !dbReady) return;
  try {
    const mainLite = liteOf(S),
      mainRecs = await collectFiles(S);
    let snapLite = null,
      snapRecs = [];
    if (SNAP && SNAP.s) {
      snapLite = liteOf(SNAP.s);
      snapRecs = await collectFiles(SNAP.s);
    }
    const keep = new Set([...mainRecs, ...snapRecs].map((r) => r.id));
    const tx = db.transaction(["kv", "files"], "readwrite"),
      kv = tx.objectStore("kv"),
      fs = tx.objectStore("files");
    kv.put({ k: "goalz-v1", v: mainLite });
    kv.put({ k: "goalz-clock", v: CK });
    kv.put({ k: "goalz-tools", v: TL });
    kv.put({ k: "goalz-settings", v: PST });
    if (snapLite) kv.put({ k: "goalz-snap", v: { t: SNAP.t, s: snapLite } });
    else kv.delete("goalz-snap");
    mainRecs.concat(snapRecs).forEach((r) => fs.put(r));
    await txDone(tx);
    const all = await idbGetAll("files"),
      stale = all.filter((r) => !keep.has(r.id));
    if (stale.length) {
      const tx2 = db.transaction("files", "readwrite");
      stale.forEach((r) => tx2.objectStore("files").delete(r.id));
      await txDone(tx2);
    }
  } catch (e) {
    console.warn("IndexedDB save failed", e);
  }
}
function scheduleSave() {
  if (dbFailed) {
    legacySave();
    return;
  }
  if (!dbReady) return;
  clearTimeout(SAVE_TIMER);
  SAVE_TIMER = setTimeout(saveDBNow, 150);
}
async function hydrateFiles(state) {
  const recs = await idbGetAll("files").catch(() => []),
    byId = {};
  recs.forEach((r) => (byId[r.id] = r));
  const walk = (arr) => {
    (arr || []).forEach((it) => {
      (it.files || []).forEach((f) => {
        const rec = byId[f.id];
        if (rec) {
          f._blob = rec.blob || null;
          if (rec.blob) f.d = URL.createObjectURL(rec.blob);
          f.n = f.n || rec.n;
          f.t = f.t || rec.t;
        }
      });
    });
  };
  walk(state.goals);
  walk(state.notes);
}
async function exportState() {
  const c = JSON.parse(
      JSON.stringify(S, (k, v) => (k == "_blob" ? undefined : v)),
    ),
    byId = {};
  [...(S.goals || []), ...(S.notes || [])].forEach((it) => {
    (it.files || []).forEach((f) => {
      if (f.id) byId[f.id] = f;
    });
  });
  for (const it of [...(c.goals || []), ...(c.notes || [])])
    for (const f of it.files || []) {
      const src = byId[f.id] || f;
      try {
        const b = await fileBlob(src);
        f.d = b ? await blobToDataURL(b) : "";
      } catch (e) {
        f.d = "";
      }
      delete f._blob;
    }
  return c;
}
async function initStorage() {
  try {
    db = await idbOpen();
  } catch (e) {
    dbFailed = true;
    console.warn("IndexedDB unavailable, using browser storage fallback", e);
    return;
  }
  try {
    const kvRecs = await idbGetAll("kv"),
      kv = {};
    kvRecs.forEach((r) => (kv[r.k] = r.v));
    if (kv["goalz-v1"]) {
      S = Object.assign({ goals: [], notes: [] }, kv["goalz-v1"]);
      if (kv["goalz-clock"]) Object.assign(CK, kv["goalz-clock"]);
      if (kv["goalz-tools"]) Object.assign(TL, kv["goalz-tools"]);
      if (kv["goalz-settings"]) Object.assign(PST, kv["goalz-settings"]);
      if (kv["goalz-snap"]) SNAP = kv["goalz-snap"];
      S.goals.forEach((g) => {
        g.pr = normPr(g);
        g.tasks = normTasks(g);
        g.repeat = g.repeat || "";
      });
      await hydrateFiles(S);
      if (SNAP && SNAP.s) await hydrateFiles(SNAP.s);
      dbReady = true;
      try {
        localStorage.removeItem("goalz-v1");
        localStorage.removeItem("goalz-clock");
        localStorage.removeItem("goalz-tools");
        localStorage.removeItem("goalz-settings");
        localStorage.removeItem("goalz-snap");
      } catch (e) {}
      return;
    }
    try {
      const zs = localStorage.getItem("goalz-snap");
      if (zs) SNAP = JSON.parse(zs);
    } catch (e) {}
    dbReady = true;
    await saveDBNow();
    const check = await idbGet("kv", "goalz-v1");
    if (
      !check ||
      !check.v ||
      !Array.isArray(check.v.goals) ||
      check.v.goals.length != S.goals.length ||
      check.v.notes.length != S.notes.length
    )
      throw new Error("Migration verification failed");
    await hydrateFiles(S);
    if (SNAP && SNAP.s) await hydrateFiles(SNAP.s);
    try {
      localStorage.removeItem("goalz-v1");
      localStorage.removeItem("goalz-clock");
      localStorage.removeItem("goalz-tools");
      localStorage.removeItem("goalz-settings");
      localStorage.removeItem("goalz-snap");
    } catch (e) {}
  } catch (e) {
    console.warn(
      "IndexedDB load/migration failed - keeping existing in-memory data",
      e,
    );
    dbFailed = true;
    dbReady = false;
  }
}
