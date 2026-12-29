/* =========================================================
   auto-plan-model.js — Denemeden sonra otomatik haftalık plan: saf kurallar

   App.autoPlanModel = {
     CURRICULUM_MAP,                       // deneme dersi → müfredat dersleri
     signature(exams),                     // son deneme imzası (yeni deneme var mı?)
     weakTopics(analyzeRows, mistakes),    // ders başına en çok net kaybettiren konular
     targetWeights(rows, req, TYPES),      // Puan ve Hedef'in gereken net farkıyla ağırlık
     ownership(plan),                      // program otomatik mi, elle mi düzenlendi?
     nextMonday(now)
   }
   Tarayıcı bağımlılığı yok; tools/auto-plan-check.mjs sınar.
   ========================================================= */
(function () {
  // Deneme dersinin kazanımları hangi müfredat derslerinde (konu anahtarı: sınıf/ders/ünite/kazanım)
  const CURRICULUM_MAP = {
    "TYT:turkce": ["edebiyat"], "TYT:sosyal": ["tarih", "cografya", "felsefe", "din", "inkilap", "cagdas", "psikoloji", "sosyoloji"],
    "TYT:matematik": ["matematik"], "TYT:fen": ["fizik", "kimya", "biyoloji"],
    "AYT:matematik": ["matematik"], "AYT:fizik": ["fizik"], "AYT:kimya": ["kimya"], "AYT:biyoloji": ["biyoloji"],
    "AYT:edebiyat": ["edebiyat"], "AYT:tarih1": ["tarih", "inkilap", "cagdas"], "AYT:tarih2": ["tarih", "inkilap", "cagdas"],
    "AYT:cografya1": ["cografya"], "AYT:cografya2": ["cografya"], "AYT:felsefe": ["felsefe", "psikoloji", "sosyoloji"], "AYT:din": ["din"]
  };

  const stamp = (e) => String(e.updatedAt || e.createdAt || "") + "|" + String(e.date || e.examYear || "");
  /** Arşivden içe aktarılanlar dışındaki en yeni denemenin imzası; deneme yoksa "" */
  function signature(exams) {
    const own = (exams || []).filter((e) => e && e.id && e.source !== "yks-archive" && ["TYT", "AYT", "YDT"].includes(e.type));
    if (!own.length) return "";
    const latest = own.slice().sort((a, b) => stamp(b).localeCompare(stamp(a)))[0];
    return latest.id + "@" + stamp(latest) + "#" + own.length;
  }

  /**
   * Ders başına zayıf konular. Kaynaklar:
   *  1) denemelerdeki konu analizi (fotoğraftan okunan sonuç belgeleri): yanlış + boş/2 ağırlık
   *  2) yanlış defterinde henüz öğrenilmemiş, kazanıma bağlı sorular: her biri 1 ağırlık
   * Dönen: { "TYT:matematik": [{ topic, key, weight, source }] }  (en fazla 4, ağırlığa göre)
   */
  function weakTopics(rows, mistakes, labelFor) {
    const out = {};
    (rows || []).forEach((row) => {
      const agg = new Map();
      (row.topics || []).forEach((x) => {
        if (!x || !x.topic) return;
        const id = (x.key || String(x.topic).toLocaleLowerCase("tr"));
        const w = (Number(x.wrong) || 0) + (Number(x.blank) || 0) * 0.5;
        const cur = agg.get(id) || { topic: String(x.topic).slice(0, 50), key: x.key || null, weight: 0, source: "exam" };
        cur.weight += w; agg.set(id, cur);
      });
      const subjects = CURRICULUM_MAP[row.key] || [];
      (mistakes || []).forEach((m) => {
        if (!m || m.mastered || !m.key) return;
        const sid = String(m.key).split("/")[1];
        if (!subjects.includes(sid)) return;
        const cur = agg.get(m.key) || { topic: String((labelFor && labelFor(m.key)) || m.label || m.key).slice(0, 50), key: m.key, weight: 0, source: "mistakes" };
        cur.weight += 1; agg.set(m.key, cur);
      });
      const list = Array.from(agg.values()).filter((x) => x.weight > 0).sort((a, b) => b.weight - a.weight).slice(0, 4);
      if (list.length) out[row.key] = list.map((x) => ({ topic: x.topic, key: x.key, weight: Math.round(x.weight * 100) / 100, source: x.source, wrong: x.weight }));
    });
    return out;
  }

  /**
   * Plan ağırlığı: hedefe gereken net farkının puan değeri (fark × katsayı) + kayıp netin bir kısmı.
   * Puan türünde olmayan derslere küçük bir pay kalır (tamamen bırakılmasın).
   * req: App.goalCalc.requiredNets çıktısı (yoksa null → yalnız kayıp net kullanılır).
   */
  function targetWeights(rows, req) {
    const w = {};
    if (!req || !req.rows || !req.rows.length) return null;
    const byKey = new Map(req.rows.map((r) => [r.ex + ":" + r.id, r]));
    let any = false;
    (rows || []).forEach((row) => {
      const r = byKey.get(row.key);
      const lost = Number(row.lostNets) || 0;
      if (r) { w[row.key] = Math.round((r.diff * r.coef + lost * 0.25 + row.q * 0.02) * 100) / 100; if (r.diff > 0) any = true; }
      else w[row.key] = Math.round((lost * 0.1 + row.q * 0.01) * 100) / 100;
    });
    return any ? w : null;
  }

  /**
   * Program kimin? "empty": boş · "auto": son kez otomatik yazıldı ve dokunulmadı ·
   * "manual": öğrenci düzenledi ya da kendisi yaptı → üzerine yazılmaz, öneri olarak bekler.
   */
  function ownership(plan) {
    if (!plan || !Array.isArray(plan.blocks) || !plan.blocks.length) return "empty";
    if (plan.autoPlan && plan.autoPlan.at && plan.updatedAt === plan.autoPlan.at && plan.blocks.every((b) => b && b.auto)) return "auto";
    return "manual";
  }

  /** Bir sonraki Pazartesi (YYYY-AA-GG); bugün Pazartesi ise gelecek hafta */
  function nextMonday(now) {
    const d = new Date(now == null ? Date.now() : now);
    d.setHours(0, 0, 0, 0);
    const wd = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() + (7 - wd));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  App.autoPlanModel = { CURRICULUM_MAP, signature, weakTopics, targetWeights, ownership, nextMonday };
})();
