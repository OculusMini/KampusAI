/* =========================================================
   auto-plan.js — Denemeden sonra otomatik haftalık plan (v1.98.6)

   Her yeni deneme kaydından sonra (elle, fotoğraftan, turlama koçundan ya da başka cihazdan
   eşitlenerek) en çok net kaybettiren dersleri ve konuları bulur; gelecek haftanın programını
   onların etrafında yeniden kurar (App.examPlan.build).
     • Ders ağırlığı: Puan ve Hedef'te hedef puan varsa gereken net farkı (App.goalCalc.requiredNets),
       yoksa son denemelerdeki kayıp net.
     • Konular: denemedeki konu analizi + yanlış defterindeki öğrenilmemiş kazanımlar.
     • Program boşsa ya da son kez otomatik yazıldıysa doğrudan uygulanır. Öğrenci programı elle
       düzenlediyse üzerine yazılmaz: "yeni plan hazır" önerisi olarak bekler.
   Kayıt: IndexedDB "meta" deposu, id "autoPlan"; program "schedules"/"user" (blok.auto, plan.autoPlan).
   ========================================================= */
(function () {
  const M = App.autoPlanModel;
  const { esc } = App.utils;
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  const META = "autoPlan";
  let state = null, chain = Promise.resolve(), booted = false;

  async function load() {
    const row = await App.db.get("meta", META).catch(() => null);
    state = Object.assign({ id: META, enabled: true }, row || {});
    return state;
  }
  async function saveState(patch) {
    state = Object.assign({}, state || {}, patch, { id: META });
    await App.db.put("meta", state);
  }
  const fmt = (n) => Number(n).toLocaleString(App.i18n.locale, { maximumFractionDigits: 2 });

  /** Puan ve Hedef kaydından gereken net hesabı (hedef yoksa null) */
  async function targetContext() {
    if (!App.score || !App.goalCalc) return null;
    const st = await App.db.get("meta", "scoreTarget").catch(() => null);
    const base = st ? parseFloat(String(st.base).replace(",", ".")) : NaN;
    if (!st || !(base > 0) || !App.score.TYPES[st.type]) return null;
    const avg = await App.score.averages(st.last || 3);
    const nets = { TYT: {}, AYT: {} };
    ["TYT", "AYT"].forEach((ex) => Object.keys(avg[ex]).forEach((id) => { if (avg.has && avg.has[ex][id]) nets[ex][id] = avg[ex][id]; }));
    const gap = base - App.score.placement(st.type, avg, st);
    return { st, gap, req: App.goalCalc.requiredNets(st.type, nets, gap, App.score.TYPES, App.data.exams) };
  }

  function focusFor(exams, st) {
    const has = (ty) => exams.some((e) => e && e.type === ty);
    if (st && st.type === "TYT") return "tyt";
    if (has("TYT") && has("AYT")) return "both";
    if (has("AYT")) return "ayt";
    if (has("YDT") && !has("TYT")) return "ydt";
    return "tyt";
  }

  /** Planı hesaplar (kaydetmez) */
  async function compute(exams) {
    const mistakes = await App.db.getAll("mistakes").catch(() => []);
    const tc = await targetContext();
    const focus = focusFor(exams, tc && tc.st);
    const an = App.examPlan.analyze(exams, focus);
    const labelFor = (k) => { const f = App.lessons?.find?.(k); return f ? App.L(f.outcome.title) : null; };
    const topics = M.weakTopics(an.rows, mistakes, labelFor);
    const weights = tc ? M.targetWeights(an.rows, tc.req) : null;
    const prefs = App.prefs.get("planPrefs", null) || {};
    const res = App.examPlan.build(exams, Object.assign({}, prefs, { focus, weightTargetGap: false, topics, weights: weights || undefined, weightMode: weights ? "target-score" : undefined }));
    const need = new Map(tc ? tc.req.rows.map((r) => [r.ex + ":" + r.id, r]) : []);
    const areas = res.rows.filter((r) => r.exams > 0).map((r) => ({
      key: r.key, name: r.name, lost: r.lostNets, blocks: r.blocks || 0, w: weights ? weights[r.key] || 0 : r.lostNets,
      need: need.has(r.key) ? need.get(r.key).diff : null, topics: (topics[r.key] || []).slice(0, 2).map((x) => ({ topic: x.topic, key: x.key && App.lessons?.find?.(x.key) ? x.key : null }))
    })).sort((a, b) => b.w - a.w).slice(0, 3);
    return { res, areas, target: tc ? { name: tc.st.name || "", type: tc.st.type, gap: Math.round(tc.gap * 100) / 100 } : null };
  }

  /** Programı otomatik plan olarak yazar (updatedAt = autoPlan.at → sonradan elle değişirse anlaşılır) */
  async function writePlan(blocks, sig, weekOf) {
    const plan = await App.schedule.loadPlan();
    const now = new Date().toISOString();
    await App.db.put("schedules", Object.assign({}, plan, { id: "user", blocks, updatedAt: now, autoPlan: { at: now, sig, weekOf } }));
  }

  /** Yeni deneme varsa (ya da force) planı yeniden kurar */
  function run(force, quiet) {
    chain = chain.then(() => runNow(force, quiet)).catch((e) => { console.warn("autoPlan", e); });
    return chain;
  }
  async function runNow(force, quiet) {
    if (!App.examPlan || !App.schedule) return null;
    await load();
    if (!state.enabled && !force) return null;
    // Örnek öğrencinin denemeleri kendiliğinden plan kurmaz: örnek silinince öğrencinin programında iz kalmasın
    const exams = (await App.db.getAll("exams")).filter((e) => force || !e.demo);
    const sig = M.signature(exams);
    if (!sig || (sig === state.sig && !force)) return null;
    const out = await compute(exams);
    const at = new Date().toISOString(), weekOf = M.nextMonday();
    const latest = exams.filter((e) => e.source !== "yks-archive").sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")))[0];
    const base = { sig, at, weekOf, examName: latest ? (latest.name || latest.type) : "", areas: out.areas, target: out.target, weightMode: out.res.weightMode, minutes: out.res.minutes };
    if (!out.res.ok) { await saveState(Object.assign(base, { status: "no-data", pending: null })); return state; }
    const blocks = out.res.blocks.map((b) => Object.assign({}, b, { auto: true }));
    const owner = M.ownership(await App.schedule.loadPlan());
    if (owner === "manual") {
      await saveState(Object.assign(base, { status: "pending", pending: blocks }));
      if (!quiet) App.ui?.toast(T("Denemene göre gelecek haftanın planı hazır. Programını elle düzenlediğin için Programım'dan onayla.", "Next week's plan is ready from your exam. You edited your schedule, so confirm it in My plan."));
    } else {
      await writePlan(blocks, sig, weekOf);
      await saveState(Object.assign(base, { status: "applied", pending: null }));
      if (!quiet) App.ui?.toast(T("Denemene göre gelecek haftanın programı yeniden kuruldu.", "Next week's schedule was rebuilt from your exam."));
    }
    refreshVisible();
    return state;
  }

  /** Yedekten geri yükleme ya da eşitleme: plan değişmez, yalnız başlangıç imzası güncellenir */
  function rebaseline() {
    chain = chain.then(async () => {
      await load();
      const sig = M.signature((await App.db.getAll("exams").catch(() => [])).filter((e) => !e.demo));
      if (sig !== (state.sig || "")) await saveState({ sig });          // deneme yoksa ve değişmediyse yazma yok
    }).catch(() => {});
    return chain;
  }

  async function applyPending() {
    await load();
    if (!state.pending || !state.pending.length) return false;
    await writePlan(state.pending, state.sig, state.weekOf);
    await saveState({ status: "applied", pending: null });
    refreshVisible();
    return true;
  }

  function refreshVisible() {
    const name = App.router.current().name;
    if (name === "denemeler" || name === "program" || name === "bugun") App.router.refresh();
  }

  /* ---------------- Kart (Deneme Takibi ve Programım) ---------------- */
  function cardHtml() {
    const s = state || { enabled: true };
    const toggle = '<label class="check-row autoplan__toggle"><input type="checkbox" data-autoplan-toggle' + (s.enabled ? " checked" : "") + "> <span>" +
      esc(T("Her denemeden sonra gelecek haftanın planını otomatik kur", "Rebuild next week's plan automatically after each exam")) + "</span></label>";
    let body;
    if (!s.status) {
      body = '<p class="hint">' + esc(T("Yeni bir deneme kaydettiğinde en çok net kaybettiğin dersler ve konular bulunur, gelecek haftanın programı onların etrafında kurulur. Puan ve Hedef'te hedefin varsa dersler hedefe gereken net farkına göre ağırlıklandırılır.",
        "When you save a new exam, the subjects and topics that cost you the most nets are found and next week's schedule is built around them. With a target in Score & Target, subjects are weighted by the nets you still need.")) + "</p>";
    } else if (s.status === "no-data") {
      body = '<p class="hint">' + esc(T("Son denemeden plan çıkarılamadı: ders sonuçları eksik görünüyor.", "Couldn't build a plan from the latest exam: subject results look incomplete.")) + "</p>";
    } else {
      const head = s.status === "pending"
        ? T("Programını elle düzenlediğin için üzerine yazılmadı. Yeni plan onayını bekliyor.", "You edited your schedule, so it wasn't overwritten. The new plan is waiting for you.")
        : T("Gelecek haftanın programı bu denemeye göre kuruldu.", "Next week's schedule was built from this exam.");
      body = '<p class="card__sub">' + esc((s.examName ? s.examName + " · " : "") + T("hafta başı ", "week of ") + App.utils.fmtDate(s.weekOf, true)) + "</p>" +
        '<p class="hint">' + esc(head) + "</p>" +
        (s.areas && s.areas.length ? '<ol class="autoplan__areas">' + s.areas.map((a) =>
          '<li data-autoplan-area="' + esc(a.key) + '"><b>' + esc(a.name) + "</b> <small>" + esc(fmt(a.lost) + T(" net kayıp", " nets lost") + (a.need != null && a.need > 0 ? " · " + T("hedefe +", "target +") + fmt(a.need) + " net" : "") + " · " + a.blocks + T(" blok", " blocks")) + "</small>" +
          (a.topics.length ? '<span class="autoplan__topics">' + a.topics.map((x) => x.key ? '<a href="#/konular/' + esc(encodeURIComponent(x.key)) + '">' + esc(x.topic) + "</a>" : esc(x.topic)).join(", ") + "</span>" : "") + "</li>").join("") + "</ol>" : "") +
        '<p class="hint">' + esc(s.weightMode === "target-score" && s.target ? T("Ağırlık: Puan ve Hedef'teki hedefin", "Weighted by your Score & Target goal") + (s.target.name ? " (" + s.target.name + ")" : "") + "." : T("Ağırlık: son denemelerdeki kayıp netler. Puan ve Hedef'te hedef belirlersen hedefe göre ağırlıklanır.", "Weighted by recent lost nets. Set a goal in Score & Target to weight by it.")) + "</p>";
    }
    const actions = '<div class="autoplan__actions">' +
      (s.status === "pending" ? '<button class="btn btn--primary" type="button" data-autoplan-apply>' + App.icon("check") + esc(T("Yeni planı uygula", "Apply new plan")) + "</button>" : "") +
      '<a class="btn" href="#/program/benim">' + App.icon("calendar") + esc(T("Programımı aç", "Open my plan")) + "</a>" +
      '<button class="btn btn--ghost" type="button" data-autoplan-run>' + App.icon("refresh") + esc(T("Şimdi yeniden kur", "Rebuild now")) + "</button></div>";
    return '<section class="card autoplan" data-autoplan-card data-status="' + esc(s.status || "idle") + '"><div class="card__title">' + App.icon("sparkle") +
      esc(T("Otomatik haftalık plan", "Automatic weekly plan")) + "</div>" + body + toggle + actions + "</section>";
  }

  document.addEventListener("change", async (e) => {
    const box = e.target.closest && e.target.closest("[data-autoplan-toggle]");
    if (!box) return;
    await load();
    await saveState({ enabled: box.checked });
    App.ui.toast(box.checked ? T("Otomatik haftalık plan açık.", "Automatic weekly plan on.") : T("Otomatik haftalık plan kapalı.", "Automatic weekly plan off."));
  });
  document.addEventListener("click", async (e) => {
    if (e.target.closest("[data-autoplan-apply]")) {
      const ok = await App.ui.confirm(T("Programın denemene göre hazırlanan yeni planla değiştirilsin mi?", "Replace your schedule with the new plan built from your exam?"), T("Uygula", "Apply"), true);
      if (ok && await applyPending()) App.ui.toast(T("Yeni haftalık plan uygulandı.", "New weekly plan applied."));
      return;
    }
    if (e.target.closest("[data-autoplan-run]")) {
      const st = await run(true, false);
      if (!st) App.ui.toast(T("Plan için önce bir deneme sonucu kaydet.", "Save an exam result first."));
    }
  });

  function init() {
    load().then(async () => {
      // İlk açılışta mevcut denemeler başlangıç kabul edilir: yalnız bundan sonraki denemeler planı değiştirir
      // Kapalıyken eşitlenen denemeler de başlangıç sayılır (programı o cihaz kurup eşitler)
      await rebaseline();
      booted = true;
    }).catch(() => { booted = true; });
    const later = App.utils.debounce(() => { if (booted) run(false, false); }, 900);
    App.db.on("exams", (o) => {
      if (o && (o.restore || o.fromSync)) { rebaseline(); return; }
      later();
    });
    App.db.on("meta", () => { if (booted) load().catch(() => {}); });
  }

  App.autoPlan = { init, run, rebaseline, applyPending, cardHtml, compute, load, state: () => state };
})();
