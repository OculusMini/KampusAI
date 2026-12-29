/* =========================================================
   goal-calc-model.js — Odak kilidi ve hedef puan hesabının saf (DOM'suz) kuralları

   App.goalCalc = {
     LOCK_LEVELS, STUDY_ROUTES, lockAllows(route, level),
     requiredNets(type, avgNets, gap, TYPES, CFG),   // ders ders gereken net
     sourceInfo(target),                              // ekranda yazılacak kaynak / yıl
     programTarget(row, year, src)                    // resmî veriden hedef kaydı
   }
   Testler: tools/focus-goal-check.mjs (Node vm, tarayıcı gerekmez).
   ========================================================= */
(function () {
  /* ---------------- Odak kilidi ---------------- */
  // off: kilit yok · study: yalnız ders çalışma araçları açık · strict: yalnız odak sayfası
  const LOCK_LEVELS = ["off", "study", "strict"];
  // Oturumda açık kalan çalışma araçları; oyun, keşif, harita, sohbet ve ayar sayfaları kapalıdır.
  const STUDY_ROUTES = ["odak", "konular", "test", "formuller", "tekrar", "kartlar", "yanlislar",
    "cikmis-sorular", "soru-asistani", "yazili", "kalicilik", "hesap", "sozlu-prova", "bugun", "program"];

  function lockAllows(route, level) {
    const name = String(route || "").replace(/^#?\/?/, "").split("/")[0];
    if (level === "strict") return name === "odak";
    if (level === "study") return STUDY_ROUTES.includes(name);
    return true;
  }

  /* ---------------- Gereken net ---------------- */
  const quarterUp = (x) => Math.ceil(x * 4 - 1e-9) / 4;
  const round2 = (x) => Math.round(x * 100) / 100;

  /**
   * Hedef puan farkını (gap) puan türündeki derslere, her dersin kalan soru payı (boşluğu)
   * oranında dağıtır: her derste boşluğunun aynı yüzdesini (f) nete çevirmen gerekir.
   *   Σ katsayı × boşluk × f = gap   →   gereken = ortalama + boşluk × f   (f ≤ 1)
   * Ortalama yoksa (deneme yok) mevcut net 0 kabul edilir ve satırda "has:false" yazılır.
   * Dönen: { rows:[{ex,id,q,coef,avg,has,need,diff}], f, reachable }
   */
  function requiredNets(type, avgNets, gap, TYPES, CFG) {
    const k = TYPES[type];
    if (!k) return { rows: [], f: 0, reachable: false };
    const rows = [];
    ["TYT", "AYT"].forEach((ex) => {
      Object.entries(ex === "TYT" ? k.tyt : k.ayt).forEach(([id, coef]) => {
        const s = CFG.types[ex].subjects.find((x) => x.id === id);
        if (!s) return;
        const raw = avgNets && avgNets[ex] ? avgNets[ex][id] : null;
        const has = raw != null && raw !== "" && Number.isFinite(Number(raw));
        const avg = has ? Math.max(-s.questions / 4, Math.min(s.questions, Number(raw))) : 0;
        rows.push({ ex, id, q: s.questions, coef, avg: has ? avg : null, has, room: Math.max(0, s.questions - avg), base: avg });
      });
    });
    const cap = rows.reduce((a, r) => a + r.coef * r.room, 0);
    const g = Number(gap) || 0;
    const reachable = g <= 0 || cap >= g - 1e-9;
    const f = g <= 0 || cap <= 0 ? 0 : Math.min(1, g / cap);
    rows.forEach((r) => {
      r.need = Math.min(r.q, g <= 0 ? round2(r.base) : quarterUp(r.base + r.room * f));
      r.diff = round2(Math.max(0, r.need - r.base));
      delete r.room; delete r.base;
    });
    return { rows, f: round2(f), reachable };
  }

  /* ---------------- Kaynak ---------------- */
  /** target: { source:"official"|"manual", year, sourceNote, sourceLabel } → ekrana yazılacak satır */
  function sourceInfo(target) {
    const t = target || {};
    if (t.source === "official") {
      return { kind: "official", year: Number(t.year) || null, label: t.sourceLabel || "YÖK Atlas / ÖSYM" };
    }
    const note = typeof t.sourceNote === "string" ? t.sourceNote.trim().slice(0, 120) : "";
    const yr = Number(t.year);
    return { kind: "manual", year: Number.isInteger(yr) && yr >= 2000 && yr <= 2100 ? yr : null, label: note };
  }

  /** Tercih verisindeki bir satırdan hedef kaydı. Taban puanı oluşmamışsa base boş kalır. */
  const TYPE_BY_INDEX = { 0: "TYT", 1: "SAY", 2: "EA", 3: "SOZ", 4: "DIL" };
  function programTarget(row, year, src) {
    const type = TYPE_BY_INDEX[row.t] || "SAY";
    return {
      name: row.name + " – " + row.uni, type, code: row.code,
      base: row.score != null ? String(row.score) : "",
      rank: row.rank || null, source: "official", year: Number(year) || null,
      sourceLabel: "YÖK Atlas / ÖSYM " + (year || "") + " taban puanı" + (src ? " · " + src : ""),
      sourceNote: ""
    };
  }

  App.goalCalc = { LOCK_LEVELS, STUDY_ROUTES, lockAllows, requiredNets, sourceInfo, programTarget, TYPE_BY_INDEX };
})();
