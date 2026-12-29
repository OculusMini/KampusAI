/* =========================================================
   lesson-diagrams.js — Konu anlatımlarının konuya özel çizimleri

   Her kazanımın içeriğinde "gorseller" listesi bulunur:
     gorseller: [{ h: "Bölüm başlığı", s: "tip | Başlık | veri" }]
   Veri kısa bir yazımdır (parçalar " ; " ile ayrılır); çizim bu dosyada, cihazda üretilir.
   Dış görsel, internet ya da eval kullanılmaz; açık/koyu temaya ve ders rengine uyar.

   Tipler: akis, dongu, agac, karsi, zaman, cubuk, grafik, dogru, katman, piramit, venn,
           kuvvet, cizim, devre, mol, cumle, tense, kare, harita, hazir
   Yazım kuralları: curriculum/genisletme/OKUBENI.md
   ========================================================= */
(function () {
  const esc = (s) => App.utils.esc(String(s == null ? "" : s));
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr);
  let seq = 0;

  /* ---------- ortak yardımcılar ---------- */
  const parts = (s) => String(s || "").split(/\s;\s|\s;$/).map((x) => x.trim()).filter(Boolean);
  const chain = (s) => String(s || "").split(/\s>\s/).map((x) => x.trim()).filter(Boolean);
  const list = (s) => String(s || "").split(/,\s+/).map((x) => x.trim()).filter(Boolean);
  /** "ad: açıklama" → [ad, açıklama] */
  const pair = (s) => { const i = s.indexOf(": "); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + 2).trim()]; };
  /** HTML içindeki metin: $…$ varsa KaTeX, yoksa düz metin */
  const rich = (s) => (/\$/.test(s) && App.markdown ? App.markdown.render(s).trim().replace(/^<p>|<\/p>$/g, "") : esc(s));
  const num = (s) => { const n = Number(String(s).trim().replace("−", "-").replace(",", ".")); if (!Number.isFinite(n)) throw new Error("sayı değil: " + s); return n; };
  const fmt = (n) => String(Math.round(n * 1000) / 1000).replace("-", "−").replace(".", App.i18n && App.i18n.lang === "en" ? "." : ",");
  const f1 = (n) => Math.round(n * 10) / 10;
  /** "(1,2)" ya da "1,2" → [1, 2] (ondalık ayırıcı nokta) */
  const pt = (s) => { const m = /^\(?\s*([−-]?[\d.]+)\s*,\s*([−-]?[\d.]+)\s*\)?$/.exec(String(s).trim()); if (!m) throw new Error("nokta değil: " + s); return [num(m[1]), num(m[2])]; };
  const text = (x, y, s, cls, anchor) => '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + (cls || "ld-t") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + esc(s) + "</text>";
  const seg = (x1, y1, x2, y2, cls, mk) => '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" class="' + (cls || "ld-l") + '"' + (mk ? ' marker-end="url(#' + mk + ')"' : "") + "/>";
  function wrap(s, max) {
    const out = [""];
    String(s).split(/\s+/).forEach((w) => { const c = out[out.length - 1]; if (!c || (c + " " + w).length <= max) out[out.length - 1] = c ? c + " " + w : w; else out.push(w); });
    return out;
  }
  const lines = (cx, cy, s, max, cls) => { const w = wrap(s, max); return w.map((l, i) => text(cx, cy + (i - (w.length - 1) / 2) * 15 + 4.5, l, cls, "middle")).join(""); };
  function svg(w, h, label, draw, cls) {
    const m = "ldm" + (++seq);
    return '<svg class="ld-svg' + (cls ? " " + cls : "") + '" viewBox="0 0 ' + f1(w) + " " + f1(h) + '" role="img" aria-label="' + esc(label) + '"><defs><marker id="' + m +
      '" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ld-head"/></marker></defs>' + draw(m) + "</svg>";
  }

  /* ---------- küçük ifade çözücü (grafikler) ---------- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor, cbrt: Math.cbrt };
  function compile(src) {
    const tk = String(src).replace(/−/g, "-").match(/[a-z]+|\d+(?:\.\d+)?|[-+*/^()]/gi) || [];
    let i = 0;
    const peek = () => tk[i], eat = (c) => { if (tk[i] !== c) throw new Error("beklenen " + c + ": " + src); i++; };
    function atom() {
      const t = tk[i++];
      if (t === "(") { const v = sum(); eat(")"); return v; }
      if (t === "x" || t === "t") return (x) => x;
      if (t === "pi") return () => Math.PI;
      if (t === "e") return () => Math.E;
      if (Object.hasOwn(FN, t || "")) { eat("("); const v = sum(); eat(")"); return (x) => FN[t](v(x)); }
      if (/^\d/.test(t || "")) { const n = Number(t); return () => n; }
      throw new Error("ifade okunamadı: " + src);
    }
    function pow() { const a = atom(); if (peek() === "^") { i++; const b = unary(); return (x) => Math.pow(a(x), b(x)); } return a; }
    function unary() { if (peek() === "-") { i++; const v = unary(); return (x) => -v(x); } return pow(); }
    function prod() {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t === "*" || t === "/") { i++; const l = a, r = unary(); a = t === "*" ? (x) => l(x) * r(x) : (x) => l(x) / r(x); }
        else if (t && /^[a-z(]/i.test(t)) { const l = a, r = pow(); a = (x) => l(x) * r(x); }   // 2x, 3(x+1)
        else return a;
      }
    }
    function sum() { let a = prod(); while (peek() === "+" || peek() === "-") { const t = tk[i++], l = a, r = prod(); a = t === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x); } return a; }
    const f = sum();
    if (i !== tk.length) throw new Error("fazla simge: " + src);
    return f;
  }

  /* ---------- çizimler ---------- */
  const D = {
    /* a > b > c   (her adım "ad: açıklama" olabilir) */
    akis: (d) => '<ol class="ld-flow">' + chain(d).map((s) => { const [a, b] = pair(s); return "<li><b>" + rich(a) + "</b>" + (b ? "<span>" + rich(b) + "</span>" : "") + "</li>"; }).join("") + "</ol>",

    /* a > b > c > (başa döner) */
    dongu: (d, title) => {
      const it = chain(d), n = it.length, W = 440, H = n > 5 ? 390 : 330, cx = W / 2, cy = H / 2, rx = 146, ry = H / 2 - 42;
      return svg(W, H, title + ": " + it.join(" → "), (m) => {
        let o = "";
        const at = (k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; };
        for (let k = 0; k < n; k++) {
          const p = []; const inside = (x, y) => [k, k + 1].some((q) => { const [bx, by] = at(q); return Math.abs(x - bx) < 74 && Math.abs(y - by) < 30; });
          for (let j = 1; j < 60; j++) { const [x, y] = at(k + j / 60); if (!inside(x, y)) p.push(f1(x) + " " + f1(y)); }
          if (p.length < 2) continue;
          o += '<path d="M' + p.join("L") + '" class="ld-link" marker-end="url(#' + m + ')"/>';
        }
        it.forEach((s, k) => { const [x, y] = at(k); o += '<rect x="' + f1(x - 68) + '" y="' + f1(y - 25) + '" width="136" height="50" rx="12" class="ld-box"/>' + lines(x, y, s, 18, "ld-t"); });
        return o;
      });
    },

    /* Kök ; Dal: yaprak, yaprak ; Dal2: … */
    agac: (d) => {
      const [root, ...rest] = parts(d);
      return '<div class="ld-tree"><div class="ld-tree__root">' + rich(root) + '</div><ul>' + rest.map((s) => { const [a, b] = pair(s); return "<li><b>" + rich(a) + "</b>" + (b ? "<ul>" + list(b).map((x) => "<li>" + rich(x) + "</li>").join("") + "</ul>" : "") + "</li>"; }).join("") + "</ul></div>";
    },

    /* Sol / Sağ [/ …] ; özellik: x / y */
    karsi: (d) => {
      const [head, ...rows] = parts(d), cols = head.split(" / ");
      return '<div class="ld-scroll"><table class="ld-vs"><thead><tr><td></td>' + cols.map((c, i) => '<th scope="col" class="ld-c' + (i + 1) + '">' + rich(c) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map((r) => { const [a, b] = pair(r), v = b.split(" / "); if (v.length !== cols.length) throw new Error("sütun sayısı: " + r); return '<tr><th scope="row">' + rich(a) + "</th>" + v.map((x) => "<td>" + rich(x) + "</td>").join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    },

    /* 1299: olay ; 1326: olay */
    zaman: (d) => '<ol class="ld-time">' + parts(d).map((s) => { const [a, b] = pair(s); return "<li><b>" + rich(a) + "</b><span>" + rich(b) + "</span></li>"; }).join("") + "</ol>",

    /* etiket=değer ; …  (başlıkta birim) */
    cubuk: (d) => {
      const it = parts(d).map((s) => { const i = s.lastIndexOf("="); return [s.slice(0, i).trim(), num(s.slice(i + 1))]; });
      const max = Math.max(...it.map((x) => Math.abs(x[1]))) || 1;
      return '<ul class="ld-bars">' + it.map(([a, v]) => "<li><span>" + rich(a) + '</span><i><u style="width:' + f1((Math.abs(v) / max) * 100) + '%"></u></i><b>' + fmt(v) + "</b></li>").join("") + "</ul>";
    },

    /* y=x^2-4 ; x: -3..3 ; y: -5..6 ; nokta (2,0) A ; kesik y=2 ; dikey 1 ; veri (0,0) (1,2) ; sacilim (1,2) (2,3) ; eksen zaman (s) , hız (m/s) ; alan 0..2 */
    grafik: (d, title) => {
      const o = { x: [-5, 5], y: null, f: [], pts: [], data: [], sc: [], v: [], ax: ["x", "y"], area: null };
      parts(d).forEach((s) => {
        let m;
        if ((m = /^x:\s*(.+)\.\.(.+)$/.exec(s))) o.x = [num(m[1]), num(m[2])];
        else if ((m = /^y:\s*(.+)\.\.(.+)$/.exec(s))) o.y = [num(m[1]), num(m[2])];
        else if ((m = /^(nokta|delik)\s+(\([^)]*\))\s*(.*)$/.exec(s))) o.pts.push([pt(m[2]), m[3], m[1] === "delik"]);
        else if ((m = /^dikey\s+(\S+)$/.exec(s))) o.v.push(num(m[1]));
        else if ((m = /^alan\s+(.+)\.\.(.+)$/.exec(s))) o.area = [num(m[1]), num(m[2])];
        else if ((m = /^veri\s+(.+)$/.exec(s))) o.data.push(m[1].match(/\([^)]*\)/g).map(pt));
        else if ((m = /^sacilim\s+(.+)$/.exec(s))) o.sc.push(...m[1].match(/\([^)]*\)/g).map(pt));
        else if ((m = /^eksen\s+(.+?)\s+,\s+(.+)$/.exec(s))) o.ax = [m[1], m[2]];
        else if ((m = /^(kesik\s+)?y\s*=\s*([^@]+?)(?:\s*@\s*(.+)\.\.(.+))?$/.exec(s))) o.f.push({ dash: !!m[1], src: m[2], fn: compile(m[2]), r: m[3] ? [num(m[3]), num(m[4])] : null });
        else if (s === "gizle") o.hide = true;   // fonksiyon yazılarını alta ekleme
        else throw new Error("grafik satırı: " + s);
      });
      const [x0, x1] = o.x;
      if (!o.y) {
        const ys = [0]; o.f.forEach((f) => { for (let i = 0; i <= 80; i++) { const v = f.fn(x0 + ((x1 - x0) * i) / 80); if (Number.isFinite(v) && Math.abs(v) < 1e4) ys.push(v); } });
        [...o.data.flat(), ...o.sc, ...o.pts.map((p) => p[0])].forEach((p) => ys.push(p[1]));
        const a = Math.min(...ys), b = Math.max(...ys), g = (b - a) * 0.08 || 1; o.y = [a < 0 ? a - g : 0, b + g];
      }
      const [y0, y1] = o.y, W = 440, H = 300, L = 44, R = 18, U = 26, B = 40;
      const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => H - B - ((y - y0) / (y1 - y0)) * (H - U - B);
      const step = (r) => { const raw = r / 6, p = Math.pow(10, Math.floor(Math.log10(raw))), k = raw / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; };
      const cid = "ldc" + (++seq);
      return svg(W, H, title, (m) => {
        let g = '<defs><clipPath id="' + cid + '"><rect x="' + L + '" y="' + U + '" width="' + (W - L - R) + '" height="' + (H - U - B) + '"/></clipPath></defs>';
        const sx = step(x1 - x0), sy = step(y1 - y0), ax = Y(Math.min(Math.max(0, y0), y1)), ay = X(Math.min(Math.max(0, x0), x1));
        for (let v = Math.ceil(x0 / sx - 1e-9) * sx; v <= x1 + 1e-9; v += sx) { g += seg(X(v), U, X(v), H - B, "ld-grid"); if (Math.abs(v) > 1e-9 || y0 >= 0) g += text(X(v), Math.min(ax + 16, H - B + 16), fmt(v), "ld-n", "middle"); }
        for (let v = Math.ceil(y0 / sy - 1e-9) * sy; v <= y1 + 1e-9; v += sy) { g += seg(L, Y(v), W - R, Y(v), "ld-grid"); if (Math.abs(v) > 1e-9 || x0 >= 0) g += text(Math.max(ay - 6, L - 6), Y(v) + 4, fmt(v), "ld-n", "end"); }
        g += seg(L, ax, W - R + 6, ax, "ld-axis", m) + seg(ay, H - B, ay, U - 8, "ld-axis", m) + text(W - R, H - 6, o.ax[0], "ld-s", "end") + text(Math.min(ay + 8, W - 60), 14, o.ax[1], "ld-s");
        if (o.area && o.f[0]) { const q = []; for (let i = 0; i <= 60; i++) { const x = o.area[0] + ((o.area[1] - o.area[0]) * i) / 60; q.push(f1(X(x)) + " " + f1(Y(o.f[0].fn(x)))); } g += '<path clip-path="url(#' + cid + ')" class="ld-area" d="M' + f1(X(o.area[0])) + " " + f1(Y(0)) + "L" + q.join("L") + "L" + f1(X(o.area[1])) + " " + f1(Y(0)) + 'Z"/>'; }
        o.v.forEach((v) => { g += seg(X(v), U, X(v), H - B, "ld-dash"); });
        let solid = 0;
        o.f.forEach((f) => {
          let p = "", up = true; const [a, b] = f.r || o.x, N = 240, h = y1 - y0;
          let last = null;
          for (let i = 0; i <= N; i++) {
            const x = a + ((b - a) * i) / N, y = f.fn(x);
            if (!Number.isFinite(y) || y > y1 + h || y < y0 - h || (last != null && Math.abs(y - last) > h * 0.9)) { up = true; last = Number.isFinite(y) ? y : null; if (!Number.isFinite(y) || y > y1 + h || y < y0 - h) continue; }
            p += (up ? "M" : "L") + f1(X(x)) + " " + f1(Y(y)); up = false; last = y;
          }
          g += '<path clip-path="url(#' + cid + ')" class="' + (f.dash ? "ld-dash" : "ld-curve ld-k" + (++solid)) + '" d="' + p + '"/>';
        });
        o.data.forEach((q) => { g += '<polyline class="ld-curve ld-k' + (++solid) + '" points="' + q.map((p) => f1(X(p[0])) + "," + f1(Y(p[1]))).join(" ") + '"/>'; });
        o.sc.forEach((p) => { g += '<circle class="ld-dot" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="5"/>'; });
        o.pts.forEach(([p, s, hole]) => { const right = X(p[0]) > W - 110; g += '<circle class="' + (hole ? "ld-open" : "ld-dot") + '" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="5"/>' + text(X(p[0]) + (right ? -9 : 9), Y(p[1]) - 8, s, "ld-t", right ? "end" : ""); });
        return g;
      }) + (o.f.length > 1 && !o.hide ? '<p class="ld-legend">' + (() => { let k = 0; return o.f.map((f) => '<span class="' + (f.dash ? "ld-lg0" : "ld-lg" + (++k)) + '">y = ' + esc(f.src.trim().replace(/abs\(([^()]*)\)/g, "|$1|").replace(/sqrt\(([^()]*)\)/g, "√($1)").replace(/\*/g, "·").replace(/-/g, "−")).replace(/\^\(([^)]*)\)|\^(−?[\w.]+)/g, (_, a, b) => "<sup>" + (a || b) + "</sup>") + "</span>").join(""); })() + "</p>" : "");
    },

    /* -4..6 ; [-2, 3) A ; (1, 5] B ; nokta 2 */
    dogru: (d, title) => {
      const [range, ...rest] = parts(d), m = /^(.+)\.\.(.+)$/.exec(range), a = num(m[1]), b = num(m[2]), W = 440, X = (v) => 36 + ((v - a) / (b - a)) * (W - 72);
      const rows = rest.map((s) => {
        let q;
        if ((q = /^([[(])\s*([^,]+),\s*([^\])]+)([\])])\s*(.*)$/.exec(s))) return { l: q[2].trim() === "-∞" || q[2].trim() === "−∞" ? null : num(q[2]), r: q[3].trim() === "∞" ? null : num(q[3]), cl: q[1] === "[", cr: q[4] === "]", n: q[5] };
        if ((q = /^nokta\s+(\S+)\s*(.*)$/.exec(s))) return { p: num(q[1]), n: q[2] };
        throw new Error("sayı doğrusu: " + s);
      });
      let bars = 0; rows.forEach((r) => { if (r.p == null) r.i = bars++; });
      /* Birbirine yakın nokta adları üst üste binmesin: gerekirse bir satır yukarı alınır. */
      const ends = []; rows.filter((r) => r.p != null && r.n).sort((p, q) => p.p - q.p).forEach((r) => { const w = r.n.length * 3.9 + 4, x = X(r.p); let v = 0; while (ends[v] != null && ends[v] > x - w) v++; ends[v] = x + w; r.v = v; });
      const up = Math.max(0, ends.length - 1) * 17, H = 34 + Math.max(1, bars) * 34 + 26 + up, y = H - 34;
      return svg(W, H, title, (k) => {
        let g = seg(18, y, W - 14, y, "ld-axis", k); const st = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((q) => (b - a) / q <= (Math.max(Math.abs(a), Math.abs(b)) > 999 ? 7 : 13)) || Math.ceil((b - a) / 12);
        for (let v = Math.ceil(a); v <= b; v += st) g += seg(X(v), y - 5, X(v), y + 5, "ld-l") + text(X(v), y + 21, fmt(v), "ld-n", "middle");
        rows.forEach((r) => {
          const yy = y - 26 - up - (r.i || 0) * 34, c = "ld-k" + (((r.i || 0) % 4) + 1);
          if (r.p != null) { g += '<circle class="ld-dot" cx="' + f1(X(r.p)) + '" cy="' + y + '" r="6"/>' + text(X(r.p), y - 12 - (r.v || 0) * 17, r.n, "ld-t", "middle"); return; }
          const x1 = r.l == null ? 20 : X(r.l), x2 = r.r == null ? W - 16 : X(r.r);
          g += '<line x1="' + f1(x1) + '" x2="' + f1(x2) + '" y1="' + yy + '" y2="' + yy + '" class="ld-curve ' + c + '"/>';
          if (r.l != null) g += '<circle cx="' + f1(x1) + '" cy="' + yy + '" r="6" class="' + (r.cl ? "ld-dot" : "ld-open") + '"/>' + seg(x1, yy, x1, y, "ld-dash");
          if (r.r != null) g += '<circle cx="' + f1(x2) + '" cy="' + yy + '" r="6" class="' + (r.cr ? "ld-dot" : "ld-open") + '"/>' + seg(x2, yy, x2, y, "ld-dash");
          g += text((x1 + x2) / 2, yy - 8, r.n, "ld-t", "middle");
        });
        return g;
      });
    },

    /* üst ; … ; alt  ("ad: açıklama") */
    katman: (d) => '<ol class="ld-layers">' + parts(d).map((s) => { const [a, b] = pair(s); return "<li><b>" + rich(a) + "</b>" + (b ? "<span>" + rich(b) + "</span>" : "") + "</li>"; }).join("") + "</ol>",
    /* tepe ; … ; taban */
    piramit: (d) => { const it = parts(d), n = it.length; return '<ol class="ld-pyr">' + it.map((s, i) => { const [a, b] = pair(s); return '<li style="width:' + Math.round(46 + (54 * i) / Math.max(1, n - 1)) + '%"><b>' + rich(a) + "</b>" + (b ? "<span>" + rich(b) + "</span>" : "") + "</li>"; }).join("") + "</ol>"; },

    /* A: x, y ; B: z ; ortak: w */
    venn: (d) => {
      const [a, b, c] = parts(d).map(pair), ul = (s) => "<ul>" + list(s).map((x) => "<li>" + rich(x) + "</li>").join("") + "</ul>";
      return '<div class="ld-venn"><div class="ld-venn__a"><b>' + rich(a[0]) + "</b>" + ul(a[1]) + '</div><div class="ld-venn__m"><b>' + rich(c[0] === "ortak" ? T("Ortak", "Both", "Gemeinsam") : c[0]) + "</b>" + ul(c[1]) + '</div><div class="ld-venn__b"><b>' + rich(b[0]) + "</b>" + ul(b[1]) + "</div></div>";
    },

    /* sağ: 12 N ; sol: 4 N sürtünme ; yukarı: N ; aşağı: G  (cisim: ad) */
    kuvvet: (d, title) => svg(400, 260, title, (m) => {
      const v = { "sağ": [1, 0], sol: [-1, 0], "yukarı": [0, -1], "aşağı": [0, 1], "sağ yukarı": [0.8, -0.6], "sol yukarı": [-0.8, -0.6], "sağ aşağı": [0.8, 0.6], "sol aşağı": [-0.8, 0.6] };
      let name = "m", o = "";
      parts(d).forEach((s) => {
        const [k, t] = pair(s); if (k === "cisim") { name = t; return; }
        const q = v[k]; if (!q) throw new Error("yön: " + k);
        const x1 = 200 + q[0] * 46, y1 = 130 + q[1] * 32, x2 = 200 + q[0] * 118, y2 = 130 + q[1] * 92;
        o += seg(x1, y1, x2, y2, "ld-force", m) + (q[0] ? text(x2 + (q[0] > 0 ? 8 : -8), y2 + (q[1] ? 0 : -10), t, "ld-t", q[0] > 0 ? (q[1] ? "" : "end") : (q[1] ? "end" : "")) : text(x2 + 10, y2 + (q[1] > 0 ? 6 : 10), t, "ld-t"));
      });
      return '<rect x="154" y="98" width="92" height="64" rx="8" class="ld-box"/>' + lines(200, 130, name, 12, "ld-t") + o;
    }),

    /* Geometri: cokgen 0,0 4,0 4,3 ; cizgi … ; kesik … ; ok a b ; cember x,y r ; yay x,y r a1 a2 ; nokta x,y Ad ; yazi x,y metin ; aci x,y r a1 a2 metin ; dik x,y a ; dolu … */
    cizim: (d, title) => {
      const cmds = parts(d).map((s) => { const m = /^(\S+)\s+(.*)$/.exec(s); if (!m) throw new Error("çizim: " + s); return [m[1], m[2]]; });
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      const see = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
      const C = cmds.map(([c, r]) => {
        const w = r.split(/\s+/);
        if (["cokgen", "dolu", "cizgi", "kesik", "ok", "kalin"].includes(c)) { const p = w.map(pt); p.forEach((q) => see(q[0], q[1])); return { c, p }; }
        const p = pt(w[0]);
        if (c === "cember" || c === "disk") { const k = num(w[1]); see(p[0] - k, p[1] - k); see(p[0] + k, p[1] + k); return { c, p, k }; }
        if (c === "yay" || c === "aci") { const k = num(w[1]); if (c === "yay") { const a1 = num(w[2]), a2 = num(w[3]); for (let t = 0; t <= 24; t++) { const u = ((a1 + ((a2 - a1) * t) / 24) * Math.PI) / 180; see(p[0] + k * Math.cos(u), p[1] + k * Math.sin(u)); } } else see(p[0], p[1]); return { c, p, k, a: num(w[2]), b: num(w[3]), s: w.slice(4).join(" ") }; }
        if (c === "dik") return see(p[0], p[1]), { c, p, a: num(w[1] || "0") };
        if (c === "nokta" || c === "yazi") { see(p[0], p[1]); return { c, p, s: w.slice(1).join(" ") }; }
        throw new Error("çizim komutu: " + c);
      });
      const sp = Math.max((x1 - x0) / 340, (y1 - y0) / 230) || 1, k = 1 / sp, W = (x1 - x0) * k + 100, H = (y1 - y0) * k + 64;
      const X = (x) => 50 + (x - x0) * k, Y = (y) => 32 + (y1 - y) * k, P = (p) => f1(X(p[0])) + "," + f1(Y(p[1]));
      const arc = (q) => { const o = []; for (let i = 0; i <= 40; i++) { const a = ((q.a + ((q.b - q.a) * i) / 40) * Math.PI) / 180; o.push(P([q.p[0] + q.k * Math.cos(a), q.p[1] + q.k * Math.sin(a)])); } return o.join(" "); };
      return svg(W, H, title, (m) => C.map((q) => {
        switch (q.c) {
          case "cokgen": return '<polygon class="ld-shape" points="' + q.p.map(P).join(" ") + '"/>';
          case "dolu": return '<polygon class="ld-fill" points="' + q.p.map(P).join(" ") + '"/>';
          case "cizgi": return '<polyline class="ld-l" points="' + q.p.map(P).join(" ") + '"/>';
          case "kalin": return '<polyline class="ld-curve ld-k1" points="' + q.p.map(P).join(" ") + '"/>';
          case "kesik": return '<polyline class="ld-dash" points="' + q.p.map(P).join(" ") + '"/>';
          case "ok": return '<polyline class="ld-force" marker-end="url(#' + m + ')" points="' + q.p.map(P).join(" ") + '"/>';
          case "cember": return '<circle class="ld-shape" cx="' + f1(X(q.p[0])) + '" cy="' + f1(Y(q.p[1])) + '" r="' + f1(q.k * k) + '"/>';
          case "disk": return '<circle class="ld-fill" cx="' + f1(X(q.p[0])) + '" cy="' + f1(Y(q.p[1])) + '" r="' + f1(q.k * k) + '"/>';
          case "yay": return '<polyline class="ld-curve ld-k1" points="' + arc(q) + '"/>';
          case "aci": { const a = (((q.a + q.b) / 2) * Math.PI) / 180, z = q.k * k + 16; return '<polyline class="ld-l" points="' + arc(q) + '"/>' + text(X(q.p[0]) + z * Math.cos(a), Y(q.p[1]) - z * Math.sin(a) + 4.5, q.s, "ld-s", "middle"); }
          case "dik": { const a = (q.a * Math.PI) / 180, z = 12, x = X(q.p[0]), y = Y(q.p[1]), c = Math.cos(a) * z, s = Math.sin(a) * z; return '<path class="ld-l" d="M' + f1(x + c) + " " + f1(y - s) + "l" + f1(-s) + " " + f1(-c) + "L" + f1(x - s) + " " + f1(y - c) + '"/>'; }
          case "nokta": return '<circle class="ld-dot" cx="' + f1(X(q.p[0])) + '" cy="' + f1(Y(q.p[1])) + '" r="4"/>' + text(X(q.p[0]) + 7, Y(q.p[1]) - 7, q.s, "ld-t");
          default: return text(X(q.p[0]), Y(q.p[1]) + 4.5, q.s, "ld-t", "middle");
        }
      }).join(""));
    },

    /* seri ; 12 V ; R₁ = 2 Ω ; R₂ = 4 Ω     |  paralel ; … */
    devre: (d, title) => {
      const [kind, emf, ...rs] = parts(d);
      const res = (x, y, s) => '<rect x="' + (x - 34) + '" y="' + (y - 11) + '" width="68" height="22" rx="3" class="ld-box"/>' + text(x, y - 17, s, "ld-t", "middle");
      const bat = (x, y) => '<rect x="' + (x - 16) + '" y="' + (y - 16) + '" width="32" height="32" class="ld-blank"/>' + seg(x - 5, y - 15, x - 5, y + 15, "ld-l") + '<line x1="' + (x + 5) + '" x2="' + (x + 5) + '" y1="' + (y - 8) + '" y2="' + (y + 8) + '" class="ld-l ld-thick"/>' + text(x, y + 32, emf, "ld-t", "middle") + text(x - 16, y - 8, "+", "ld-s", "end") + text(x + 14, y - 8, "−", "ld-s");
      if (kind === "seri") return svg(500, 230, title, () => '<rect x="50" y="60" width="400" height="120" class="ld-wire"/>' + rs.map((s, i) => res(50 + (400 * (i + 1)) / (rs.length + 1), 60, s)).join("") + bat(250, 180));
      const n = rs.length, H = 90 + n * 52 + 60;
      return svg(500, H, title, () => rs.map((s, i) => '<path class="ld-wire" d="M110 ' + (H - 50) + "V" + (46 + i * 52) + "H390V" + (H - 50) + '"/>').join("") + rs.map((s, i) => res(250, 46 + i * 52, s)).join("") + '<path class="ld-wire" d="M110 ' + (H - 50) + 'H390"/>' + bat(250, H - 50));
    },

    /* Merkez ; =O ; =O   ya da açı 104.5  (bağ: -, =, ≡; ".." ortaklanmamış çift) */
    mol: (d, title) => {
      const all = parts(d); let bend = null; const it = all.filter((s) => { const m = /^açı\s+(\S+)$/.exec(s); if (m) { bend = num(m[1]); return false; } return true; });
      const [c, ...lig] = it, real = lig.filter((s) => s !== ".."), W = 400, H = bend ? 190 : real.length === 2 || real.length === 1 ? 90 : 230, cx = 200, cy = bend ? 60 : real.length === 3 && lig.includes("..") ? 80 : H / 2, R = 82;
      const angles = bend && real.length === 2 ? [90 - bend / 2, 90 + bend / 2] : real.length === 2 ? [0, 180] : real.length === 3 && lig.includes("..") ? [25, 90, 155] : real.map((_, i) => (real.length === 1 ? 0 : -90 + (360 / real.length) * i));
      return svg(W, H, title, () => {
        let o = "";
        real.forEach((s, i) => {
          const n = s[0] === "=" ? 2 : s[0] === "≡" ? 3 : 1, a = (angles[i] * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), x = cx + ux * R, y = cy + uy * R;
          for (let k = 0; k < n; k++) { const f = (k - (n - 1) / 2) * 7; o += seg(cx + ux * 22 - uy * f, cy + uy * 22 + ux * f, x - ux * 20 - uy * f, y - uy * 20 + ux * f, "ld-l"); }
          o += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="20" class="ld-box"/>' + text(x, y + 5, s.replace(/^[-=≡]/, ""), "ld-t", "middle");
        });
        lig.filter((s) => s === "..").forEach((_, i, arr) => { const x = cx + (arr.length === 1 ? 0 : (i ? 14 : -14)); o += '<circle cx="' + (x - 4) + '" cy="' + (cy - 30) + '" r="3" class="ld-dot"/><circle cx="' + (x + 4) + '" cy="' + (cy - 30) + '" r="3" class="ld-dot"/>'; });
        o += '<circle cx="' + cx + '" cy="' + cy + '" r="22" class="ld-core"/>' + text(cx, cy + 5, c, "ld-on", "middle");
        if (bend) { const p = []; for (let k = 0; k <= 12; k++) { const a = ((angles[0] + ((angles[1] - angles[0]) * k) / 12) * Math.PI) / 180; p.push(f1(cx + 40 * Math.cos(a)) + "," + f1(cy + 40 * Math.sin(a))); } o += '<polyline class="ld-dash" points="' + p.join(" ") + '"/>' + text(cx, cy + 62, fmt(bend) + "°", "ld-s", "middle"); }
        return o;
      });
    },

    /* sözcük: görev ; sözcük: görev */
    cumle: (d) => '<div class="ld-sent">' + parts(d).map((s) => { const [a, b] = pair(s); return "<span><b>" + rich(a) + "</b><i>" + rich(b) + "</i></span>"; }).join("") + "</div>",

    /* -3 had left ; -2..0 have lived ; 1 will go   (0 = now) */
    tense: (d, title) => svg(460, 190, title, (m) => {
      const X = (v) => 240 + v * 64; let o = seg(16, 110, 448, 110, "ld-axis", m) + seg(X(0), 88, X(0), 132, "ld-dash") + text(X(0), 150, "now", "ld-s", "middle") + text(40, 150, "past", "ld-s") + text(440, 150, "future", "ld-s", "end");
      parts(d).forEach((s, i) => {
        const q = /^(-?\d+(?:\.\d+)?)(?:\.\.(-?\d+(?:\.\d+)?))?\s+(.+)$/.exec(s); if (!q) throw new Error("tense: " + s);
        const y = i % 2 ? 176 : 34 + (i % 4 ? 26 : 0);
        if (q[2] != null) { const a = X(num(q[1])), b = X(num(q[2])); o += '<line x1="' + a + '" x2="' + b + '" y1="110" y2="110" class="ld-curve ld-k1"/>' + seg((a + b) / 2, y < 110 ? y + 6 : y - 14, (a + b) / 2, 110, "ld-thin") + text((a + b) / 2, y, q[3], "ld-t", "middle"); }
        else { const a = X(num(q[1])); o += '<circle cx="' + a + '" cy="110" r="7" class="ld-dot"/>' + seg(a, y < 110 ? y + 6 : y - 14, a, 110, "ld-thin") + text(a, y, q[3], "ld-t", "middle"); }
      });
      return o;
    }),

    /* sütun: A, a ; satır: A, a ; AA, Aa ; Aa, aa   (Punnett karesi, matris, çarpım tablosu) */
    kare: (d) => {
      const p = parts(d), col = list(pair(p[0])[1]), row = list(pair(p[1])[1]);
      const cells = p.slice(2).map(list); if (cells.length !== row.length || cells.some((r) => r.length !== col.length)) throw new Error("kare ölçüsü");
      return '<div class="ld-scroll"><table class="ld-grid2"><thead><tr><td></td>' + col.map((c) => '<th scope="col">' + rich(c) + "</th>").join("") + "</tr></thead><tbody>" + cells.map((r, i) => '<tr><th scope="row">' + rich(row[i]) + "</th>" + r.map((c) => "<td>" + rich(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    },

    /* tr ; Grup: Konya, Ankara ; Grup2: …     |  dunya ; Grup: Fransa, Almanya */
    harita: (d) => '<div class="ld-map" data-ld-map="' + esc(d) + '"><p class="hint">' + esc(T("Harita hazırlanıyor…", "Preparing the map…", "Karte wird vorbereitet…")) + "</p></div>",

    /* Uygulamadaki hazır etiketli çizim (gorsel.js / section-visuals.js) */
    hazir: (d) => { const s = (App.gorsel && App.gorsel.drawing && App.gorsel.drawing(d.trim())) || (App.sectionVisuals && App.sectionVisuals.drawing && App.sectionVisuals.drawing(d.trim())); if (!s) throw new Error("hazır çizim yok: " + d); return s; }
  };

  /* ---------- harita (veri yalnızca gerektiğinde yüklenir) ---------- */
  const fold = (s) => String(s).toLocaleLowerCase("tr").trim();
  async function drawMap(host) {
    const [which, ...groups] = parts(host.dataset.ldMap), tr = which === "tr";
    if (!(tr ? App.data.mapTR : App.data.mapWorld)) await App.utils.loadScript(tr ? "js/data/harita-tr.js" : "js/data/harita-dunya.js");
    const map = tr ? App.data.mapTR : App.data.mapWorld, shapes = tr ? map.prov : map.countries, by = new Map(shapes.map((s) => [fold(s.name), s])), colour = new Map(), legend = [];
    groups.slice(0, 4).forEach((g, i) => { const [n, l] = pair(g); legend.push('<span class="ld-lg' + (i + 1) + '">' + esc(n) + "</span>"); list(l).forEach((x) => { if (by.has(fold(x))) colour.set(fold(x), i + 1); }); });
    if (!host.isConnected) return;
    host.innerHTML = '<svg class="ld-svg ld-svg--map" viewBox="0 0 ' + map.w + " " + map.h + '" role="img" aria-label="' + esc(groups.join("; ")) + '">' +
      shapes.map((s) => { const k = colour.get(fold(s.name)); return '<path d="' + s.d + '" class="' + (k ? "ld-m" + k : "ld-m0") + '">' + (k ? "<title>" + esc(s.name) + "</title>" : "") + "</path>"; }).join("") + '</svg><p class="ld-legend">' + legend.join("") + "</p>";
  }

  /* ---------- kullanım ---------- */
  function parse(s) { const p = String(s).split(/\s\|\s/); return { type: p[0].trim(), title: (p[1] || "").trim(), data: p.slice(2).join(" | ").trim() }; }
  function html(s) {
    const g = parse(s), draw = Object.hasOwn(D, g.type) ? D[g.type] : null;
    if (!draw) throw new Error("bilinmeyen çizim: " + g.type);
    return '<figure class="ld-fig ld-fig--' + g.type + '"><div class="ld-art">' + draw(g.data, g.title.replace(/\$/g, "")) + "</div><figcaption>" + rich(g.title) + "</figcaption></figure>";
  }
  /** Çizimleri ait oldukları bölümün sonuna yerleştirir. */
  function enhance(view, content) {
    const root = view && view.querySelector(".lesson__section--reading .lesson__body"), items = content && content.gorseller;
    if (!root || !Array.isArray(items) || root.dataset.ld) return 0;
    root.dataset.ld = "1";
    const heads = [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")], norm = (s) => String(s || "").replace(/\$[^$]*\$/g, "").replace(/\s+/g, " ").trim();
    let n = 0;
    items.forEach((it) => {
      let out; try { out = html(it.s); } catch (e) { console.error("[lesson-diagrams]", e.message); return; }
      const h = it.h ? heads.find((x) => norm(x.textContent) === norm(it.h)) : heads[0];
      const box = document.createElement("div"); box.innerHTML = out; const fig = box.firstElementChild;
      if (!h) root.appendChild(fig);
      else { let e = h; while (e.nextElementSibling && !/^H[1-6]$/.test(e.nextElementSibling.tagName)) e = e.nextElementSibling; e.after(fig); }
      n++;
    });
    root.querySelectorAll("[data-ld-map]").forEach((h) => drawMap(h).catch((e) => { console.error("[lesson-diagrams]", e); h.remove(); }));
    return n;
  }

  App.lessonDiagrams = { enhance, html, parse, compile, types: () => Object.keys(D), mapGroups: (d) => parts(d).slice(1).map((g) => list(pair(g)[1])).flat() };
})();
