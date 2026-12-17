function calV() {
  const base = pd(V.at),
    y = base.getFullYear(),
    mo = base.getMonth(),
    first = new Date(y, mo, 1),
    startOff = (first.getDay() + 6) % 7,
    days = new Date(y, mo + 1, 0).getDate(),
    monthName = first.toLocaleString("en", { month: "long", year: "numeric" });
  let cells = "";
  for (let i = 0; i < startOff; i++) cells += "<div></div>";
  for (let dd = 1; dd <= days; dd++) {
    const dsStr = ds(new Date(y, mo, dd));
    const dayGoals = S.goals.filter(
      (g) =>
        !g.del &&
        (g.date == dsStr || (g.scope == "week" && dsStr == wk(g.date)[0])),
    );
    const dots = dayGoals
      .slice(0, 4)
      .map(
        (g) =>
          `<span class="caldot" style="background:${g.done ? "var(--g)" : g.failed ? "var(--r)" : "var(--b)"}"></span>`,
      )
      .join("");
    cells += `<div class="calcell ${dsStr == ds(new Date()) ? "today" : ""}" data-a="calDay" data-i="${dsStr}" title="${dayGoals.length} goal(s)"><div class="dnum">${dd}</div><div>${dots}${dayGoals.length > 4 ? `<small style="color:var(--mu)">+${dayGoals.length - 4}</small>` : ""}</div></div>`;
  }
  return `<div class="top"><button class="btn sm b" data-a="calTog">${I("l")} List view</button><span class="grow"></span><button class="btn sm" data-a="calPrev">${I("l")}</button><b style="font-size:18px">${monthName}</b><button class="btn sm" data-a="calNext">${I("r")}</button></div><div style="color:var(--mu);font-size:12px;margin:8px 0">Tap a day to open its goals. Dots: green done · red failed · blue pending.</div><div class="calgrid">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((x) => `<div style="text-align:center;color:var(--mu);font-size:12px;font-weight:700">${x}</div>`).join("")}${cells}</div>`;
}
