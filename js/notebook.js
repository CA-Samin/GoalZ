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
      } else if (nm == "contenteditable" && el.dataset && el.dataset.att) {
      } else if (nm == "class" && el.dataset && el.dataset.att) {
      } else if (nm == "alt" && el.tagName == "IMG") {
      } else if (nm == "style") {
        const safe = (el.getAttribute("style") || "")
          .split(";")
          .filter((d) =>
            /^\s*(font-size|color|background-color|text-align|max-width|border-radius|display|margin)\s*:/i.test(
              d,
            ),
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
  const L = S.notes.filter((n) => !n.del).sort((a, b) => b.at - a.at);
  return `<h2>Notebook</h2><div class="top"><span class="grow" style="color:var(--mu)">Private thoughts, experiences, reflections.</span><button class="btn b" data-a="nn">${I("plus")} New note</button></div>${L.length ? L.map((n) => `<div class="nt" data-a="opn" data-i="${n.id}"><b>${E(n.t || "Untitled")}</b><small>${fd(n.at)} · ${n.cat == "goal" ? "Goal related" : E(n.catx || "Other")}</small></div>`).join("") : `<div class="empty">${I("nb")}<p>Your notebook is empty.<br>Write about your day, wins or wobbles.</p></div>`}`;
}
function editor() {
  const n = cur();
  return `<div class="top"><button class="btn sm" data-a="bk">${I("l")} Back</button><span class="grow"></span><button class="btn g sm" data-a="tx">${I("dl")} TXT</button><button class="btn r sm" data-a="pf">${I("dl")} PDF</button><button class="btn b sm" data-a="im">${I("dl")} Image</button><button class="btn r sm" data-a="dn">${I("trash")}</button></div>
<input class="in big" data-n="t" placeholder="Title" value="${E(n.t)}"><small style="color:var(--mu)">Created ${fd(n.at)}</small>
<div class="rw" style="margin-top:10px"><label>Category<select class="in" data-n="cat"><option value="goal" ${n.cat == "goal" ? "selected" : ""}>Goal related</option><option value="other" ${n.cat != "goal" ? "selected" : ""}>Others</option></select></label>${n.cat != "goal" ? `<label>Custom category<input class="in" data-n="catx" value="${E(n.catx)}" placeholder="e.g. Journal"></label>` : ""}</div>
<label>Linked goal</label><select class="in" data-n="goal"><option value="">None</option>${S.goals
    .filter((g) => !g.del)
    .map(
      (g) =>
        `<option value="${g.id}" ${n.goal == g.id ? "selected" : ""}>${E(g.t)}</option>`,
    )
    .join("")}</select>
<div class="nbtools"><div class="nbrow"><button type="button" class="btn sm nbb" data-a="nFmt" data-op="bold" title="Bold"><b>B</b></button><button type="button" class="btn sm nbb" data-a="nFmt" data-op="italic" title="Italic"><i>I</i></button><button type="button" class="btn sm nbb" data-a="nFmt" data-op="underline" title="Underline"><u>U</u></button><button type="button" class="btn sm nbb" data-a="nFmt" data-op="strike" title="Strikethrough"><s>S</s></button><span class="nbsep"></span><button type="button" class="btn sm" data-a="nFmt" data-op="block" data-val="p">Normal</button><button type="button" class="btn sm" data-a="nFmt" data-op="block" data-val="h1">H1</button><button type="button" class="btn sm" data-a="nFmt" data-op="block" data-val="h2">H2</button><button type="button" class="btn sm" data-a="nFmt" data-op="block" data-val="h3">H3</button></div><div class="nbrow"><span style="color:var(--mu);font-size:12px">Size</span><button type="button" class="btn sm" data-a="nFmt" data-op="size" data-val="13px">Small</button><button type="button" class="btn sm" data-a="nFmt" data-op="size" data-val="15px">Normal</button><button type="button" class="btn sm" data-a="nFmt" data-op="size" data-val="21px">Large</button><button type="button" class="btn sm" data-a="nFmt" data-op="size" data-val="29px">Huge</button><span class="nbsep"></span><span style="color:var(--mu);font-size:12px">Text colour</span><input type="color" id="nb-color" value="#ffd23f" style="width:38px;height:30px;padding:2px;background:var(--p);border:1px solid var(--ln);border-radius:8px"><button type="button" class="btn sm" data-a="nFmt" data-op="color">Apply</button><span style="color:var(--mu);font-size:12px">Highlight</span><input type="color" id="nb-hl" value="#665500" style="width:38px;height:30px;padding:2px;background:var(--p);border:1px solid var(--ln);border-radius:8px"><button type="button" class="btn sm" data-a="nFmt" data-op="hilite">Apply</button></div><div class="nbrow"><button type="button" class="btn sm" data-a="nFmt" data-op="ul" title="Bullet list">• List</button><button type="button" class="btn sm" data-a="nFmt" data-op="ol" title="Numbered list">1. List</button><span class="nbsep"></span><button type="button" class="btn sm" data-a="nFmt" data-op="left">Left</button><button type="button" class="btn sm" data-a="nFmt" data-op="center">Centre</button><button type="button" class="btn sm" data-a="nFmt" data-op="right">Right</button><button type="button" class="btn sm" data-a="nFmt" data-op="justify">Justify</button><span class="nbsep"></span><button type="button" class="btn sm" data-a="nFmt" data-op="indent">Indent</button><button type="button" class="btn sm" data-a="nFmt" data-op="outdent">Outdent</button><button type="button" class="btn sm" data-a="nFmt" data-op="undo">Undo</button><button type="button" class="btn sm" data-a="nFmt" data-op="redo">Redo</button><button type="button" class="btn sm r" data-a="nFmt" data-op="clear">Clear formatting</button></div><div class="nbrow"><input id="nlink-url" class="in" style="flex:1;min-width:160px;margin:0" placeholder="Paste link: https://..."><button type="button" class="btn sm g" data-a="nLink">Insert link</button><label class="btn sm b" style="display:inline-flex">${I("clip")} Attach at cursor<input type="file" multiple hidden data-c="nf"></label><span id="nb-count" style="color:var(--mu);font-size:12px;margin-left:auto">${tlWordCount(htmlToText(noteToHtml(n), n.files)).words} words</span></div></div><div id="nbody" class="in nbody" contenteditable="true" spellcheck="true">${noteToHtml(n)}</div>
<div style="margin-top:12px;color:var(--mu);font-size:13px">All attachments in this note - tap a file name to download:</div><div class="dt">${fh(n.files)}</div>
${n.goal && gg(n.goal) ? `<div class="chip" style="--c:var(--y);display:inline-block;cursor:pointer" data-a="jump" data-i="${n.goal}">${I("link")} Goal: ${E(gg(n.goal).t)}</div>` : ""}`;
}
