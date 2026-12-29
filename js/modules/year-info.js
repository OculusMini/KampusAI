/* =========================================================
   year-info.js — her yıl değişen bilgiler (YKS tarihi, taban puan yılı)

   Yeni sürüm çıkarmadan güncellenebilsin diye sitedeki küçük yillik-bilgi.json okunur
   (en çok günde bir). Taban puan dosyası yalnız gömülü yıldan yeni bir yıl duyurulmuşsa ve
   öğrenci bölüm/taban puan ekranını açınca indirilir, sonra cihazda saklanır.
   İnternet yoksa, dosya bozuksa ya da site kapalıysa uygulamadaki (EMBEDDED) bilgi kullanılır.
   Hiçbir şey gönderilmez; gelen dosya kod değil JSON'dur ve alan alan doğrulanır.
   Yıllık bakım adımları: docs/YILLIK-GUNCELLEME.md
   ========================================================= */
(function () {
  const BASE = "https://kampusai.alperenayleon-67a.workers.dev/";
  // Kaynak: ÖSYM duyurusu, 2027-YKS 19-20 Haziran 2027 (TYT ilk gün)
  const EMBEDDED = Object.freeze({ yks: { year: 2027, date: "2027-06-19", official: true }, scores: 2025 });
  const CACHE = "yearInfo", AT = "yearInfoAt", DAY = 24 * 60 * 60 * 1000, WAIT = 8000, MAX = 8 * 1024 * 1024;
  const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

  /** Sitedeki küçük dosya → yalnız bilinen, geçerli alanlar; değilse null */
  function parse(json) {
    if (!json || typeof json !== "object" || json.schema !== 1) return null;
    const out = {}, y = json.yks, s = json.tercih;
    if (y && int(y.year, 2027, 2100) && /^\d{4}-\d{2}-\d{2}$/.test(String(y.date)) && String(y.date).startsWith(y.year + "-")) {
      const d = new Date(y.date + "T00:00:00Z");
      if (!isNaN(d) && d.toISOString().slice(0, 10) === y.date) out.yks = { year: y.year, date: y.date, official: y.official === true };
    }
    if (s && int(s.year, 2025, 2100)) out.scores = s.year;
    return out.yks || out.scores ? out : null;
  }
  /** Taban puan dosyası: tercih-2025.js ile aynı yapı (bkz. tools/build-tercih.py) */
  function parseScores(d, year) {
    const text = (v) => typeof v === "string" && v.length <= 300;
    if (!d || d.y !== year || !["U", "C", "F", "N", "R"].every((k) => Array.isArray(d[k])) || !d.K || typeof d.K !== "object" || !text(d.src)) return null;
    if (d.R.length < 1000 || d.R.length > 60000 || ![d.C, d.F, d.N].every((list) => list.every(text))) return null;
    if (!d.U.every((u) => Array.isArray(u) && text(u[0]) && int(u[1], 0, 2) && Number.isInteger(u[2]))) return null;
    if (!d.R.every((r) => Array.isArray(r) && r.length === 12 && r.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0) &&
      r[1] < d.U.length && r[2] < d.F.length && r[3] < d.N.length && r[4] <= 4)) return null;
    for (const t of [0, 1, 2, 3, 4]) {
      const k = d.K[t];
      if (!Array.isArray(k) || !k.length || !k.every((p, i) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && (!i || p[0] < k[i - 1][0]))) return null;
    }
    return { y: d.y, U: d.U, C: d.C, F: d.F, N: d.N, R: d.R, K: d.K, src: d.src };
  }

  async function getJson(name, ms) {
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(BASE + name, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: ctrl.signal });
      if (!res.ok) return null;
      const body = await res.text();
      return body.length > MAX ? null : JSON.parse(body);
    } catch (e) { return null; } finally { clearTimeout(timer); }
  }

  /* Taban puanlar herkese açık veridir; öğrenci kayıtlarına, yedeğe ve eşitlemeye karışmasın diye ayrı veritabanında durur. */
  function store(mode, run) {
    return new Promise((resolve) => {
      let req;
      try { req = indexedDB.open("kampusai-yillik", 1); } catch (e) { resolve(null); return; }
      req.onupgradeneeded = () => req.result.createObjectStore("files");
      req.onerror = req.onblocked = () => resolve(null);
      req.onsuccess = () => {
        const db = req.result, tx = db.transaction("files", mode), r = run(tx.objectStore("files"));
        const end = (v) => { db.close(); resolve(v); };
        tx.oncomplete = () => end(r.result ?? null); tx.onerror = tx.onabort = () => end(null);
      };
    });
  }

  /** Şu anda geçerli bilgi: siteden son alınan, yoksa gömülü; daha eski yıla dönülmez */
  function current() {
    const c = parse(App.prefs.get(CACHE, null)) || {};
    return { yks: c.yks && c.yks.year >= EMBEDDED.yks.year ? c.yks : EMBEDDED.yks, scores: Math.max(EMBEDDED.scores, c.scores || 0) };
  }

  let checking = null;
  function check(force) {
    if (checking) return checking;
    if (App.prefs.get("updateNotice", true) === false || navigator.onLine === false) return Promise.resolve(null);
    if (!force && Math.abs(Date.now() - App.prefs.get(AT, 0)) < DAY) return Promise.resolve(null);
    return checking = (async () => {
      const raw = await getJson("yillik-bilgi.json", WAIT), info = parse(raw);
      if (!info) return null;                       // siteye ulaşılamadı ya da dosya geçersiz: eldeki bilgi kalır
      App.prefs.set(CACHE, { schema: 1, yks: info.yks, tercih: info.scores ? { year: info.scores } : undefined });
      App.prefs.set(AT, Date.now());
      return info;
    })().finally(() => { checking = null; });
  }

  let download = null;
  /** Gömülüden yeni taban puanlar; yoksa ya da bağlantı yavaşsa null (indirme arkada sürer, sonraki açılışta kullanılır) */
  async function scores() {
    const year = current().scores;
    if (year <= EMBEDDED.scores) return null;
    const name = "taban-puan-" + year + ".json";
    const saved = parseScores(await store("readonly", (s) => s.get(name)), year);
    if (saved) return saved;
    if (navigator.onLine === false) return null;
    download = download || getJson(name, 60000).then(async (raw) => {
      const data = parseScores(raw, year);
      if (data) await store("readwrite", (s) => { s.clear(); return s.put(data, name); });
      return data;
    }).finally(() => { download = null; });
    return Promise.race([download, new Promise((r) => setTimeout(() => r(null), WAIT))]);
  }

  window.addEventListener("da:route", () => setTimeout(check, 6000), { once: true });
  window.addEventListener("online", () => check());

  App.yearInfo = { EMBEDDED, parse, parseScores, current, check, scores };
})();
