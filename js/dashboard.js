function dashV() {
  const t = stats(),
    today = ds(new Date()),
    hour = new Date().getHours(),
    greet =
      hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : "Good evening";
  const todayGoals = S.goals.filter(
    (g) => !g.del && g.scope == "day" && g.date == today,
  );
  const overdue = t.g
    .filter((g) => !g.done && !g.failed && periodEnd(g) < today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const nxt = nextAlarm();
  const examDays = CK.exam
    ? Math.max(0, Math.floor((pd(CK.exam).getTime() - Date.now()) / 86400000))
    : null;
  const last7 = Object.keys(t.days)
    .filter((d) => d >= ds(new Date(Date.now() - 6 * 86400000)))
    .reduce((sm, d) => sm + t.days[d], 0);
  return `<div class="dash-hero"><div class="dashlab">Lab 01 · Today</div><h2 style="margin:6px 0 2px">Dashboard</h2><div style="color:var(--mu);font-size:14px">${greet}, scholar 🔬 · ${new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div><div class="top" style="margin-top:12px"><button class="btn g sm" data-a="add">${I("plus")} New goal</button><button class="btn b sm" data-a="dbFocus">Focus timer</button><button class="btn b sm" data-a="calGo">Calendar</button><button class="btn b sm" data-a="rtPdf">Daily routine PDF</button></div></div>
<div class="dashgrid"><div class="dashcard click" data-a="dbToday"><div class="dashlab">Exp 01 · Today</div><div class="dashbig">${todayGoals.filter((g) => !g.done && !g.failed).length}<span style="font-size:16px;color:var(--mu)"> / ${todayGoals.length}</span></div><div style="color:var(--mu);font-size:13px">today goals pending · tap to open</div></div><div class="dashcard"><div class="dashlab">Exp 02 · Overdue</div><div class="dashbig">${overdue.length}</div><div style="color:var(--mu);font-size:13px">${overdue.length ? "pending from earlier - carry them forward below" : "all clear, nothing overdue"}</div></div><div class="dashcard click" data-a="nav" data-i="ck"><div class="dashlab">Exp 03 · Exam</div><div class="dashbig">${examDays === null ? "--" : examDays}<span style="font-size:16px;color:var(--mu)"> days</span></div><div style="color:var(--mu);font-size:13px">${examDays === null ? "set your exam date in Clock" : E(CK.examLabel || "Exam") + " countdown"}</div></div><div class="dashcard click" data-a="nav" data-i="ck"><div class="dashlab">Exp 04 · Next alarm</div><div class="dashbig" style="font-size:24px;padding-top:6px">${nxt ? nxt.a.time : "--:--"}</div><div style="color:var(--mu);font-size:13px">${nxt ? E(nxt.a.label || "Alarm") : "no alarm set"}</div></div><div class="dashcard click" data-a="dbFocus"><div class="dashlab">Exp 05 · Focus</div><div class="dashbig" style="font-size:24px;padding-top:6px">${FC.run ? fmtDur(fcRemain()) : FC.done ? "Done ✓" : FC.min + " min"}</div><div style="color:var(--mu);font-size:13px">${FC.run ? "timer running - tap to open" : "tap to start a study sprint"}</div></div><div class="dashcard click" data-a="nav" data-i="an"><div class="dashlab">Exp 06 · Momentum</div><div class="dashbig">${t.s}🔥</div><div style="color:var(--mu);font-size:13px">day streak · ${last7} goal(s) done in 7 days · Lv ${Math.floor(t.xp / 100) + 1}</div></div></div>
<h3 style="margin:18px 0 10px">Today goals ⚗️</h3>
${todayGoals.length ? todayGoals.map((g) => row(g)).join("") : `<div class="empty">${I("goals")}<p>Nothing scheduled today.<br>Add a goal and start the experiment.</p></div>`}
<h3 style="margin:22px 0 10px">Pending backlog ⏳ ${overdue.length ? `<button class="btn sm g" data-a="dbCarryAll" style="margin-left:8px">Carry all to today</button>` : ""}</h3>
${
  overdue.length
    ? overdue
        .slice(0, 5)
        .map(
          (g) =>
            `<div class="nt" style="cursor:default"><div class="top" style="margin:0"><span class="grow"><b>${E(g.t)}</b><small style="display:block;color:var(--mu)">${g.scope} · ${g.scope == "week" ? rng(g.date) : g.date} · ${E(cn(g))}</small></span><button class="btn sm b" data-a="carry" data-i="${g.id}">Carry to today</button></div></div>`,
        )
        .join("")
    : '<div style="color:var(--mu);font-size:13px">Backlog empty. Clean lab bench 🧹</div>'
}`;
}
