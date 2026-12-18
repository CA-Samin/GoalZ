function sanitizeNoteHtml(html) {
  const t = document.createElement("template");
  t.innerHTML = String(html || "");
  const ok = [
    "P",
    "BR",
    "B",
    "STRONG",
    "I",
    "EM",
    "U",
    "S",
    "UL",
    "OL",
    "LI",
    "DIV",
    "SPAN",
    "FONT",
    "A",
    "IMG",
    "H1",
    "H2",
    "H3",
    "BLOCKQUOTE",
    "TABLE",
    "THEAD",
    "TBODY",
    "TR",
    "TD",
    "TH",
  ];
  t.content.querySelectorAll("*").forEach((el) => {
    if (!ok.includes(el.tagName)) {
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED"].includes(el.tagName))
        el.remove();
      else el.replaceWith(...el.childNodes);
      return;
    }
    [...el.attributes].forEach((at) => {
      const nm = at.name.toLowerCase();
      if (nm == "href" && el.tagName == "A") {
        const u = url(el.getAttribute("href"));
        if (u) {
          el.setAttribute("href", u);
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        } else el.removeAttribute("href");
      } else if (nm == "color" && el.tagName == "FONT") {
        if (!/^(#[0-9a-f]{3,8}|[a-z]+)$/i.test(el.getAttribute("color") || ""))
          el.removeAttribute("color");
      } else if (
        nm == "data-att" &&
        (el.tagName == "IMG" || el.tagName == "SPAN")
      ) {
      } else if (nm == "data-todo" && el.tagName == "SPAN") {
      } else if (nm == "data-box" && el.tagName == "DIV") {
      } else if (
        (nm == "colspan" || nm == "rowspan") &&
        (el.tagName == "TD" || el.tagName == "TH")
      ) {
      } else if (
        nm == "contenteditable" &&
        el.dataset &&
        (el.dataset.att ||
          el.dataset.box ||
          el.closest("[data-box]") ||
          el.classList.contains("nbhandle"))
      ) {
      } else if (
        nm == "class" &&
        el.dataset &&
        (el.dataset.att ||
          el.dataset.todo ||
          el.dataset.box ||
          el.closest("[data-box]") ||
          el.classList.contains("nbhandle"))
      ) {
      } else if (nm == "alt" && el.tagName == "IMG") {
      } else if (nm == "style") {
        const extra =
          el.dataset && el.dataset.box
            ? "|position|left|top|width|z-index"
            : "";
        const safe = (el.getAttribute("style") || "")
          .split(";")
          .filter((d) =>
            new RegExp(
              "^\\s*(font-size|color|background-color|text-align|max-width|border-radius|display|margin|text-decoration|border|border-collapse|padding|vertical-align" +
                extra +
                ")\\s*:",
              "i",
            ).test(d),
          )
          .join(";");
        if (safe) el.setAttribute("style", safe);
        else el.removeAttribute("style");
      } else if (nm == "size" && el.tagName == "FONT") {
      } else el.removeAttribute(at.name);
    });
  });
  return t.innerHTML;
}
function noteToHtml(n) {
  let h = n.body || "";
  h = /<[^>]+>/.test(h)
    ? sanitizeNoteHtml(h)
    : E(h)
        .split(/\n\s*\n/)
        .map((pp) => "<p>" + (pp.replace(/\n/g, "<br>") || "<br>") + "</p>")
        .join("");
  const links = (n.links || []).map((u) => url(u)).filter(Boolean);
  if (links.length)
    h +=
      "<p>" +
      links
        .map(
          (u) =>
            `<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(u)}</a>`,
        )
        .join("<br>") +
      "</p>";
  return h || "<p><br></p>";
}
function htmlToText(html, files) {
  const w = document.createElement("div");
  w.innerHTML = sanitizeNoteHtml(html || "");
  w.querySelectorAll("img[data-att],span[data-att]").forEach((el) => {
    const f = (files || []).find((x) => x.id == el.dataset.att);
    el.replaceWith(
      document.createTextNode(
        " [Attachment: " +
          (f ? f.n : el.alt || el.textContent || "file") +
          "] ",
      ),
    );
  });
  w.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (href && a.textContent.trim() != href)
      a.textContent = a.textContent + " (" + href + ")";
  });
  w.querySelectorAll("br").forEach((el) => el.replaceWith("\n"));
  w.querySelectorAll("p,div,li,h1,h2,h3,blockquote").forEach((el) =>
    el.appendChild(document.createTextNode("\n")),
  );
  return w.textContent.replace(/\n{3,}/g, "\n\n").trim();
}
function serializeNote() {
  const ed = document.getElementById("nbody");
  if (!ed) return cur() ? cur().body : "";
  const cl = ed.cloneNode(true);
  cl.querySelectorAll("img[data-att]").forEach((im) =>
    im.removeAttribute("src"),
  );
  const nn = cur();
  if (nn) nn.links = [];
  return sanitizeNoteHtml(cl.innerHTML);
}
function resolveNoteImgs() {
  const nn = cur();
  if (!nn) return;
  document.querySelectorAll("#nbody img[data-att]").forEach((im) => {
    const f = (nn.files || []).find((x) => x.id == im.dataset.att);
    if (f && f.d) im.src = f.d;
  });
}
function nbSave() {
  const nn = cur();
  if (!nn) return;
  nn.body = serializeNote();
  nn.ua = Date.now();
  save();
  const c = document.getElementById("nb-count");
  if (c)
    c.textContent = tlWordCount(htmlToText(nn.body, nn.files)).words + " words";
  const ed2 = document.getElementById("nb-edited");
  if (ed2) ed2.textContent = fd(nn.ua);
  const cardTitle = document.querySelector('.nbpage[data-i="' + nn.id + '"] b');
  if (cardTitle) cardTitle.textContent = nn.t || "Untitled";
}
function nbRestore() {
  const ed = document.getElementById("nbody");
  if (!ed) return false;
  ed.focus();
  const s = getSelection();
  const inside = s.anchorNode && ed.contains(s.anchorNode);
  if (!inside && window.__nSel) {
    try {
      s.removeAllRanges();
      s.addRange(window.__nSel);
    } catch (e) {}
  }
  return true;
}
function nFmtOp(op, val) {
  const ed = document.getElementById("nbody");
  if (!ed) return;
  nbRestore();
  switch (op) {
    case "bold":
      document.execCommand("bold");
      break;
    case "italic":
      document.execCommand("italic");
      break;
    case "underline":
      document.execCommand("underline");
      break;
    case "strike":
      document.execCommand("strikeThrough");
      break;
    case "block":
      document.execCommand("formatBlock", false, val || "p");
      break;
    case "ul":
      document.execCommand("insertUnorderedList");
      break;
    case "ol":
      document.execCommand("insertOrderedList");
      break;
    case "left":
      document.execCommand("justifyLeft");
      break;
    case "center":
      document.execCommand("justifyCenter");
      break;
    case "right":
      document.execCommand("justifyRight");
      break;
    case "justify":
      document.execCommand("justifyFull");
      break;
    case "indent":
      document.execCommand("indent");
      break;
    case "outdent":
      document.execCommand("outdent");
      break;
    case "undo":
      document.execCommand("undo");
      break;
    case "redo":
      document.execCommand("redo");
      break;
    case "clear":
      document.execCommand("removeFormat");
      break;
    case "color": {
      const inp = document.getElementById("nb-color");
      document.execCommand("foreColor", false, inp ? inp.value : "#ffd23f");
      break;
    }
    case "hilite": {
      const inp = document.getElementById("nb-hl");
      document.execCommand("hiliteColor", false, inp ? inp.value : "#665500");
      break;
    }
    case "size": {
      const s = getSelection();
      if (s.rangeCount && !s.getRangeAt(0).collapsed) {
        const r = s.getRangeAt(0),
          sp = document.createElement("span");
        sp.style.fontSize = val;
        try {
          r.surroundContents(sp);
        } catch (e) {
          const frag = r.extractContents();
          sp.appendChild(frag);
          r.insertNode(sp);
        }
        const nr = document.createRange();
        nr.selectNodeContents(sp);
        s.removeAllRanges();
        s.addRange(nr);
      } else {
        document.execCommand("fontSize", false, "7");
        ed.querySelectorAll('font[size="7"]').forEach((f) => {
          const sp = document.createElement("span");
          sp.style.fontSize = val;
          while (f.firstChild) sp.appendChild(f.firstChild);
          f.replaceWith(sp);
          const nr = document.createRange();
          nr.setStart(sp, 0);
          nr.collapse(true);
          s.removeAllRanges();
          s.addRange(nr);
          window.__nSel = nr.cloneRange();
        });
      }
      break;
    }
  }
  nbSave();
}
function nLink() {
  const ed = document.getElementById("nbody");
  if (!ed) return;
  const inp = document.getElementById("nlink-url"),
    u = url(inp ? inp.value : "");
  if (!u) return toast("Type a valid link first");
  nbRestore();
  const s = getSelection();
  if (s.rangeCount && s.getRangeAt(0).collapsed) {
    document.execCommand(
      "insertHTML",
      false,
      `<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(u)}</a>&nbsp;`,
    );
  } else document.execCommand("createLink", false, u);
  nbSave();
  if (inp) inp.value = "";
}
function insertAttInline(list) {
  const ed = document.getElementById("nbody");
  if (!ed || !list.length) return;
  nbRestore();
  const html = list
    .map((f) =>
      f.t && f.t.startsWith("image/")
        ? `<img data-att="${f.id}" alt="${E(f.n)}" src="${f.d}" style="max-width:100%;border-radius:10px;display:block;margin:8px 0"><p><br></p>`
        : `<span class="attchip" data-att="${f.id}" contenteditable="false">Attachment: ${E(f.n)}</span>&nbsp;`,
    )
    .join("");
  document.execCommand("insertHTML", false, html);
}

function nbSecOf(n) {
  return n.cat == "goal" ? "Goal related" : n.catx || "Other";
}
function nbSetSection(n, name) {
  if (name == "Goal related") {
    n.cat = "goal";
    n.catx = "";
  } else {
    n.cat = "other";
    n.catx = name == "Other" ? "" : name;
  }
}
function nbExtraSections() {
  try {
    return JSON.parse(localStorage.getItem("goalz-nb-sections") || "[]");
  } catch (e) {
    return [];
  }
}
function nbSaveSections(a) {
  try {
    localStorage.setItem("goalz-nb-sections", JSON.stringify(a));
  } catch (e) {}
}
function nbSectionList() {
  const names = ["Goal related"];
  const add = (s) => {
    s = String(s || "").trim();
    if (s && !names.includes(s)) names.push(s);
  };
  nbExtraSections().forEach(add);
  S.notes.filter((n) => !n.del).forEach((n) => add(nbSecOf(n)));
  return names;
}
function nbSecColor(name) {
  const cols = [
    "var(--y)",
    "var(--b)",
    "var(--g)",
    "#c792ff",
    "#ff9a3d",
    "#ff4d5e",
    "#56ccf2",
  ];
  let h = 0;
  String(name)
    .split("")
    .forEach((c) => (h = (h * 31 + c.charCodeAt(0)) >>> 0));
  return cols[h % cols.length];
}
function nbCurSection() {
  if (V.nbSection === undefined) {
    try {
      V.nbSection = localStorage.getItem("goalz-nb-section") || "__all";
    } catch (e) {
      V.nbSection = "__all";
    }
  }
  return V.nbSection;
}
function nbSetCurSection(s) {
  V.nbSection = s;
  try {
    localStorage.setItem("goalz-nb-section", s);
  } catch (e) {}
}
function nbPages() {
  let L = S.notes.filter((n) => !n.del);
  const sec = nbCurSection();
  if (sec != "__all") L = L.filter((n) => nbSecOf(n) == sec);
  const q = (V.nq || "").trim().toLowerCase();
  if (q)
    L = L.filter((n) =>
      (n.t + " " + htmlToText(n.body || "", n.files)).toLowerCase().includes(q),
    );
  const s = V.nsort || "edited";
  L.sort((a, b) =>
    s == "created"
      ? b.at - a.at
      : s == "title"
        ? String(a.t || "").localeCompare(String(b.t || ""))
        : (b.ua || b.at) - (a.ua || a.at),
  );
  return L;
}
function nbRail() {
  const counts = {};
  S.notes
    .filter((n) => !n.del)
    .forEach((n) => {
      const s = nbSecOf(n);
      counts[s] = (counts[s] || 0) + 1;
    });
  const cur2 = nbCurSection();
  const row = (key, label, color, cnt) =>
    `<button type="button" class="nbsec ${cur2 == key ? "sel" : ""}" data-a="nbSection" data-i="${E(key)}"><span class="nbsec-dot" style="--c:${color}"></span>${E(label)}<span class="nbcnt">${cnt}</span></button>`;
  return `<div class="nbrail"><div class="nbrail-h">Sections</div>${row("__all", "All pages", "var(--mu)", S.notes.filter((n) => !n.del).length)}${nbSectionList()
    .map((s) => row(s, s, nbSecColor(s), counts[s] || 0))
    .join(
      "",
    )}<div class="nbsecnew"><button type="button" class="btn sm b" data-a="nbNewSec">${I("plus")} New section</button><div id="nb-secform" style="display:none;margin-top:8px"><input class="in" id="nb-secname" placeholder="Section name" maxlength="40" style="margin:0 0 6px"><button type="button" class="btn sm g" data-a="nbAddSection">Add section</button></div></div></div>`;
}
function nbPageCard(n) {
  const snip = htmlToText(n.body || "", n.files)
    .replace(/\s+/g, " ")
    .slice(0, 90);
  return `<div class="nbpage ${V.note == n.id ? "sel" : ""}" data-a="opn" data-i="${n.id}"><b>${E(n.t || "Untitled")}</b><small>${fd(n.ua || n.at)}${(n.files || []).length ? " · 📎 " + n.files.length : ""}</small>${snip ? `<p>${E(snip)}</p>` : ""}</div>`;
}
function nbPageList() {
  const L = nbPages(),
    s = V.nsort || "edited";
  return `<div class="nbpages"><div class="nbpages-h"><input class="in" id="nb-search" placeholder="Search pages" value="${E(V.nq || "")}" style="margin:0"><select class="in" data-c="nbsort" style="margin:0"><option value="edited" ${s == "edited" ? "selected" : ""}>Recently edited</option><option value="created" ${s == "created" ? "selected" : ""}>Recently created</option><option value="title" ${s == "title" ? "selected" : ""}>Title A–Z</option></select></div><button type="button" class="btn g sm" data-a="nn" style="margin:10px 0">${I("plus")} New page</button><div class="nplist">${L.length ? L.map(nbPageCard).join("") : `<div class="empty" style="padding:24px 10px"><p>No pages here yet.<br>Tap “New page” to start writing.</p></div>`}</div></div>`;
}
function nbIns(kind) {
  const ed = document.getElementById("nbody");
  if (!ed) return;
  nbRestore();
  const s0 = getSelection();
  if (!s0.rangeCount || !ed.contains(s0.anchorNode)) {
    ed.focus();
    s0.selectAllChildren(ed);
    s0.collapseToEnd();
  }
  if (kind == "table") {
    document.execCommand(
      "insertHTML",
      false,
      "<table><tbody><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></tbody></table><p><br></p>",
    );
  } else if (kind == "todo") {
    document.execCommand(
      "insertHTML",
      false,
      '<p><span data-todo="0" class="nbtodo">☐</span> To-do item</p><p><br></p>',
    );
  } else if (kind == "box") {
    const count = ed.querySelectorAll("[data-box]").length,
      x = 24 + (count % 4) * 36,
      y = 24 + (count % 3) * 36;
    document.execCommand(
      "insertHTML",
      false,
      `<div data-box="1" style="position:absolute;left:${x}px;top:${y}px;width:260px"><span class="nbhandle" contenteditable="false">⠿</span><p class="nbboxbody">Text box — type here…</p></div><p><br></p>`,
    );
    nbSave();
    initNbBoxes();
    const body = ed.querySelectorAll(".nbboxbody");
    const last = body[body.length - 1];
    if (last) {
      last.focus();
      const sel = getSelection();
      if (sel) {
        sel.selectAllChildren(last);
        sel.collapseToEnd();
      }
    }
    return;
  } else if (kind.slice(0, 6) == "emoji:") {
    document.execCommand("insertHTML", false, kind.slice(6) + "&nbsp;");
  }
  nbSave();
}
function initNbBoxes() {
  const ed = document.getElementById("nbody");
  if (!ed) return;
  if (!ed.__nbInit) {
    ed.__nbInit = true;
    ed.addEventListener("click", (e) => {
      const td = e.target.closest ? e.target.closest("[data-todo]") : null;
      if (td) {
        e.preventDefault();
        const done = td.dataset.todo == "1";
        td.dataset.todo = done ? "0" : "1";
        td.textContent = done ? "☐" : "☑";
        const line = td.closest("p,div,li");
        if (line) line.style.textDecoration = done ? "" : "line-through";
        nbSave();
        return;
      }
      if (e.target === ed) {
        const last = ed.lastElementChild;
        if (!last || last.tagName != "P" || last.innerText.trim() != "") {
          ed.insertAdjacentHTML("beforeend", "<p><br></p>");
          nbSave();
        }
        ed.focus();
        const s = getSelection();
        if (s) {
          s.selectAllChildren(ed);
          s.collapseToEnd();
        }
      }
    });
  }
  ed.querySelectorAll("[data-box]").forEach((box) => {
    const h = box.querySelector(".nbhandle");
    if (!h || h.__nbDrag) return;
    h.__nbDrag = true;
    h.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const r = box.getBoundingClientRect(),
        pr = ed.getBoundingClientRect(),
        dx = e.clientX - r.left,
        dy = e.clientY - r.top,
        mv = (ev) => {
          box.style.left =
            Math.max(0, ev.clientX - pr.left - dx + ed.scrollLeft) + "px";
          box.style.top =
            Math.max(0, ev.clientY - pr.top - dy + ed.scrollTop) + "px";
        },
        up = () => {
          document.removeEventListener("pointermove", mv);
          document.removeEventListener("pointerup", up);
          nbSave();
        };
      document.addEventListener("pointermove", mv);
      document.addEventListener("pointerup", up);
    });
  });
}
async function openFilePreview(f) {
  if (!f) return;
  PVF = f;
  if (PVURL) {
    URL.revokeObjectURL(PVURL);
    PVURL = "";
  }
  let blob = null;
  try {
    blob = await fileBlob(f);
  } catch (e) {}
  const u = blob ? URL.createObjectURL(blob) : "";
  PVURL = u;
  const isImg = !!(f.t && f.t.startsWith("image/") && u),
    isPdf = f.t == "application/pdf" || /\.pdf$/i.test(f.n || ""),
    isVid = f.t && f.t.startsWith("video/"),
    isAud = f.t && f.t.startsWith("audio/"),
    isTxt = f.t && f.t.startsWith("text/");
  let body = "";
  if (isImg)
    body = `<img src="${u}" alt="${E(f.n || "")}" style="max-width:100%;max-height:62vh;border-radius:12px;display:block;margin:0 auto">`;
  else if (isPdf)
    body = `<object data="${u}" type="application/pdf" style="width:100%;height:62vh;border-radius:12px;background:#fff"><iframe src="${u}" style="width:100%;height:100%;border:0"></iframe></object>`;
  else if (isVid)
    body = `<video src="${u}" controls style="width:100%;max-height:62vh;border-radius:12px;background:#000"></video>`;
  else if (isAud)
    body = `<audio src="${u}" controls style="width:100%"></audio>`;
  else if (isTxt)
    body = `<pre id="pv-txt" style="white-space:pre-wrap;max-height:62vh;overflow:auto;background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:14px">Loading preview...</pre>`;
  else
    body = `<div style="text-align:center;padding:26px 10px;color:var(--mu)"><div style="color:var(--y)">${I("clip")}</div><div style="margin-top:8px">Preview is not available for this file type.</div><div style="font-size:13px;margin-top:6px">You can download the file to view it.</div></div>`;
  document.getElementById("pv").innerHTML =
    `<div class="ov" style="z-index:60"><div class="mo" style="max-width:760px"><div class="top"><b class="grow" style="word-break:break-all">${E(f.n || "File")}</b><button class="btn sm" data-a="pvClose">Close</button></div><div style="color:var(--mu);font-size:12px;margin-bottom:10px">${E(f.t || "file")}${f.d ? " - approx " + Math.round((f.d.length * 0.75) / 1024) + " KB" : ""}</div>${body}<div class="top" style="justify-content:flex-end;margin-top:14px"><button class="btn g" data-a="pvDl">${I("dl")} Download file</button></div></div></div>`;
  if (isTxt && f.d)
    fetch(f.d)
      .then((r) => r.text())
      .then((tx) => {
        const e = document.getElementById("pv-txt");
        if (e) e.textContent = tx.slice(0, 200000);
      })
      .catch(() => {
        const e = document.getElementById("pv-txt");
        if (e) e.textContent = "Preview could not be loaded.";
      });
}

function nbook() {
  if (V.note) return editor();
  return `<h2>Notebook</h2><div class="top"><span class="grow" style="color:var(--mu)">Sections on the left, pages in the middle, canvas on the right — just like OneNote.</span></div><div class="nbwrap">${nbRail()}${nbPageList()}<div class="nbempty"><p>Select a page to open it,<br>or tap “New page”.</p></div></div>`;
}
function editor() {
  const n = cur();
  const grp = (lab, inner) =>
    `<div class="nbrgroup"><span class="nbrlab">${lab}</span><div class="nbrrow">${inner}</div></div>`;
  const fb = (op, label, val, title) =>
    `<button type="button" class="btn sm nbb" data-a="nFmt" data-op="${op}"${val ? ` data-val="${val}"` : ""}${title ? ` title="${title}"` : ""}>${label}</button>`;
  return `<h2>Notebook</h2><div class="nbwrap">${nbRail()}${nbPageList()}<div class="nbmain">
<div class="top"><button class="btn sm" data-a="bk">${I("l")} Pages</button><span class="grow"></span><button class="btn b sm" data-a="nbDup" data-i="${n.id}">Duplicate</button><button class="btn g sm" data-a="tx">${I("dl")} TXT</button><button class="btn r sm" data-a="pf">${I("dl")} PDF</button><button class="btn b sm" data-a="im">${I("dl")} Image</button><button class="btn r sm" data-a="dn" title="Delete page">${I("trash")}</button></div>
<input class="in big nbtitle" data-n="t" placeholder="Page title" value="${E(n.t)}">
<div class="nbmeta"><span>Created ${fd(n.at)}</span><span>Edited <span id="nb-edited">${fd(n.ua || n.at)}</span></span><span id="nb-count">${tlWordCount(htmlToText(noteToHtml(n), n.files)).words} words</span></div>
<div class="rw" style="margin-top:8px"><label style="flex:1">Section<select class="in" data-n="catsec">${nbSectionList()
    .map(
      (s) =>
        `<option value="${E(s)}" ${nbSecOf(n) == s ? "selected" : ""}>${E(s)}</option>`,
    )
    .join(
      "",
    )}</select></label><label style="flex:1">Linked goal<select class="in" data-n="goal"><option value="">None</option>${S.goals
    .filter((g) => !g.del)
    .map(
      (g) =>
        `<option value="${g.id}" ${n.goal == g.id ? "selected" : ""}>${E(g.t)}</option>`,
    )
    .join("")}</select></label></div>
<div class="nbribbon">
${grp("Font", fb("bold", "<b>B</b>", "", "Bold") + fb("italic", "<i>I</i>", "", "Italic") + fb("underline", "<u>U</u>", "", "Underline") + fb("strike", "<s>S</s>", "", "Strikethrough") + `<span class="nbsep"></span>` + fb("size", "Small", "13px") + fb("size", "Normal", "15px") + fb("size", "Large", "21px") + fb("size", "Huge", "29px") + `<input type="color" id="nb-color" value="#ffd23f" title="Text colour" style="width:38px;height:30px;padding:2px;background:var(--p);border:1px solid var(--ln);border-radius:8px">` + fb("color", "Text") + `<input type="color" id="nb-hl" value="#665500" title="Highlight" style="width:38px;height:30px;padding:2px;background:var(--p);border:1px solid var(--ln);border-radius:8px">` + fb("hilite", "Highlight"))}
${grp("Paragraph", fb("block", "Normal", "p") + fb("block", "H1", "h1") + fb("block", "H2", "h2") + fb("block", "H3", "h3") + `<span class="nbsep"></span>` + fb("ul", "• List", "", "Bullet list") + fb("ol", "1. List", "", "Numbered list") + `<span class="nbsep"></span>` + fb("left", "Left") + fb("center", "Centre") + fb("right", "Right") + fb("justify", "Justify") + `<span class="nbsep"></span>` + fb("indent", "Indent") + fb("outdent", "Outdent"))}
${grp("Insert", `<input id="nlink-url" class="in" style="flex:1;min-width:150px;margin:0" placeholder="Paste link: https://..."><button type="button" class="btn sm g" data-a="nLink">Insert link</button><label class="btn sm b" style="display:inline-flex">${I("clip")} Attach at cursor<input type="file" multiple hidden data-c="nf"></label>` + `<button type="button" class="btn sm b" data-a="nIns" data-i="table">Table</button><button type="button" class="btn sm b" data-a="nIns" data-i="todo">☑ To-do</button><button type="button" class="btn sm b" data-a="nIns" data-i="box">Text box</button>` + ["😀", "📌", "⭐", "✅", "💡", "❗", "❓", "➡️"].map((e) => `<button type="button" class="btn sm nbb" data-a="nIns" data-i="emoji:${e}">${e}</button>`).join(""))}
${grp("Edit", fb("undo", "Undo") + fb("redo", "Redo") + `<button type="button" class="btn sm r" data-a="nFmt" data-op="clear">Clear formatting</button>`)}
</div>
<div class="nbpaper"><div id="nbody" class="nbody nbcanvas" contenteditable="true" spellcheck="true">${noteToHtml(n)}</div></div>
<div style="margin-top:12px;color:var(--mu);font-size:13px">All attachments in this page — tap a file name to download:</div><div class="dt">${fh(n.files)}</div>
${n.goal && gg(n.goal) ? `<div style="margin-top:10px"><button type="button" class="chip" style="--c:var(--y);cursor:pointer" data-a="jump" data-i="${n.goal}">${I("link")} Goal: ${E(gg(n.goal).t)}</button></div>` : ""}
</div></div>`;
}
