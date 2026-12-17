const TLF = [
  [
    "imgconv",
    "Image Converter",
    "JPG, PNG or WebP in one click",
    "im",
    "Photo formats",
  ],
  [
    "imgpdf",
    "Images to PDF",
    "Many photos into one PDF",
    "im",
    "Study-note scans",
  ],
  [
    "scan",
    "Photo to Scan",
    "Turn a photo into a clean document",
    "scan",
    "Pages & receipts",
  ],
  [
    "resize",
    "Compress / Resize",
    "Smaller images for sharing",
    "resize",
    "WhatsApp ready",
  ],
  ["pdfmerge", "Merge PDFs", "Join many PDFs into one", "bu", "One file"],
  [
    "pdfsplit",
    "Split PDF",
    "Keep only the pages you need",
    "split",
    "e.g. 1-3, 5",
  ],
  [
    "textpdf",
    "Text to PDF",
    "Notes into a printable PDF",
    "nb",
    "Revise anywhere",
  ],
  [
    "wordcount",
    "Word Counter",
    "Words, reading time and more",
    "edit",
    "Essays & answers",
  ],
  [
    "textfix",
    "Text Transformer",
    "Case, cleanup, duplicate lines",
    "edit",
    "Copy-paste fixer",
  ],
  [
    "marks",
    "CA Marks Calculator",
    "Aggregate, pass check, exemptions",
    "an",
    "40% & 50% rule",
  ],
  [
    "study",
    "Study Hours Planner",
    "Hours per day till exam day",
    "cal",
    "Exam plan",
  ],
  [
    "emi",
    "EMI Calculator",
    "Loan EMI and total interest",
    "an",
    "Loans & interest",
  ],
  [
    "datecalc",
    "Date Calculator",
    "Age and gap between dates",
    "cal",
    "Days counter",
  ],
  ["qr", "QR Generator", "Turn links or text into QR", "qr", "Share instantly"],
  [
    "password",
    "Password Generator",
    "Strong random passwords",
    "lk",
    "Stay safe",
  ],
  [
    "unit",
    "Unit Converter",
    "Length, weight, temperature",
    "swap",
    "Everyday use",
  ],
];
const TLUNITS = {
  Length: {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
    mi: 1609.344,
  },
  Weight: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, lb: 0.453592, oz: 0.0283495 },
  Temperature: { c: 1, f: 1, k: 1 },
};
function tlInfo(k, txt) {
  const e = document.getElementById(k + "-info");
  if (e) e.textContent = txt;
}
function tlOut(k, txt) {
  const e = document.getElementById(k + "-out");
  if (e) {
    e.style.display = "block";
    e.textContent = txt;
  }
}
function tlRenderImgs() {
  const box = document.getElementById("imgpdf-thumbs");
  if (!box) return;
  box.innerHTML =
    (TF.imgpdf || [])
      .map(
        (f, i) =>
          `<span class="tlthumb"><img src="${URL.createObjectURL(f)}" alt=""><button type="button" data-a="tlRmImg" data-i="${i}" aria-label="Remove image">✕</button></span>`,
      )
      .join("") || '<div class="tlinfo">No images chosen</div>';
}
function toolFile(inp) {
  const k = inp.dataset.tlf;
  TF[k] = [...inp.files];
  tlInfo(
    k,
    TF[k].length +
      " file(s): " +
      TF[k]
        .map((f) => f.name + " (" + Math.round(f.size / 1024) + " KB)")
        .join(", "),
  );
  if (k == "imgpdf") tlRenderImgs();
  if (["imgconv", "scan", "resize"].includes(k) && TF[k][0]) {
    const prev = document.getElementById(k + "-prev");
    if (prev) {
      prev.src = URL.createObjectURL(TF[k][0]);
      prev.style.display = "block";
    }
  }
}
async function loadImgFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = url;
    });
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0);
    return c;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}
function canvasBlob(c, type, q) {
  return new Promise((res) => c.toBlob(res, type, q));
}
function tlScale(c, max) {
  const m = Math.max(c.width, c.height);
  if (m <= max) return c;
  const sc = max / m,
    o = document.createElement("canvas");
  o.width = Math.round(c.width * sc);
  o.height = Math.round(c.height * sc);
  o.getContext("2d").drawImage(c, 0, 0, o.width, o.height);
  return o;
}
async function tlConvertImage(file, type, q) {
  let c = await loadImgFile(file);
  if (type == "image/jpeg") {
    const o = document.createElement("canvas");
    o.width = c.width;
    o.height = c.height;
    const x = o.getContext("2d");
    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, o.width, o.height);
    x.drawImage(c, 0, 0);
    c = o;
  }
  return canvasBlob(c, type, q || 0.92);
}
async function tlScan(file, bw) {
  let c = tlScale(await loadImgFile(file), 2000);
  const x = c.getContext("2d"),
    id = x.getImageData(0, 0, c.width, c.height),
    d = id.data,
    grays = new Float32Array(c.width * c.height);
  for (let i = 0, j = 0; i < d.length; i += 4, j++)
    grays[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  let th = 160;
  if (bw) {
    const hist = new Array(256).fill(0);
    grays.forEach((g) => hist[Math.min(255, Math.max(0, Math.floor(g)))]++);
    const tot = grays.length;
    let sum = 0;
    hist.forEach((n, idx) => (sum += idx * n));
    let w0 = 0,
      sum0 = 0,
      best = -1;
    for (let t = 0; t < 256; t++) {
      w0 += hist[t];
      if (!w0) continue;
      const w1 = tot - w0;
      if (!w1) break;
      sum0 += t * hist[t];
      const m0 = sum0 / w0,
        m1 = (sum - sum0) / w1,
        vb = w0 * w1 * (m0 - m1) * (m0 - m1);
      if (vb > best) {
        best = vb;
        th = t;
      }
    }
  }
  const sorted = [...grays].sort((a, b) => a - b),
    lo = sorted[Math.floor(sorted.length * 0.02)] || 0,
    hi = sorted[Math.floor(sorted.length * 0.98)] || 255,
    rng = Math.max(1, hi - lo);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    let v = bw
      ? grays[j] > th
        ? 255
        : 0
      : Math.round(((grays[j] - lo) / rng) * 255);
    v = Math.min(255, Math.max(0, v));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  x.putImageData(id, 0, 0);
  return canvasBlob(c, "image/png");
}
async function tlResize(file, maxDim, q, type) {
  let c = await loadImgFile(file);
  c = tlScale(c, maxDim);
  if (type == "image/jpeg") {
    const o = document.createElement("canvas");
    o.width = c.width;
    o.height = c.height;
    const x = o.getContext("2d");
    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, o.width, o.height);
    x.drawImage(c, 0, 0);
    c = o;
  }
  return canvasBlob(c, type || "image/jpeg", q || 0.82);
}
async function tlImagesPdf(files) {
  if (!window.jspdf)
    throw new Error("PDF library is loading - check internet and try again");
  const { jsPDF } = window.jspdf;
  let pdf = null;
  for (let idx = 0; idx < files.length; idx++) {
    const c = await loadImgFile(files[idx]),
      orient = c.width > c.height ? "landscape" : "portrait";
    if (!pdf)
      pdf = new jsPDF({ orientation: orient, unit: "pt", format: "a4" });
    else pdf.addPage("a4", orient);
    const pw = pdf.internal.pageSize.getWidth(),
      ph = pdf.internal.pageSize.getHeight(),
      mg = 36,
      sc = Math.min((pw - mg * 2) / c.width, (ph - mg * 2) / c.height),
      w = c.width * sc,
      h = c.height * sc;
    pdf.addImage(
      c.toDataURL("image/jpeg", 0.88),
      "JPEG",
      (pw - w) / 2,
      (ph - h) / 2,
      w,
      h,
    );
  }
  if (!pdf) throw new Error("No images");
  return pdf.output("arraybuffer");
}
function tlTextPdf(text, title) {
  if (!window.jspdf)
    throw new Error("PDF library is loading - check internet and try again");
  const { jsPDF } = window.jspdf,
    d = new jsPDF();
  let y = 16;
  d.setFontSize(16);
  d.text(String(title || "Notes").slice(0, 80), 15, y);
  y += 9;
  d.setFontSize(11);
  String(text || "")
    .split("\n")
    .forEach((para) => {
      d.splitTextToSize(para, 180).forEach((ln) => {
        if (y > 285) {
          d.addPage();
          y = 15;
        }
        d.text(ln, 15, y);
        y += 6;
      });
    });
  return d.output("arraybuffer");
}
function tlParseRange(range, n) {
  const out = new Set();
  String(range || "")
    .split(",")
    .forEach((part) => {
      part = part.trim();
      if (!part) return;
      if (part.includes("-")) {
        const ab = part.split("-").map((x) => parseInt(x));
        for (let i = ab[0]; i <= ab[1]; i++)
          if (i >= 1 && i <= n) out.add(i - 1);
      } else {
        const i = parseInt(part);
        if (i >= 1 && i <= n) out.add(i - 1);
      }
    });
  return [...out].sort((a, b) => a - b);
}
async function tlMergePdf(files) {
  if (!window.PDFLib)
    throw new Error("PDF library is loading - check internet and try again");
  const out = await PDFLib.PDFDocument.create();
  for (const f of files) {
    const src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
    (await out.copyPages(src, src.getPageIndices())).forEach((pg) =>
      out.addPage(pg),
    );
  }
  return out.save();
}
async function tlSplitPdf(file, range) {
  if (!window.PDFLib)
    throw new Error("PDF library is loading - check internet and try again");
  const src = await PDFLib.PDFDocument.load(await file.arrayBuffer()),
    idx = tlParseRange(range, src.getPageCount());
  if (!idx.length) throw new Error("Enter valid pages, e.g. 1-3, 5");
  const out = await PDFLib.PDFDocument.create();
  (await out.copyPages(src, idx)).forEach((pg) => out.addPage(pg));
  return out.save();
}
async function tlQrBlob(text) {
  if (!window.QRCode)
    throw new Error("QR library is loading - check internet and try again");
  const div = document.createElement("div");
  new QRCode(div, {
    text: String(text || "https://example.com"),
    width: 512,
    height: 512,
    colorDark: "#000000",
    colorLight: "#ffffff",
  });
  await new Promise((r) => setTimeout(r, 120));
  const can = div.querySelector("canvas");
  if (can) return canvasBlob(can, "image/png");
  const img = div.querySelector("img");
  if (img && img.src) return (await fetch(img.src)).blob();
  throw new Error("QR generation failed");
}
function tlWordCount(text) {
  const t = String(text || ""),
    words = t.trim() ? t.trim().split(/\s+/).length : 0;
  return {
    words,
    chars: t.length,
    charsNoSpace: t.replace(/\s/g, "").length,
    sentences: (t.match(/[^.!?]+[.!?]+/g) || []).length,
    paragraphs: t.trim()
      ? t.split(/\n\s*\n/).filter((x) => x.trim()).length
      : 0,
    readMin: Math.ceil(words / 200),
    speakMin: Math.ceil(words / 130),
  };
}
function tlTextOp(text, op, find, rep) {
  text = String(text || "");
  const lines = text.split("\n");
  switch (op) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    case "sentence":
      return text
        .toLowerCase()
        .replace(
          /(^\s*|[.!?]\s+)([a-z])/g,
          (m, p1, p2) => p1 + p2.toUpperCase(),
        );
    case "trim":
      return lines
        .map((l) => l.trim().replace(/\s+/g, " "))
        .filter(Boolean)
        .join("\n");
    case "dedupe":
      return [...new Set(lines.map((l) => l.trim()).filter(Boolean))].join(
        "\n",
      );
    case "sort":
      return lines
        .map((l) => l.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))
        .join("\n");
    case "replace":
      if (!find) throw new Error("Type the word to find first");
      return text.split(find).join(rep || "");
    case "b64enc":
      return btoa(unescape(encodeURIComponent(text)));
    case "b64dec":
      return decodeURIComponent(escape(atob(text.trim())));
    default:
      return text;
  }
}
function tlMarks(rows) {
  const got = rows.reduce((s, r) => s + (+r.got || 0), 0),
    max = rows.reduce((s, r) => s + (+r.max || 0), 0),
    pct = max ? (got / max) * 100 : 0;
  const valid = rows.filter((r) => (+r.max || 0) > 0);
  return {
    got,
    max,
    pct,
    valid,
    pass:
      valid.length > 0 &&
      valid.every((r) => ((+r.got || 0) / +r.max) * 100 >= 40) &&
      pct >= 50,
    exempt: valid
      .filter((r) => ((+r.got || 0) / +r.max) * 100 >= 60)
      .map((r) => r.name),
    below: valid
      .filter((r) => ((+r.got || 0) / +r.max) * 100 < 40)
      .map((r) => r.name),
  };
}
function tlStudy(dateStr, totalHours, donePct, avail) {
  if (!dateStr) throw new Error("Pick your exam date");
  const tgt = pd(dateStr);
  if (isNaN(tgt)) throw new Error("Invalid exam date");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.ceil((tgt - today) / 86400000)),
    remain = Math.max(0, (+totalHours || 0) * (1 - (+donePct || 0) / 100));
  return {
    days,
    remain,
    perDay: days ? remain / days : 0,
    feasible:
      (+avail || 0) > 0 ? (+avail || 0) >= remain / Math.max(1, days) : null,
  };
}
function tlEmi(p, r, years) {
  const m = (+r || 0) / 1200,
    n = Math.max(1, Math.round((+years || 0) * 12)),
    amt = +p || 0;
  if (amt <= 0) throw new Error("Enter loan amount");
  const emi = m == 0 ? amt / n : (amt * m) / (1 - Math.pow(1 + m, -n));
  return { emi, n, interest: emi * n - amt, total: emi * n };
}
function tlSip(monthly, r, years) {
  const m = (+r || 0) / 1200,
    n = Math.max(1, Math.round((+years || 0) * 12)),
    pmt = +monthly || 0;
  if (pmt <= 0) throw new Error("Enter monthly investment");
  const fv =
    m == 0 ? pmt * n : pmt * (((Math.pow(1 + m, n) - 1) / m) * (1 + m));
  return { monthly: pmt, n, fv, invested: pmt * n, gains: fv - pmt * n };
}
function tlTarget(target, r, years) {
  const m = (+r || 0) / 1200,
    n = Math.max(1, Math.round((+years || 0) * 12)),
    fv = +target || 0;
  if (fv <= 0) throw new Error("Enter target amount");
  const pmt = m == 0 ? fv / n : (fv * m) / ((Math.pow(1 + m, n) - 1) * (1 + m));
  return {
    target: fv,
    n,
    monthly: pmt,
    invested: pmt * n,
    gains: fv - pmt * n,
  };
}
function tlSaveName(id, def, ext) {
  let n = String((document.getElementById(id) || {}).value || "")
    .trim()
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/^\.+/, "")
    .replace(/\s+/g, " ")
    .slice(0, 80)
    .trim();
  if (!n) return def;
  if (ext && !new RegExp("\\." + ext + "$", "i").test(n)) n += "." + ext;
  return n;
}
function tlDateCalc(aStr, bStr) {
  const a = pd(aStr),
    b = pd(bStr);
  if (isNaN(a) || isNaN(b)) throw new Error("Pick both dates");
  const s = a <= b ? a : b,
    e = a <= b ? b : a;
  let y = e.getFullYear() - s.getFullYear(),
    m = e.getMonth() - s.getMonth(),
    d = e.getDate() - s.getDate();
  if (d < 0) {
    m--;
    d += new Date(e.getFullYear(), e.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y--;
    m += 12;
  }
  return { days: Math.abs(Math.round((e - s) / 86400000)), age: { y, m, d } };
}
function tlPool(up, lo, num, sym) {
  return (
    (up ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "") +
    (lo ? "abcdefghijklmnopqrstuvwxyz" : "") +
    (num ? "0123456789" : "") +
    (sym ? "!@#$%^&*()-_=+[]{}<>?" : "")
  );
}
function tlPassword(len, up, lo, num, sym) {
  const pool = tlPool(up, lo, num, sym);
  if (!pool) throw new Error("Select at least one character type");
  len = Math.min(64, Math.max(4, parseInt(len) || 16));
  const a = new Uint32Array(len);
  crypto.getRandomValues(a);
  return [...a].map((n) => pool[n % pool.length]).join("");
}
function tlPwAnalysis(pw) {
  const classes = {
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  const pool =
    (classes.upper ? 26 : 0) +
    (classes.lower ? 26 : 0) +
    (classes.digit ? 10 : 0) +
    (classes.symbol ? 21 : 0);
  const bits = Math.round(pw.length * (pool ? Math.log2(pool) : 0));
  return {
    classes,
    bits,
    label:
      bits < 40
        ? "Weak"
        : bits < 60
          ? "Fair"
          : bits < 90
            ? "Strong"
            : "Very strong",
  };
}
function tlStrengthen(pw) {
  pw = String(pw || "").slice(0, 128);
  const rnd = (n) => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  };
  const missing = [];
  if (!/[A-Z]/.test(pw)) missing.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if (!/[a-z]/.test(pw)) missing.push("abcdefghijklmnopqrstuvwxyz");
  if (!/\d/.test(pw)) missing.push("0123456789");
  if (!/[^A-Za-z0-9]/.test(pw)) missing.push("!@#$%^&*()-_=+[]{}<>?");
  const out = pw.split("");
  const insertAt = (ch) => out.splice(rnd(out.length + 1), 0, ch);
  missing.forEach((s) => insertAt(s[rnd(s.length)]));
  const full = tlPool(true, true, true, true);
  while (out.length < 16) insertAt(full[rnd(full.length)]);
  return out.join("");
}
const MONEY_KEY = "goalz-money-v1",
  MONEY_COMMON = [
    "USD",
    "EUR",
    "GBP",
    "INR",
    "BDT",
    "JPY",
    "AUD",
    "CAD",
    "CHF",
    "CNY",
    "SGD",
    "AED",
    "NZD",
    "KRW",
    "PKR",
    "LKR",
    "NPR",
  ];
function tlMoneyCache() {
  try {
    return JSON.parse(localStorage.getItem(MONEY_KEY) || "null");
  } catch (e) {
    return null;
  }
}
function tlMoneyOptions(sel) {
  const c = tlMoneyCache(),
    list = c && c.rates ? Object.keys(c.rates).sort() : MONEY_COMMON,
    all = [...new Set([sel, ...list])].filter(Boolean);
  return all
    .map(
      (u) => `<option value="${u}" ${u == sel ? "selected" : ""}>${u}</option>`,
    )
    .join("");
}
async function tlMoneyFetch() {
  const ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: ctl.signal,
    });
    if (!r.ok) throw new Error("rates unavailable");
    const j = await r.json();
    if (!j.rates || !j.rates.USD) throw new Error("rates unavailable");
    const cache = {
      rates: j.rates,
      at: j.time_last_update_utc || "",
      fetchedAt: Date.now(),
    };
    try {
      localStorage.setItem(MONEY_KEY, JSON.stringify(cache));
    } catch (e) {}
    return cache;
  } finally {
    clearTimeout(to);
  }
}
function tlMoneyConvert(v, from, to, rates) {
  if (!rates[from] || !rates[to])
    throw new Error("Rate not available for selected currency");
  return (v * rates[to]) / rates[from];
}
function tlUnitOptions(sel) {
  return Object.entries(TLUNITS)
    .map(
      ([g, us]) =>
        `<optgroup label="${g}">${Object.keys(us)
          .map(
            (u) =>
              `<option value="${u}" ${u == sel ? "selected" : ""}>${u}</option>`,
          )
          .join("")}</optgroup>`,
    )
    .join("");
}
function tlUnit(v, from, to) {
  const cat = (u) =>
    u in TLUNITS.Length
      ? "Length"
      : u in TLUNITS.Weight
        ? "Weight"
        : "Temperature";
  if (cat(from) != cat(to)) throw new Error("Choose units from the same group");
  if (cat(from) == "Temperature") {
    const c = from == "c" ? v : from == "f" ? ((v - 32) * 5) / 9 : v - 273.15;
    return to == "c" ? c : to == "f" ? (c * 9) / 5 + 32 : c + 273.15;
  }
  return (v * TLUNITS[cat(from)][from]) / TLUNITS[cat(to)][to];
}
function tlWordText(r) {
  return (
    "Words: " +
    r.words +
    "\nCharacters: " +
    r.chars +
    " (without spaces: " +
    r.charsNoSpace +
    ")\nSentences: " +
    r.sentences +
    "\nParagraphs: " +
    r.paragraphs +
    "\nReading time: about " +
    r.readMin +
    " min\nSpeaking time: about " +
    r.speakMin +
    " min"
  );
}
async function tlRun(i, t) {
  const op = t && t.dataset ? t.dataset.op : "",
    val = (id) => {
      const e = document.getElementById(id);
      return e ? e.value : "";
    },
    num = (id) => parseFloat(val(id)) || 0,
    nf = (n) => "Rs " + Math.round(n).toLocaleString("en-IN");
  if (i == "imgconv") {
    const f = (TF.imgconv || [])[0];
    if (!f) return toast("Choose an image first");
    const ty = val("imgconv-type") || "image/jpeg";
    const blob = await tlConvertImage(f, ty, 0.92);
    const ext = ty == "image/png" ? "png" : ty == "image/webp" ? "webp" : "jpg";
    put(tlSaveName("imgconv-name", "converted." + ext, ext), blob);
    tlOut(
      "imgconv",
      "Done: " +
        (blob.size / 1024).toFixed(1) +
        " KB (" +
        ty.replace("image/", "") +
        ")",
    );
  } else if (i == "imgpdf") {
    const fs = TF.imgpdf || [];
    if (!fs.length) return toast("Choose at least one image");
    put(
      tlSaveName("imgpdf-name", "images.pdf", "pdf"),
      new Blob([await tlImagesPdf(fs)], { type: "application/pdf" }),
    );
  } else if (i == "scan") {
    const f = (TF.scan || [])[0];
    if (!f) return toast("Choose a photo first");
    const bwEl = document.getElementById("scan-bw");
    const blob = await tlScan(f, bwEl && bwEl.checked);
    put("scanned.png", blob);
    tlOut(
      "scan",
      "Done: " +
        (blob.size / 1024).toFixed(1) +
        " KB scanned image" +
        (bwEl && bwEl.checked ? " (black & white mode)" : ""),
    );
  } else if (i == "resize") {
    const f = (TF.resize || [])[0];
    if (!f) return toast("Choose an image first");
    const ty = val("resize-type") || "image/jpeg";
    const blob = await tlResize(
      f,
      num("resize-max") || 1200,
      (num("resize-q") || 80) / 100,
      ty,
    );
    put(
      "resized." +
        (ty == "image/png" ? "png" : ty == "image/webp" ? "webp" : "jpg"),
      blob,
    );
    tlOut(
      "resize",
      "Before: " +
        (f.size / 1024).toFixed(1) +
        " KB\nAfter: " +
        (blob.size / 1024).toFixed(1) +
        " KB",
    );
  } else if (i == "pdfmerge") {
    const fs = TF.pdfmerge || [];
    if (fs.length < 2) return toast("Choose at least 2 PDFs");
    put(
      tlSaveName("pdfmerge-name", "merged.pdf", "pdf"),
      new Blob([await tlMergePdf(fs)], { type: "application/pdf" }),
    );
  } else if (i == "pdfsplit") {
    const f = (TF.pdfsplit || [])[0];
    if (!f) return toast("Choose a PDF first");
    put(
      tlSaveName("pdfsplit-name", "split.pdf", "pdf"),
      new Blob([await tlSplitPdf(f, val("pdfsplit-range") || "1")], {
        type: "application/pdf",
      }),
    );
  } else if (i == "textpdf") {
    put(
      tlSaveName("textpdf-name", "notes.pdf", "pdf"),
      new Blob(
        [tlTextPdf(val("textpdf-text"), val("textpdf-title") || "Notes")],
        { type: "application/pdf" },
      ),
    );
  } else if (i == "wordcount") {
    const r = tlWordCount(val("wordcount-text"));
    tlOut("wordcount", tlWordText(r));
  } else if (i == "textfix") {
    try {
      const o = document.getElementById("textfix-out");
      if (o)
        o.value = tlTextOp(
          val("textfix-in"),
          op || "upper",
          val("textfix-find"),
          val("textfix-rep"),
        );
    } catch (e) {
      return toast(e.message || "Text error");
    }
  } else if (i == "marks") {
    const rows = [];
    for (let n = 1; n <= 6; n++)
      rows.push({
        name: val("mk-n" + n) || "Paper " + n,
        got: num("mk-g" + n),
        max: num("mk-x" + n) || 100,
      });
    const r = tlMarks(rows);
    tlOut(
      "marks",
      rows
        .map(
          (x) =>
            x.name +
            ": " +
            x.got +
            "/" +
            x.max +
            " (" +
            (x.max ? ((x.got / x.max) * 100).toFixed(1) : 0) +
            "%)",
        )
        .join("\n") +
        "\n\nAggregate: " +
        r.got +
        "/" +
        r.max +
        " = " +
        r.pct.toFixed(2) +
        "%\nResult (40% per paper + 50% aggregate rule): " +
        (r.pass ? "PASS (indicative)" : "NOT PASSING YET") +
        (r.exempt.length ? "\nExemption (60%+): " + r.exempt.join(", ") : "") +
        (r.below.length ? "\nBelow 40% in: " + r.below.join(", ") : ""),
    );
  } else if (i == "study") {
    const r = tlStudy(
      val("study-date"),
      num("study-total"),
      num("study-done"),
      num("study-avail"),
    );
    tlOut(
      "study",
      "Days to exam: " +
        r.days +
        "\nStudy left: " +
        r.remain.toFixed(1) +
        " hours\nYou need: " +
        r.perDay.toFixed(1) +
        " hours/day" +
        (r.feasible === null
          ? ""
          : r.feasible
            ? "\nYour available " + num("study-avail") + " hrs/day is enough"
            : "\nWARNING: your available " +
              num("study-avail") +
              " hrs/day is NOT enough - increase hours or cut scope"),
    );
  } else if (i == "emi") {
    const mode = val("emi-mode") || "loan";
    if (mode == "sip") {
      const r = tlSip(num("emi-p"), num("emi-r"), num("emi-y"));
      tlOut(
        "emi",
        "Monthly investment: " +
          nf(r.monthly) +
          "\nFor " +
          r.n +
          " months (" +
          num("emi-y") +
          " years)\nFuture value: " +
          nf(r.fv) +
          "\nTotal invested: " +
          nf(r.invested) +
          "\nEstimated gains: " +
          nf(r.gains),
      );
    } else if (mode == "target") {
      const r = tlTarget(num("emi-p"), num("emi-r"), num("emi-y"));
      tlOut(
        "emi",
        "Target amount: " +
          nf(r.target) +
          "\nIn " +
          r.n +
          " months (" +
          num("emi-y") +
          " years)\nRequired monthly deposit: " +
          nf(r.monthly) +
          "\nTotal deposits: " +
          nf(r.invested) +
          "\nEstimated gains: " +
          nf(r.gains),
      );
    } else {
      const r = tlEmi(num("emi-p"), num("emi-r"), num("emi-y"));
      tlOut(
        "emi",
        "Monthly EMI: " +
          nf(r.emi) +
          "\nFor " +
          r.n +
          " months\nTotal interest: " +
          nf(r.interest) +
          "\nTotal payable: " +
          nf(r.total),
      );
    }
  } else if (i == "datecalc") {
    const r = tlDateCalc(val("date-a"), val("date-b"));
    tlOut(
      "datecalc",
      "Gap: " +
        r.days +
        " day(s)\nAge: " +
        r.age.y +
        " year(s), " +
        r.age.m +
        " month(s), " +
        r.age.d +
        " day(s)",
    );
  } else if (i == "qr") {
    const qt = val("qr-text");
    if (!qt.trim()) return toast("Type a link or text first");
    const blob = await tlQrBlob(qt);
    const prev = document.getElementById("qr-prev");
    if (prev) {
      prev.src = URL.createObjectURL(blob);
      prev.style.display = "block";
    }
    put("qrcode.png", blob);
  } else if (i == "money") {
    let rates = null,
      note = "";
    try {
      const fresh = await tlMoneyFetch();
      rates = fresh.rates;
      note =
        "Latest rates (fetched " +
        new Date(fresh.fetchedAt).toLocaleString() +
        (fresh.at ? " · rates dated " + fresh.at : "") +
        ")";
    } catch (e) {
      const c = tlMoneyCache();
      if (c && c.rates) {
        rates = c.rates;
        note =
          "Offline — using saved rates from " +
          (c.at || new Date(c.fetchedAt).toLocaleString());
      }
    }
    if (!rates)
      return toast(
        "No internet and no saved exchange rates yet — connect once to fetch them",
      );
    const amt = num("money-val"),
      from = val("money-from") || "USD",
      to = val("money-to") || "INR";
    try {
      const r = tlMoneyConvert(amt, from, to, rates);
      tlOut(
        "money",
        amt +
          " " +
          from +
          " = " +
          parseFloat(r.toPrecision(8)) +
          " " +
          to +
          "\n1 " +
          from +
          " = " +
          parseFloat((rates[to] / rates[from]).toPrecision(6)) +
          " " +
          to +
          "\n" +
          note,
      );
      if (op == "refresh") toast("Exchange rates updated");
    } catch (e) {
      return toast(e.message || "Money conversion failed");
    }
  } else if (i == "password") {
    if (op == "strongen") {
      const mine = val("pw-user");
      if (!mine.trim()) return toast("Type your password first");
      const before = tlPwAnalysis(mine),
        strong = tlStrengthen(mine),
        after = tlPwAnalysis(strong),
        miss = [];
      if (!before.classes.upper) miss.push("uppercase letters");
      if (!before.classes.lower) miss.push("lowercase letters");
      if (!before.classes.digit) miss.push("numbers");
      if (!before.classes.symbol) miss.push("symbols");
      document.getElementById("pw-out").value = strong;
      tlOut(
        "password",
        "Your password: " +
          before.label +
          " (" +
          before.bits +
          " bits, " +
          mine.length +
          " chars)" +
          (miss.length
            ? "\nMissing: " + miss.join(", ")
            : "\nAll character types present") +
          (mine.length < 16
            ? "\nToo short — made at least 16 characters"
            : "") +
          "\nStronger version (" +
          after.label +
          ", " +
          after.bits +
          " bits) is in the box above — tap Copy and use that instead.",
      );
      return;
    }
    if (op == "copy") {
      try {
        await navigator.clipboard.writeText(val("pw-out"));
        toast("Password copied");
      } catch (e) {
        toast("Copy failed - long-press to copy manually");
      }
      return;
    }
    const up = document.getElementById("pw-up").checked,
      lo = document.getElementById("pw-low").checked,
      nu = document.getElementById("pw-num").checked,
      sy = document.getElementById("pw-sym").checked,
      len = Math.min(64, Math.max(4, parseInt(val("pw-len")) || 16));
    const pw = tlPassword(len, up, lo, nu, sy);
    document.getElementById("pw-out").value = pw;
    tlOut(
      "password",
      "Length: " +
        len +
        " characters - strength roughly " +
        Math.round(len * Math.log2(tlPool(up, lo, nu, sy).length)) +
        " bits. Never reuse this password.",
    );
  } else if (i == "unit") {
    const v = num("unit-val"),
      r = tlUnit(v, val("unit-from"), val("unit-to"));
    tlOut(
      "unit",
      v +
        " " +
        val("unit-from") +
        " = " +
        parseFloat(r.toPrecision(8)) +
        " " +
        val("unit-to"),
    );
  }
}
function toolsV() {
  const view = TL.view || "menu";
  const fname = {};
  TLF.forEach((f) => (fname[f[0]] = f[1]));
  const sec = (k, inner) =>
    `<div class="card" style="${view == k ? "" : "display:none"}">${inner}</div>`;
  const fileBtn = (k, label, accept, multi) =>
    `<label class="btn b sm">${label}<input type="file" hidden data-tlf="${k}" accept="${accept}" ${multi ? "multiple" : ""}></label><div class="tlinfo" id="${k}-info">No file chosen</div>`;
  return `<h2>Tools</h2><div class="top"><span class="grow" style="color:var(--mu)">Everyday helpers for study, notes and files - everything runs in your browser, your files never leave your device.</span></div>
${view == "menu" ? `<div class="ckhub">${TLF.map((f) => `<button type="button" class="ckbig" data-a="tlView" data-i="${f[0]}"><span class="ckbigic">${I(f[3])}</span><span class="ckbigt">${f[1]}</span><span class="ckbigd">${f[2]}</span><span class="ckbigs">${f[4]}</span></button>`).join("")}</div>` : `<div class="top"><button class="btn b sm" data-a="tlView" data-i="menu">${I("l")} All tools</button><b class="grow" style="font-size:18px">${fname[view] || ""}</b></div>`}
${sec("imgconv", '<b style="font-size:17px">Image Converter</b><div style="margin-top:10px">' + fileBtn("imgconv", "Choose image", "image/*") + '<img id="imgconv-prev" class="tlprev" alt=""><div class="rw"><label>Convert to<select class="in" id="imgconv-type"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label></div><label>Save file name<input class="in" id="imgconv-name" value="converted" placeholder="converted.jpg"></label><button class="btn g" data-a="tlGo" data-i="imgconv">Convert &amp; download</button><div class="tlout" id="imgconv-out" style="display:none"></div></div>')}
${sec("imgpdf", '<b style="font-size:17px">Images to PDF</b><div style="margin-top:10px">' + fileBtn("imgpdf", "Choose images (multiple)", "image/*", 1) + '<div id="imgpdf-thumbs"></div><label>Save file name<input class="in" id="imgpdf-name" value="images.pdf"></label><button class="btn g" data-a="tlGo" data-i="imgpdf">Make PDF</button></div>')}
${sec("scan", '<b style="font-size:17px">Photo to Scan</b><div style="color:var(--mu);font-size:13px;margin-top:6px">Auto contrast makes a phone photo look like a scanner page.</div><div style="margin-top:10px">' + fileBtn("scan", "Choose photo", "image/*") + '<img id="scan-prev" class="tlprev" alt=""><label style="display:flex;gap:8px;align-items:center;margin:8px 0;--c:var(--r)"><input type="checkbox" id="scan-bw" style="width:20px;height:20px"> Pure black &amp; white (best for printed pages)</label><button class="btn g" data-a="tlGo" data-i="scan">Create scanned image</button><div class="tlout" id="scan-out" style="display:none"></div></div>')}
${sec("resize", '<b style="font-size:17px">Compress / Resize Image</b><div style="margin-top:10px">' + fileBtn("resize", "Choose image", "image/*") + '<img id="resize-prev" class="tlprev" alt=""><div class="rw"><label>Max size (px)<select class="in" id="resize-max"><option value="800">800 - small</option><option value="1200" selected>1200</option><option value="1600">1600</option><option value="2048">2048 - large</option></select></label><label>Quality<select class="in" id="resize-q"><option value="90">90% best</option><option value="80" selected>80% balanced</option><option value="60">60% smallest</option></select></label><label>Format<select class="in" id="resize-type"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label></div><button class="btn g" data-a="tlGo" data-i="resize">Resize &amp; download</button><div class="tlout" id="resize-out" style="display:none"></div></div>')}
${sec("pdfmerge", '<b style="font-size:17px">Merge PDFs</b><div style="margin-top:10px">' + fileBtn("pdfmerge", "Choose PDFs (2 or more)", ".pdf", 1) + '<label>Save file name<input class="in" id="pdfmerge-name" value="merged.pdf"></label><button class="btn g" data-a="tlGo" data-i="pdfmerge">Merge &amp; download</button></div>')}
${sec("pdfsplit", '<b style="font-size:17px">Split PDF</b><div style="color:var(--mu);font-size:13px;margin-top:6px">Keep only some pages, e.g. <b>1-3, 5</b>.</div><div style="margin-top:10px">' + fileBtn("pdfsplit", "Choose PDF", ".pdf") + '<label>Pages to keep<input class="in" id="pdfsplit-range" value="1" placeholder="1-3, 5"></label><label>Save file name<input class="in" id="pdfsplit-name" value="split.pdf"></label><button class="btn g" data-a="tlGo" data-i="pdfsplit">Split &amp; download</button></div>')}
${sec("textpdf", '<b style="font-size:17px">Text to PDF</b><div class="rw" style="margin-top:10px"><label>Title<input class="in" id="textpdf-title" value="My Notes"></label></div><label>Save file name<input class="in" id="textpdf-name" value="notes.pdf"></label><label>Your text<textarea class="in" id="textpdf-text" style="min-height:150px" placeholder="Paste or type your notes here..."></textarea></label><button class="btn g" data-a="tlGo" data-i="textpdf">Make PDF</button>')}
${sec("wordcount", '<b style="font-size:17px">Word Counter</b><label style="margin-top:10px">Text<textarea class="in" id="wordcount-text" style="min-height:140px" placeholder="Paste your answer, essay or article..."></textarea></label><button class="btn g" data-a="tlGo" data-i="wordcount">Count</button><div class="tlout" id="wordcount-out" style="display:none"></div>')}
${sec(
  "textfix",
  '<b style="font-size:17px">Text Transformer</b><label style="margin-top:10px">Input text<textarea class="in" id="textfix-in" style="min-height:110px" placeholder="Type or paste text..."></textarea></label><div class="seg" style="flex-wrap:wrap;margin-bottom:10px">' +
    [
      ["upper", "UPPERCASE"],
      ["lower", "lowercase"],
      ["title", "Title Case"],
      ["sentence", "Sentence case"],
      ["trim", "Clean spaces"],
      ["dedupe", "Remove duplicate lines"],
      ["sort", "Sort lines A-Z"],
      ["b64enc", "Base64 Encode"],
      ["b64dec", "Base64 Decode"],
    ]
      .map(
        (o) =>
          `<button class="btn sm b" data-a="tlGo" data-i="textfix" data-op="${o[0]}">${o[1]}</button>`,
      )
      .join("") +
    '</div><div class="rw"><label>Find<input class="in" id="textfix-find" placeholder="word to find"></label><label>Replace with<input class="in" id="textfix-rep" placeholder="new word"></label></div><button class="btn sm b" data-a="tlGo" data-i="textfix" data-op="replace" style="margin-bottom:10px">Find &amp; Replace</button><label>Output<textarea class="in" id="textfix-out" style="min-height:110px" placeholder="Result will appear here..."></textarea></label>',
)}
${sec("marks", '<b style="font-size:17px">CA Marks Calculator</b><div style="color:var(--mu);font-size:13px;margin:6px 0">Enter marks for up to 6 papers. Pass rule used: minimum 40% in each paper + 50% aggregate (indicative - always check the ICAI announcement). 60%+ in a paper is flagged as exemption level.</div>' + [1, 2, 3, 4, 5, 6].map((n) => `<div class="rw"><label>Subject<input class="in" id="mk-n${n}" value="Paper ${n}"></label><label>Got<input type="number" class="in" id="mk-g${n}" min="0" value="0"></label><label>Max<input type="number" class="in" id="mk-x${n}" min="1" value="100"></label></div>`).join("") + '<button class="btn g" data-a="tlGo" data-i="marks">Calculate</button><div class="tlout" id="marks-out" style="display:none"></div>')}
${sec("study", '<b style="font-size:17px">Study Hours Planner</b><div class="rw" style="margin-top:10px"><label>Exam date<input type="date" class="in" id="study-date"></label><label>Total planned hours<input type="number" class="in" id="study-total" value="600" min="0"></label></div><div class="rw"><label>Syllabus completed (%)<input type="number" class="in" id="study-done" value="0" min="0" max="100"></label><label>Hours you can give daily<input type="number" class="in" id="study-avail" value="8" min="0" step="0.5"></label></div><button class="btn g" data-a="tlGo" data-i="study">Plan my hours</button><div class="tlout" id="study-out" style="display:none"></div>')}
${sec("emi", '<b style="font-size:17px">EMI Calculator</b><div style="color:var(--mu);font-size:13px;margin-top:6px">Pick a mode below. SIP / target assume monthly deposits at the start of each month with monthly compounding.</div><label style="margin-top:8px">Mode<select class="in" id="emi-mode" data-c="emimode"><option value="loan">Loan EMI — monthly payment for a loan</option><option value="sip">Monthly investment (SIP) — what your monthly deposit grows to</option><option value="target">Target amount — monthly deposit needed to reach a goal</option></select></label><div class="rw" style="margin-top:10px"><label>Amount (Rs)<input type="number" class="in" id="emi-p" value="500000" min="0"></label><label>Interest rate (% per year)<input type="number" class="in" id="emi-r" value="9.5" min="0" step="0.1"></label><label>Tenure (years)<input type="number" class="in" id="emi-y" value="5" min="0"></label></div><button class="btn g" data-a="tlGo" data-i="emi">Calculate EMI</button><div class="tlout" id="emi-out" style="display:none"></div>')}
${sec("datecalc", '<b style="font-size:17px">Date Calculator</b><div class="rw" style="margin-top:10px"><label>From date<input type="date" class="in" id="date-a"></label><label>To date<input type="date" class="in" id="date-b"></label></div><button class="btn g" data-a="tlGo" data-i="datecalc">Calculate</button><div class="tlout" id="datecalc-out" style="display:none"></div>')}
${sec("qr", '<b style="font-size:17px">QR Code Generator</b><label style="margin-top:10px">Text or link<input class="in" id="qr-text" placeholder="https://your-link.com or any text"></label><img id="qr-prev" class="tlprev" alt=""><button class="btn g" data-a="tlGo" data-i="qr">Generate &amp; download QR</button>')}
${sec("password", '<b style="font-size:17px">Password Generator</b><div class="rw" style="margin-top:10px"><label>Length<input type="number" class="in" id="pw-len" value="16" min="4" max="64"></label></div><div style="display:flex;gap:16px;flex-wrap:wrap;margin:10px 0"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pw-up" checked> A-Z</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pw-low" checked> a-z</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pw-num" checked> 0-9</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pw-sym" checked> Symbols</label></div><button class="btn g" data-a="tlGo" data-i="password" data-op="gen">Generate</button> <button class="btn b" data-a="tlGo" data-i="password" data-op="copy">Copy</button><input class="in" id="pw-out" readonly placeholder="Your strong password will appear here" style="margin-top:12px;font-family:monospace"><label style="margin-top:16px">Make your own password stronger</label><input class="in" id="pw-user" placeholder="Type your current password" style="font-family:monospace"><button class="btn g sm" data-a="tlGo" data-i="password" data-op="strongen">Make stronger</button><div style="color:var(--mu);font-size:12px;margin-top:6px">Your exact characters stay in the stronger version — missing character types and random characters are added around them, to at least 16 characters. The result appears in the box above; tap Copy to save it.</div><div class="tlout" id="password-out" style="display:none"></div>')}
${sec("unit", '<b style="font-size:17px">Unit Converter</b><div class="rw" style="margin-top:10px"><label>Value<input type="number" class="in" id="unit-val" value="1"></label><label>From<select class="in" id="unit-from">' + tlUnitOptions("kg") + '</select></label><label>To<select class="in" id="unit-to">' + tlUnitOptions("g") + '</select></label></div><button class="btn g" data-a="tlGo" data-i="unit">Convert</button><div class="tlout" id="unit-out" style="display:none"></div><div style="color:var(--mu);font-size:12px;margin-top:8px">Length: mm, cm, m, km, inch, ft, mile · Weight: mg, g, kg, tonne, lb, oz · Temperature: C, F, K (shown as c, f, k)</div><div style="margin-top:16px;border-top:1px solid var(--ln);padding-top:12px"><b style="font-size:15px">💱 Money converter</b><div class="rw" style="margin-top:8px"><label>Amount<input type="number" class="in" id="money-val" value="1" min="0" step="any"></label><label>From<select class="in" id="money-from">' + tlMoneyOptions("USD") + '</select></label><label>To<select class="in" id="money-to">' + tlMoneyOptions("INR") + '</select></label></div><button class="btn g" data-a="tlGo" data-i="money">Convert</button> <button class="btn b sm" data-a="tlGo" data-i="money" data-op="refresh">↻ Refresh rates</button><div class="tlout" id="money-out" style="display:none"></div><div style="color:var(--mu);font-size:12px;margin-top:8px">Rates fetched from the internet (ExchangeRate-API). If you are offline, your last fetched rates are used.</div></div>')}
`;
}
