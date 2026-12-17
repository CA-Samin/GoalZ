function stats() {
  const g = S.goals.filter((x) => !x.del),
    d = g.filter((x) => x.done),
    days = {};
  d.forEach((x) => {
    if (x.doneAt) {
      const k = ds(new Date(x.doneAt));
      days[k] = (days[k] || 0) + 1;
    }
  });
  let s = 0,
    x = new Date();
  if (!days[ds(x)]) x.setDate(x.getDate() - 1);
  while (days[ds(x)]) {
    s++;
    x.setDate(x.getDate() - 1);
  }
  return {
    g,
    d,
    days,
    s,
    pct: g.length ? Math.round((d.length / g.length) * 100) : 0,
    xp: d.reduce(
      (a, x) => a + (normPr(x) == "hi" ? 15 : normPr(x) == "md" ? 10 : 5),
      0,
    ),
  };
}
function ana() {
  const t = stats(),
    fg = t.g.filter((x) => x.failed),
    pctA = t.g.length ? Math.round((t.d.length / t.g.length) * 100) : 0,
    pctF = t.g.length ? Math.round((fg.length / t.g.length) * 100) : 0,
    pctP = t.g.length
      ? Math.round(((t.g.length - t.d.length - fg.length) / t.g.length) * 100)
      : 0,
    C = 2 * Math.PI * 52,
    cols = ["var(--y)", "var(--g)", "var(--b)", "var(--r)"],
    cats = {};
  t.g.forEach((x) => {
    const c = cn(x);
    (cats[c] = cats[c] || [0, 0, 0])[0]++;
    if (x.done) cats[c][1]++;
    if (x.failed) cats[c][2]++;
  });
  const bar = (l, tot, dn, st, fl2 = 0, key = "") => {
    const pa = tot ? (dn / tot) * 100 : 0,
      pf = tot ? (fl2 / tot) * 100 : 0;
    return `<div class="br" ${key ? `data-a="anList" data-i="${E(key)}" title="Tap to view these goals"` : ""}>${E(l)} <span style="color:var(--mu)">${dn}/${tot} done${fl2 ? " · " + fl2 + " failed" : ""}</span><div><i style="width:${tot ? 100 : 0}%;background:linear-gradient(90deg,var(--g) 0 ${pa}%,var(--r) ${pa}% ${pa + pf}%,var(--p2) ${pa + pf}% 100%)"></i></div></div>`;
  };
  let hm = "";
  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const n = t.days[ds(d)] || 0;
    hm += `<i title="${ds(d)}: ${n}" style="${n ? `background:var(--g);opacity:${Math.min(1, 0.35 + n * 0.2)};box-shadow:0 0 8px var(--g)` : ""}"></i>`;
  }
  if (V.anList) {
    const L = V.anList;
    let list = t.g.slice(),
      ttl = "";
    if (L.kind == "status") {
      list = list.filter((g) =>
        L.key == "all"
          ? true
          : L.key == "done"
            ? g.done
            : L.key == "failed"
              ? g.failed
              : !g.done && !g.failed,
      );
      ttl =
        {
          done: "🏆 Completed goals",
          failed: "💀 Failed goals",
          pending: "⏳ Pending goals",
          all: "🚀 All goals",
        }[L.key] || "Goals";
    } else if (L.kind == "pr") {
      list = list.filter((g) => normPr(g) == L.key);
      ttl = PR[L.key]
        ? PR[L.key][2] + " " + PR[L.key][0] + " priority goals"
        : "Priority goals";
    } else if (L.kind == "cat") {
      list = list.filter((g) => cn(g) == L.key);
      ttl = catThemeName(L.key).e + " " + L.key + " goals";
    }
    const so = { day: 0, week: 1, month: 2, year: 3 };
    list.sort(
      (a, b) =>
        so[a.scope] - so[b.scope] ||
        a.date.localeCompare(b.date) ||
        (b.ua || 0) - (a.ua || 0),
    );
    return `<div class="top"><button class="btn sm b" data-a="anBack">${I("l")} Mission Control</button></div><h2>${ttl}</h2><div style="color:var(--mu);margin-bottom:12px">${list.length} goal(s) · showing every horizon (day · week · month · year)</div>${list.length ? list.map((g) => row(g)).join("") : `<div class="empty">${I("goals")}<p>Nothing here yet.<br>Go touch grass, then add a goal. 🌱</p></div>`}`;
  }
  return `<div class="ana-hero"><div><h2 style="margin:0">Analysis</h2><div style="color:var(--mu);font-size:13px;margin-top:4px">Mission Control 🚀 · your grind, by the numbers — no cap ✨</div></div><div class="ana-rocket">🚀</div></div><div class="kp"><div style="--c:var(--y);cursor:pointer" data-a="anStatus" data-i="all" title="Tap to view all goals"><b>${t.g.length}</b><span>total goals 🚀</span></div><div style="--c:var(--g);cursor:pointer" data-a="anStatus" data-i="done" title="Tap to view completed goals"><b>${t.d.length}</b><span>completed 🏆</span></div><div style="--c:var(--r);cursor:pointer" data-a="anStatus" data-i="failed" title="Tap to view failed goals"><b>${fg.length}</b><span>failed 💀</span></div><div style="--c:var(--b);cursor:pointer" data-a="anStatus" data-i="pending" title="Tap to view pending goals"><b>${t.g.length - t.d.length - fg.length}</b><span>pending ⏳</span></div><div style="--c:var(--r)"><b>${t.s}🔥</b><span>day streak</span></div><div style="--c:var(--b)"><b>Lv ${Math.floor(t.xp / 100) + 1}</b><span>${t.xp} XP</span></div></div>
<div class="fuelbar"><button type="button" style="width:${pctA}%;background:var(--g)" data-a="anStatus" data-i="done" title="Completed goals">${pctA >= 12 ? "🏆 " + pctA + "%" : ""}</button><button type="button" style="width:${pctF}%;background:var(--r)" data-a="anStatus" data-i="failed" title="Failed goals">${pctF >= 12 ? "💀 " + pctF + "%" : ""}</button><button type="button" style="width:${pctP}%;background:#4da3ff" data-a="anStatus" data-i="pending" title="Pending goals">${pctP >= 12 ? "⏳ " + pctP + "%" : ""}</button></div><div style="color:var(--mu);font-size:12px;margin:-6px 0 12px">Rocket fuel ⛽ — tap a segment to inspect those goals</div><div class="card" style="display:flex;gap:20px;align-items:center;flex-wrap:wrap"><svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r="52" fill="none" stroke="#262a32" stroke-width="12"/><circle cx="65" cy="65" r="52" fill="none" stroke="var(--g)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * t.pct) / 100} ${C}" transform="rotate(-90 65 65)" style="filter:drop-shadow(0 0 6px var(--g))"/><text x="65" y="73" text-anchor="middle" fill="#fff" font-size="26" font-weight="700">${t.pct}%</text></svg>
<div class="grow" style="min-width:200px"><b>🚀 Level progress</b><div class="xp"><i style="width:${t.xp % 100}%"></i></div><small style="color:var(--mu)">${100 - (t.xp % 100)} XP to next level · High = 15 XP · Medium = 10 XP · Low = 5 XP<br>Achieved ${t.g.length ? Math.round((t.d.length / t.g.length) * 100) : 0}% · Failed ${t.g.length ? Math.round((fg.length / t.g.length) * 100) : 0}% · Pending ${t.g.length ? Math.round(((t.g.length - t.d.length - fg.length) / t.g.length) * 100) : 0}%</small></div></div>
<div class="card"><b>Last 35 days · launchpad 🛸</b><div class="hm" style="margin-top:8px">${hm}</div></div>
<div class="card"><b>By priority 🎯</b><div style="color:var(--mu);font-size:12px;margin:4px 0 8px">Tap a row to see every goal at that priority, any horizon.</div>${Object.entries(
    PR,
  )
    .map(([k, v]) => {
      const a = t.g.filter((x) => normPr(x) == k);
      return a.length
        ? bar(
            v[2] + " " + v[0],
            a.length,
            a.filter((x) => x.done).length,
            "",
            a.filter((x) => x.failed).length,
            "pr:" + k,
          )
        : "";
    })
    .join("")}</div>
<div class="card"><b>By category 🗂️</b><div style="color:var(--mu);font-size:12px;margin:4px 0 8px">Tap a row to see every goal in that category, any horizon.</div>${
    Object.entries(cats)
      .map(([c, v], i) =>
        bar(catThemeName(c).e + " " + c, v[0], v[1], "", v[2], "cat:" + c),
      )
      .join("") || '<p style="color:var(--mu)">No data yet.</p>'
  }</div><div class="card"><b>Failed goals 💀</b>${fg.length ? fg.map((g) => `<div style="margin:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="color:var(--r);text-decoration:line-through">${E(g.t)}</span><small style="color:var(--mu)">${g.scope} · ${g.scope == "week" ? rng(g.date) : g.date} · ${E(cn(g))}</small><span class="grow"></span><button class="btn sm b" data-a="jump" data-i="${g.id}">Open</button><button class="btn sm r" data-a="fail" data-i="${g.id}">Back to pending</button></div>`).join("") : '<p style="color:var(--mu)">No failed goals yet.</p>'}</div>
`;
}
