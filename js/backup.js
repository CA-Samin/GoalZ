function bkp() {
  const m = "color:var(--mu);font-size:13px;margin:4px 0 10px";
  return `<h3 style="margin-top:0">Backup &amp; Restore 💾</h3>${undo()}<div class="card" style="border-color:var(--y)"><b>Switch devices</b><p style="${m}">One file with everything: goals, notes and attachments. On your new device open Backup → Import backup. Importing merges: the newest edit of each item wins, and you see a preview first.</p><div class="top" style="margin:0"><button class="btn g" data-a="ej">${I("dl")} Export backup</button><label class="btn b">${I("up")} Import backup<input type="file" accept=".json,application/json" hidden data-c="imj"></label></div><small style="color:var(--mu)">${S.goals.length} goals · ${S.notes.filter((n) => !n.del).length} notes on this device · Last export: ${S.lb ? fd(S.lb) : "never"}</small></div><div class="card" style="border-color:var(--r)"><b>Special export</b><p style="${m}">Readable reports with goals, notes and analysis. They can be imported back too (PDF keeps attachment names only).</p><div class="top" style="margin:0"><button class="btn g" data-a="xl">${I("dl")} Excel</button><button class="btn r" data-a="xp">${I("dl")} PDF</button><label class="btn b">${I("up")} Import Excel / PDF<input type="file" accept=".xlsx,.xls,.pdf" hidden data-c="imp"></label></div></div>`;
}
let PI = null;
const tm = (x) => x.ua || x.cr || x.at || 0;
function plan(j) {
  const r = { n: 0, u: 0, k: 0, s: 0, w: [] };
  ["goals", "notes"].forEach((k) =>
    (j[k] || []).forEach((x) => {
      const y = S[k].find((z) => z.id == x.id);
      if (!y) {
        r.n++;
        r.w.push([k, x]);
      } else if (tm(x) > tm(y)) {
        r.u++;
        r.w.push([k, x]);
      } else if (tm(x) < tm(y)) r.k++;
      else r.s++;
    }),
  );
  return r;
}
function prev() {
  const r = PI.r,
    l = (c, t, x) =>
      `<div style="margin:6px 0"><b style="color:${c}">${t}</b> ${x}</div>`,
    go = r.n + r.u;
  return `<div class="ov"><div class="mo"><h3>Import preview</h3>${l("var(--g)", r.n, "new items")}${l("var(--b)", r.u, "updated (the file has the newer edit)")}${l("var(--y)", r.k, "kept as they are (your copy is newer)")}${l("var(--mu)", r.s, "identical")}<p style="color:var(--mu);font-size:13px">${go ? "A safety copy is saved first, so you can undo this from the Backup tab." : "Nothing to import."}</p><div class="top" style="justify-content:flex-end;margin:0"><button class="btn r" data-a="xi">${go ? "Cancel" : "Close"}</button>${go ? '<button class="btn g" data-a="ai">Apply import</button>' : ""}</div></div></div>`;
}
const bn = () => {
  const n =
    S.goals.filter((g) => !g.del).length + S.notes.filter((x) => !x.del).length;
  return n && (!S.lb || Date.now() - S.lb > 6048e5)
    ? `<div class="card" style="border-color:var(--y);display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="grow">${S.lb ? "Your last backup was over 7 days ago." : "You haven’t exported a backup yet."}</span><button class="btn g sm" data-a="nav" data-i="se">Back up now</button></div>`
    : "";
};
function undo() {
  let z = SNAP;
  return z
    ? `<div class="card" style="border-color:var(--b)"><b>Undo last import</b><p style="color:var(--mu);font-size:13px;margin:4px 0 10px">A safety copy from ${fd(z.t)} is available.</p><button class="btn b" data-a="us">${I("undo")} Restore previous data</button></div>`
    : "";
}
async function put(name, data) {
  if (/^goalz-/.test(name)) {
    S.lb = Date.now();
    save();
  }
  const d = window.claude && (await claude.use("downloads"));
  if (!d) {
    const u = URL.createObjectURL(
        data instanceof Blob ? data : new Blob([data]),
      ),
      a = document.createElement("a");
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    return toast("Saved " + name);
  }
  try {
    await d.save({ filename: name, data });
    toast("Saved " + name);
  } catch (e) {
    toast(
      e && e.code == "declined"
        ? "Download cancelled"
        : "Could not save the file",
    );
  }
}
const d2b = (u) => {
  const [h, b] = u.split(","),
    a = atob(b),
    x = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) x[i] = a.charCodeAt(i);
  return new Blob([x], {
    type: (h.match(/:(.*?);/) || [])[1] || "application/octet-stream",
  });
};
const safe = (s) =>
    (s || "note")
      .replace(/[^\w\- ]+/g, "")
      .trim()
      .slice(0, 40) || "note",
  b64 = (s) => btoa(unescape(encodeURIComponent(s)));
function att(list, files, note) {
  Promise.all(
    [...files].map((f) =>
      f.size > 1.5e6
        ? (toast(f.name + " is over 1.5 MB, skipped"), null)
        : new Promise((r) => {
            const o = new FileReader();
            o.onload = () => r({ n: f.name, t: f.type || "file", d: o.result });
            o.readAsDataURL(f);
          }),
    ),
  ).then((a) => {
    const ok = a.filter(Boolean);
    ok.forEach((f) => {
      f.id = f.id || uid();
      list.push(f);
    });
    if (note) {
      cur().ua = Date.now();
      insertAttInline(ok);
      cur().body = serializeNote();
      save();
    }
    render();
  });
}
function pdf() {
  const { jsPDF } = window.jspdf,
    d = new jsPDF();
  let y = 18;
  return {
    d,
    ln: (t, s = 10, c = [30, 30, 30]) => {
      d.setFontSize(s);
      d.setTextColor(...c);
      d.splitTextToSize(String(t).replace(/[^\x20-\xFF\n]/g, ""), 180).forEach(
        (l) => {
          if (y > 280) {
            d.addPage();
            y = 18;
          }
          d.text(l, 15, y);
          y += s * 0.5 + 2.5;
        },
      );
    },
  };
}
function pack(strip) {
  const c = JSON.parse(
    JSON.stringify(S, (k, v) => (k == "_blob" ? undefined : v)),
  );
  if (strip)
    [...c.goals, ...c.notes].forEach((x) =>
      (x.files || []).forEach((f) => (f.d = "")),
    );
  return JSON.stringify(c);
}
async function xl() {
  if (!window.XLSX) return toast("Excel library didn’t load");
  const t = stats(),
    wb = XLSX.utils.book_new(),
    A = (n, d) => XLSX.utils.book_append_sheet(wb, d, n),
    j = JSON.stringify(await exportState()),
    ch = [["GOALZ-BACKUP"]];
  for (let i = 0; i < j.length; i += 30000) ch.push([j.slice(i, i + 30000)]);
  A(
    "Goals",
    XLSX.utils.json_to_sheet(
      S.goals.map((g) => ({
        Title: g.t,
        Horizon: g.scope,
        Date: g.date,
        Priority: PR[normPr(g)][0],
        Category: cn(g),
        Status: g.done ? "Achieved" : g.failed ? "Failed" : "Pending",
        Deleted: g.del ? "Yes" : "No",
        Notes: g.note,
        Links: (g.links || []).join(" | "),
        Files: (g.files || []).map((f) => f.n).join(" | "),
      })),
    ),
  );
  A(
    "Notes",
    XLSX.utils.json_to_sheet(
      S.notes
        .filter((n) => !n.del)
        .map((n) => ({
          Title: n.t,
          Created: fd(n.at),
          Category: n.cat == "goal" ? "Goal related" : n.catx,
          Body: htmlToText(n.body, n.files),
        })),
    ),
  );
  A(
    "Analysis",
    XLSX.utils.aoa_to_sheet([
      ["Total goals", t.g.length],
      ["Completed", t.d.length],
      ["Completion %", t.pct],
      ["Streak (days)", t.s],
      ["XP", t.xp],
      [],
      ["Priority", "Total", "Done", "Failed"],
      ...Object.entries(PR).map(([k, v]) => [
        v[0],
        t.g.filter((x) => normPr(x) == k).length,
        t.g.filter((x) => normPr(x) == k && x.done).length,
        t.g.filter((x) => normPr(x) == k && x.failed).length,
      ]),
    ]),
  );
  A("Backup", XLSX.utils.aoa_to_sheet(ch));
  put(
    "goalz-report-" + ds(new Date()) + ".xlsx",
    XLSX.write(wb, { bookType: "xlsx", type: "array" }),
  );
}
function xp() {
  if (!window.jspdf) return toast("PDF library didn’t load");
  const t = stats(),
    { d, ln } = pdf();
  ln("GOALZ report", 22);
  ln(
    new Date().toDateString() +
      " · " +
      t.d.length +
      "/" +
      t.g.length +
      " goals done (" +
      t.pct +
      "%) · streak " +
      t.s +
      " · " +
      t.xp +
      " XP",
    11,
  );
  ln(" ");
  ln("Goals", 15);
  S.goals.forEach((g) =>
    ln(
      (g.done ? "[x] " : "[ ] ") +
        g.t +
        " · " +
        g.scope +
        " " +
        g.date +
        " · " +
        PR[normPr(g)][0] +
        " · " +
        cn(g) +
        (g.del
          ? " · DELETED"
          : g.done
            ? " · ACHIEVED"
            : g.failed
              ? " · FAILED"
              : ""),
    ),
  );
  ln(" ");
  ln("Notes", 15);
  S.notes.filter((n) => !n.del).forEach((n) => ln(n.t + " · " + fd(n.at)));
  d.setProperties({ title: "GOALZ report", keywords: b64(pack(true)) });
  put("goalz-report-" + ds(new Date()) + ".pdf", d.output("arraybuffer"));
}
async function imp(f) {
  try {
    let j,
      n = f.name.toLowerCase();
    if (/\.xlsx?$/.test(n)) {
      const wb = XLSX.read(await f.arrayBuffer());
      j = JSON.parse(
        XLSX.utils
          .sheet_to_json(wb.Sheets.Backup, { header: 1 })
          .slice(1)
          .map((r) => r[0])
          .join(""),
      );
    } else if (/\.json$/.test(n)) j = JSON.parse(await f.text());
    else {
      const m = (await f.text()).match(/Keywords\s*\(([A-Za-z0-9+\/=]+)\)/);
      j = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    }
    if (!Array.isArray(j.goals) && !Array.isArray(j.notes)) throw 0;
    PI = { j, r: plan(j) };
    render();
  } catch (e) {
    toast("That file isn’t a GOALZ export");
  }
}
function noteTxt(n) {
  return [
    n.t,
    fd(n.at),
    n.cat == "goal" ? "Goal related" : n.catx || "Other",
    n.goal && gg(n.goal) ? "Goal: " + gg(n.goal).t : "",
    "",
    htmlToText(n.body, n.files),
  ].join("\n");
}
function png(n) {
  const W = 800,
    c = document.createElement("canvas"),
    x = c.getContext("2d"),
    L = [];
  x.font = "20px sans-serif";
  (htmlToText(n.body, n.files) || "").split("\n").forEach((p) => {
    let l = "";
    p.split(" ").forEach((w) => {
      if (x.measureText(l + w).width > W - 80) {
        L.push(l);
        l = "";
      }
      l += w + " ";
    });
    L.push(l);
  });
  c.width = W;
  c.height = Math.max(300, 170 + L.length * 28);
  x.fillStyle = "#14161a";
  x.fillRect(0, 0, W, c.height);
  x.fillStyle = "#4da3ff";
  x.fillRect(0, 0, W, 6);
  x.fillStyle = "#fff";
  x.font = "bold 30px sans-serif";
  x.fillText(n.t || "Untitled", 40, 70);
  x.fillStyle = "#8b92a1";
  x.font = "15px sans-serif";
  x.fillText(fd(n.at), 40, 100);
  x.fillStyle = "#eceef2";
  x.font = "20px sans-serif";
  L.forEach((l, i) => x.fillText(l, 40, 150 + i * 28));
  c.toBlob((b) => put(safe(n.t) + ".png", b));
}
