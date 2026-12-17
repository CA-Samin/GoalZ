const gg = (i) => S.goals.find((g) => g.id == i),
  cur = () => S.notes.find((n) => n.id == V.note),
  cn = (g) => (g.cat == "Other" && g.catx ? g.catx : g.cat);
function pk(s, d) {
  const x = pd(d);
  if (s == "week") {
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return ds(x);
  }
  return s == "day" ? d : s == "month" ? d.slice(0, 7) : d.slice(0, 4);
}
const wk = (d) => {
  const s = pd(pk("week", d)),
    e = new Date(s);
  e.setDate(s.getDate() + 6);
  return [ds(s), ds(e)];
};
const rng = (d) => {
  const [a, b] = wk(d).map(pd),
    f = (x, y) =>
      x.toLocaleDateString(
        "en",
        y
          ? { day: "numeric", month: "short", year: "numeric" }
          : { day: "numeric", month: "short" },
      );
  return f(a) + " – " + f(b, 1);
};
function lab() {
  const x = pd(V.at),
    o = (a) => x.toLocaleDateString("en", a);
  return V.scope == "day"
    ? o({ weekday: "long", day: "numeric", month: "short", year: "numeric" })
    : V.scope == "week"
      ? rng(V.at)
      : V.scope == "month"
        ? o({ month: "long", year: "numeric" })
        : o({ year: "numeric" });
}
function shift(n) {
  const x = pd(V.at),
    s = V.scope;
  if (s == "day") x.setDate(x.getDate() + n);
  if (s == "week") x.setDate(x.getDate() + 7 * n);
  if (s == "month") {
    x.setDate(1);
    x.setMonth(x.getMonth() + n);
  }
  if (s == "year") x.setFullYear(x.getFullYear() + n);
  V.at = ds(x);
}
const lk = (a) =>
  (a || [])
    .map((u) => {
      const h = url(u);
      return h
        ? `<div><a href="${E(h)}" target="_blank" rel="noopener noreferrer">${/youtu/i.test(h) ? "▶ " : ""}${E(u)}</a></div>`
        : `<div>${E(u)}</div>`;
    })
    .join("");
const fh = (a) =>
  (a || [])
    .map((f) => {
      FL.push(f);
      return `<div>${f.t.startsWith("image/") ? `<img src="${f.d}" alt="" data-a="prevf" data-i="${FL.length - 1}" title="Tap to preview">` : ""}<a href="#" data-a="prevf" data-i="${FL.length - 1}" title="Tap to preview">${I("clip")} ${E(f.n)}</a></div>`;
    })
    .join("");
function row(g) {
  const prk = normPr(g),
    pl = PR[prk][0],
    pc = PR[prk][1],
    pem = PR[prk][2],
    pgr = PR[prk][3],
    ct = catTheme(g),
    ts = normTasks(g),
    o = V.open[g.id],
    rel = (g.rel || []).map(gg).filter(Boolean);
  return `<div class="gr ${g.del ? "dl" : ""} ${g.done ? "dn" : ""} ${g.failed ? "fd" : ""}" style="--c:${pc}"><div class="ribbon" style="background:${ct.g}" title="${E(cn(g))}"><span class="catem">${ct.e}</span><span class="catlab">${E(catShort(cn(g)))}</span></div><div class="chkcol"><input type="checkbox" ${g.done ? "checked" : ""} ${g.del ? "disabled" : ""} data-c="chk" data-i="${g.id}" title="${g.done ? "Click to clear achieved - back to pending" : "Mark as achieved"}" aria-label="${g.done ? "Remove achieved mark" : "Mark as achieved"}"><button type="button" class="failbtn ${g.failed ? "fon" : ""}" data-a="fail" data-i="${g.id}" ${g.del ? "disabled" : ""} title="${g.failed ? "Click to remove failed mark" : "Mark as failed"}" aria-label="${g.failed ? "Remove failed mark" : "Mark as failed"}" aria-pressed="${!!g.failed}">✕</button></div><div class="gb"><div class="pbanner" style="background:${pgr}">${pem} ${pl.toUpperCase()} PRIORITY</div><div class="gt" data-a="tog" data-i="${g.id}">${E(g.t)}${g.del ? '<span class="tag">DELETED</span>' : g.failed ? '<span class="tag">FAILED</span>' : ""}</div><div class="cr">${g.cr ? "Created " + fd(g.cr) : ""}</div>
<div class="chips"><span class="chip" style="--c:${g.done ? "var(--g)" : g.failed ? "var(--r)" : "var(--mu)"}">${g.done ? "✓ Achieved" : g.failed ? "✗ Failed" : "○ Pending"}</span><span class="chip" style="--c:${pc}">${pem} ${pl}</span><span class="chip" style="--c:${ct.c}">${ct.e} ${E(cn(g))}</span><span class="chip">${g.scope == "day" ? "📅 Day" : g.scope == "week" ? "🗓️ Week" : g.scope == "month" ? "📆 Month" : "🎯 Year"} · ${g.scope == "week" ? rng(g.date) : g.date}</span>${g.repeat ? `<span class="chip">🔁 ${g.repeat}</span>` : ""}${g.note || (g.files || []).length || (g.links || []).length ? `<span class="chip">${I("clip")}notes</span>` : ""}${rel.map((r) => `<span class="chip" style="--c:var(--b);cursor:pointer" data-a="jump" data-i="${r.id}">${I("link")}${E(r.t)}${r.done ? " ✓" : ""}</span>`).join("")}</div>
${ts.length ? `<div class="subwrap"><div class="subbar"><i style="width:${taskPct(g)}%"></i></div><div class="sublab">${ts.filter((t) => t.done).length}/${ts.length} tasks done · ${taskPct(g)}%</div>${o ? `<div class="subs">${ts.map((t) => `<label class="subrow"><input type="checkbox" data-c="subt" data-i="${g.id}:${t.id}" ${t.done ? "checked" : ""} ${g.del ? "disabled" : ""}><span class="${t.done ? "subdone" : ""}">${E(t.text)}</span></label>`).join("")}</div>` : ""}</div>` : ""}${o ? `<div class="dt">${E(g.note)}${fh(g.files)}${lk(g.links)}</div>` : ""}</div><div class="act">${g.del ? `<button class="btn g sm" data-a="und" data-i="${g.id}">${I("undo")}Undo</button>` : `<button class="btn b sm" data-a="edt" data-i="${g.id}">${I("edit")}</button><button class="btn r sm" data-a="del" data-i="${g.id}">${I("trash")}</button>`}</div></div>`;
}
function normTasks(g) {
  if (!Array.isArray(g.tasks)) g.tasks = [];
  g.tasks = g.tasks.map((t) =>
    typeof t == "string"
      ? { id: uid(), text: t, done: false }
      : { id: t.id || uid(), text: String(t.text || ""), done: !!t.done },
  );
  return g.tasks;
}
function taskPct(g) {
  const ts = (g.tasks || []).filter((t) => String(t.text || "").trim());
  return ts.length
    ? Math.round((ts.filter((t) => t.done).length / ts.length) * 100)
    : 0;
}
function nextRepeatDate(g) {
  const d = pd(g.date);
  if (g.repeat == "daily") d.setDate(d.getDate() + 1);
  else if (g.repeat == "weekly") d.setDate(d.getDate() + 7);
  else if (g.repeat == "monthly") {
    const day = d.getDate();
    d.setMonth(d.getMonth() + 1, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  } else if (g.repeat == "yearly") {
    const day = d.getDate(),
      mo = d.getMonth();
    d.setFullYear(d.getFullYear() + 1, mo, 1);
    const last = new Date(d.getFullYear(), mo + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  }
  return ds(d);
}
function spawnNext(g) {
  if (!g.repeat || g.repeat == "none") return false;
  const nd = nextRepeatDate(g);
  if (g.until && nd > g.until) return false;
  const rid = g.rid || g.id;
  if (S.goals.some((x) => x.rid == rid && x.date == nd && !x.del)) return false;
  const c = JSON.parse(JSON.stringify(g));
  c.id = uid();
  c.date = nd;
  c.done = false;
  c.failed = false;
  c.doneAt = null;
  c.del = false;
  c.cr = Date.now();
  c.ua = Date.now();
  c.rid = rid;
  c.tasks = (c.tasks || []).map((t) => ({
    id: uid(),
    text: t.text,
    done: false,
  }));
  S.goals.push(c);
  return true;
}
function periodEnd(g) {
  const d = pd(g.date);
  if (g.scope == "week") d.setDate(d.getDate() + 6);
  else if (g.scope == "month") d.setMonth(d.getMonth() + 1, 0);
  else if (g.scope == "year") d.setMonth(11, 31);
  return ds(d);
}
function carryDate(g) {
  const t = ds(new Date());
  if (g.scope == "week") return wk(t)[0];
  if (g.scope == "month") return t.slice(0, 7) + "-01";
  return t;
}

function goalsV() {
  const k = pk(V.scope, V.at),
    fq = (V.gq || "").trim().toLowerCase(),
    gf = V.gf || { status: "all", cat: "all", pr: "all" },
    matchF = (g) =>
      (gf.status == "all" ||
        (gf.status == "done"
          ? g.done
          : gf.status == "failed"
            ? g.failed
            : !g.done && !g.failed)) &&
      (gf.cat == "all" || cn(g) == gf.cat) &&
      (gf.pr == "all" || normPr(g) == gf.pr),
    L = S.goals.filter((g) => g.scope == V.scope && pk(V.scope, g.date) == k),
    a = L.filter((g) => !g.del),
    dn = a.filter((g) => g.done).length,
    fl = a.filter((g) => g.failed).length,
    ks = Object.keys(PR);
  const rk = (g) => (g.del ? 3 : g.done ? 2 : g.failed ? 1 : 0);
  L.sort((x, y) => rk(x) - rk(y) || ks.indexOf(x.pr) - ks.indexOf(y.pr));
  const Lf = L.filter((g) => g.del || matchF(g));
  const searchUi = `<div class="gsearch"><input id="g-search" class="in" placeholder="Search goals, notes, files... (try CA, revision)" value="${E(V.gq || "")}"><button class="btn sm b" data-a="gClear">Clear</button></div><div class="top" style="margin-bottom:6px"><div class="seg">${[
    ["all", "All"],
    ["pending", "Pending"],
    ["done", "Achieved"],
    ["failed", "Failed"],
  ]
    .map(
      (sf) =>
        `<button class="btn sm ${gf.status == sf[0] ? "on" : ""}" data-a="gFilt" data-i="status:${sf[0]}">${sf[1]}</button>`,
    )
    .join(
      "",
    )}</div><label style="flex:1;min-width:130px">Category<select class="in" style="margin:0" data-c="gfcat"><option value="all">All categories</option>${[...new Set(S.goals.filter((g) => !g.del).map(cn))].map((c) => `<option ${gf.cat == c ? "selected" : ""}>${E(c)}</option>`).join("")}</select></label><label style="flex:1;min-width:120px">Priority<select class="in" style="margin:0" data-c="gfpr"><option value="all">All priorities</option>${Object.entries(
    PR,
  )
    .map(
      ([k2, v]) =>
        `<option value="${k2}" ${gf.pr == k2 ? "selected" : ""}>${v[2]} ${v[0]}</option>`,
    )
    .join("")}</select></label></div>`;
  if (V.cal) return calV();
  if (fq) {
    const gl = S.goals
      .filter(
        (g) =>
          !g.del &&
          matchF(g) &&
          (
            g.t +
            " " +
            g.note +
            " " +
            cn(g) +
            " " +
            normPr(g) +
            " " +
            g.scope +
            " " +
            (g.files || []).map((f) => f.n).join(" ") +
            " " +
            (g.tasks || []).map((t2) => t2.text || "").join(" ")
          )
            .toLowerCase()
            .includes(fq),
      )
      .sort((x, y) => x.date.localeCompare(y.date));
    const nl = S.notes.filter(
      (n) =>
        !n.del &&
        (
          n.t +
          " " +
          htmlToText(n.body, n.files) +
          " " +
          (n.catx || "") +
          " " +
          (n.files || []).map((f) => f.n).join(" ")
        )
          .toLowerCase()
          .includes(fq),
    );
    return `<h2>Search results</h2>${searchUi}<div style="color:var(--mu);margin-bottom:12px">${gl.length} goal(s) · ${nl.length} note(s) for “${E(V.gq)}” — across every scope</div>${gl.length ? `<b>Goals</b>${gl.map((g) => row(g)).join("")}` : ""}${nl.length ? `<div style="margin-top:16px"><b>Notes</b>${nl.map((n) => `<div class="nt" data-a="gOpenNote" data-i="${n.id}"><b>${E(n.t || "Untitled")}</b><small>${fd(n.at)} · ${E(n.catx || n.cat || "Other")} · ${E(htmlToText(n.body, n.files).slice(0, 140))}</small></div>`).join("")}</div>` : ""}${!gl.length && !nl.length ? `<div class="empty">${I("goals")}<p>No matches for “${E(V.gq)}”.<br>Try a shorter word.</p></div>` : ""}`;
  }
  return `<h2>Goals</h2>${bn()}${searchUi}<div class="top"><div class="seg grow">${SC.map((s) => `<button class="btn ${s[2] == "y" ? "" : s[2]} ${V.scope == s[0] ? "on" : ""}" style="${s[2] == "y" ? "" : ""}" data-a="sc" data-i="${s[0]}">${s[1]}</button>`).join("")}</div><button class="btn b" data-a="calTog">📅 Calendar</button><button class="btn g" data-a="add">${I("plus")} New goal</button></div>
<div class="top"><button class="btn sm" data-a="pv">${I("l")}</button><span class="lab grow" style="min-width:150px">${lab()}</span><button class="btn sm" data-a="td">Today</button><label class="btn b sm" title="Jump to date">${I("cal")}<input type="date" data-c="jmp" value="${V.at}"></label><button class="btn sm" data-a="nx">${I("r")}</button></div>
<div style="color:var(--mu);font-size:13px">${dn}/${a.length} achieved${fl ? " · " + fl + " failed" : ""}</div><div class="pg"><i style="width:${a.length ? (dn / a.length) * 100 : 0}%"></i></div>
${Lf.length ? Lf.map(row).join("") : `<div class="empty">${I("goals")}<p>${fq || gf.status != "all" || gf.cat != "all" || gf.pr != "all" ? "No goals match your search or filters." : "Nothing planned for this " + V.scope + ".<br>Add a goal and start a streak."}</p></div>`}`;
}
function modal() {
  const o = (a, f) =>
    a
      .map(
        (x) =>
          `<option value="${x[0]}" ${f(x[0]) ? "selected" : ""}>${E(x[1])}</option>`,
      )
      .join("");
  return `<div class="ov"><div class="mo"><h3>${M.id ? "Edit goal" : "New goal"}</h3><input class="in" data-m="t" placeholder="What’s the goal?" value="${E(M.t)}">
<div class="rw"><label>Horizon<select class="in" data-m="scope">${o(SC, (v) => v == M.scope)}</select></label>${M.scope == "week" ? `<label>From (Mon)<input type="date" class="in" data-m="date" value="${wk(M.date)[0]}"></label><label>To (Sun)<input type="date" class="in" value="${wk(M.date)[1]}" disabled></label>` : `<label>Date<input type="date" class="in" data-m="date" value="${M.date}"></label>`}</div>
<label>Priority</label><div class="pp">${Object.entries(PR)
    .map(
      ([k, v]) =>
        `<button class="pc ${M.pr == k ? "sel" : ""}" style="background:${v[3]}" data-a="pr" data-i="${k}"><span>${v[2]} ${v[0]}</span></button>`,
    )
    .join("")}</div>
<label>Category</label><select class="in" data-m="cat">${o(
    CATS.map((c) => [c, c]),
    (v) => v == M.cat,
  )}</select>${M.cat == "Other" ? `<input class="in" data-m="catx" placeholder="Type your category" value="${E(M.catx)}">` : ""}
<label>Tasks (small steps)</label><div id="mtasks">${M.tasks.map((t, i) => `<div class="taskrow"><input class="in" data-mt="${i}" placeholder="Task ${i + 1} - e.g. Revise AS 10" value="${E(t.text)}"><button type="button" class="btn sm r" data-a="subDel" data-i="${i}" title="Remove task">✕</button></div>`).join("")}</div><button type="button" class="btn sm b" data-a="subAdd" style="margin-bottom:10px">+ Add task</button>
<label>Repeat</label><select class="in" data-m="repeat">${o(
    [
      ["", "No repeat"],
      ["daily", "Daily"],
      ["weekly", "Weekly"],
      ["monthly", "Monthly"],
      ["yearly", "Yearly"],
    ],
    (v) => v == (M.repeat || ""),
  )}</select>
<label>Notes</label><textarea class="in" data-m="note" placeholder="Explain it, add context…">${E(M.note)}</textarea>
<label class="btn b sm" style="display:inline-flex">${I("clip")} Attach files<input type="file" multiple hidden data-c="gf"></label><div class="fl">${M.files.map((f, i) => `<span class="chip"><span style="cursor:pointer" data-a="prevM" data-i="${i}" title="Tap to preview">${E(f.n)}</span> <a href="#" data-a="rmf" data-i="${i}" style="color:var(--r)">✕</a></span>`).join("")}</div>
<label>Links (one per line · YouTube or any URL)</label><textarea class="in" data-m="links" style="min-height:56px">${E(M.links.join("\n"))}</textarea>
<label>Link to other goals (hold Ctrl/Cmd for several)</label><select multiple size="4" class="in" data-c="rel">${S.goals
    .filter((g) => !g.del && g.id != M.id)
    .map(
      (g) =>
        `<option value="${g.id}" ${M.rel.includes(g.id) ? "selected" : ""}>${E(g.t)} · ${g.scope} ${g.scope == "week" ? rng(g.date) : g.date}${g.done ? " ✓" : ""}</option>`,
    )
    .join("")}</select>
<div class="top" style="justify-content:flex-end;margin:0"><button class="btn r" data-a="cls">Cancel</button><button class="btn g" data-a="ok">Save goal</button></div></div></div>`;
}
