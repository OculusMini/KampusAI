/* =========================================================
   deneme-kocu.js — Deneme Sınavı Turlama Koçu (#/deneme-kocu)

   Öğrenci denemeyi kâğıtta çözer, cevaplarını burada dijital optik
   formla işaretler. Uygulama her soruda geçen süreyi, atlanıp sonra
   dönülen soruları ve hiç görülmeyen soruları kaydeder.
   Bitince cevap anahtarı (ya da doğru/yanlış sayıları) girilir ve
     • zamanın nerede kaybedildiği (zaman tuzakları),
     • kişisel turlama sınırları (ders başına "bu süreyi geçince geç"),
     • ikinci turun işe yarayıp yaramadığı,
     • tahmini net kazancı
   gösterilir. Yapay zekâ ya da internet gerekmez.

   Kayıt: "meta" deposu
     coach:active      → devam eden deneme (sayfadan çıkınca süre durur)
     coach:s:<id>      → biten denemenin tam kaydı (analiz buradan çizilir)
   İstenirse sonuç "exams" deposuna da yazılır (Deneme Takibi).
   analyze() saf bir fonksiyondur (tools/coach-prep-check.mjs sınar).
   ========================================================= */
(function () {
  const { esc, uid, round, todayISO } = App.utils;
  const CFG = App.data.exams;
  const P = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr);
  const L = (v) => (App.L ? App.L(v) : (v && (v.tr || v.en)) || String(v || ""));
  const ACTIVE = "coach:active", PREFIX = "coach:s:";
  const LETTERS = ["A", "B", "C", "D", "E"];
  const OFFICIAL_MIN = { TYT: 165, AYT: 180, YDT: 180 };
  /* Soru başına hedef süre (sn): resmî sürenin ~%85'i derslere bölünür, kalan pay kodlama ve ikinci tur içindir */
  const TARGET = {
    TYT: { turkce: 60, sosyal: 45, matematik: 90, fen: 75 },
    AYT: { matematik: 120, fizik: 105, kimya: 90, biyoloji: 75, edebiyat: 60, tarih1: 45, cografya1: 45, tarih2: 45, cografya2: 45, felsefe: 45, din: 35 },
    YDT: { ydt: 120 }
  };

  /* ---------------- Saf yardımcılar ---------------- */
  const subjectOf = (type, sid) => (CFG.types[type] ? CFG.types[type].subjects.find((s) => s.id === sid) : null);
  const targetFor = (type, sid) => (TARGET[type] && TARGET[type][sid]) || 75;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const median = (a) => {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round5 = (v) => Math.round(v / 5) * 5;
  const int = (v, max) => clamp(Math.floor(Number(v) || 0), 0, max);
  function clock(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const two = (n) => String(n).padStart(2, "0");
    return h ? h + ":" + two(m) + ":" + two(s) : m + ":" + two(s);
  }

  /** Seçilen derslere göre önerilen süre (dk): tam deneme → resmî süre */
  function defaultMinutes(type, sids) {
    const all = CFG.types[type] ? CFG.types[type].subjects.map((s) => s.id) : [];
    if (sids.length === all.length && all.every((id) => sids.includes(id))) return OFFICIAL_MIN[type] || 120;
    const sec = sum(sids.map((sid) => (subjectOf(type, sid)?.questions || 0) * targetFor(type, sid)));
    return Math.max(5, Math.ceil((sec * 1.15) / 60 / 5) * 5);
  }

  function newSession(type, sids, minutes, name) {
    const subjects = CFG.types[type].subjects.map((s) => s.id).filter((id) => sids.includes(id));
    const q = {};
    subjects.forEach((sid) => { q[sid] = Array.from({ length: subjectOf(type, sid).questions }, () => ({ t: 0, a: null, visits: 0, firstSkip: false })); });
    return {
      id: uid("coach"), v: 1, type, subjects, q,
      name: String(name || "").trim().slice(0, 80) || type + " " + P("denemesi", "practice exam", "Probeprüfung"),
      date: todayISO(), startedAt: new Date().toISOString(),
      durationSec: Math.round(clamp(Number(minutes) || OFFICIAL_MIN[type] || 120, 5, 300) * 60),
      elapsed: 0, cur: { sid: subjects[0], i: 0 }, finishedAt: null, keys: {}, counts: {}
    };
  }

  /** Cevap anahtarı: boşluk, rakam ve noktalama atılır; "-" iptal edilmiş soru demektir */
  function parseKey(raw, n) {
    const key = String(raw || "").toLocaleUpperCase("tr").replace(/[^A-E-]/g, "");
    return { key, ok: key.length === n && n > 0 };
  }

  /** Saf analiz: oturum kaydından ders ve deneme özetleri, tuzaklar, öneriler */
  function analyze(s) {
    const subjects = (s.subjects || []).map((sid) => {
      const sub = subjectOf(s.type, sid), list = (s.q && s.q[sid]) || [], n = list.length;
      const target = targetFor(s.type, sid);
      const pk = parseKey(s.keys && s.keys[sid], n), key = pk.ok ? pk.key : null;
      const items = list.map((x, i) => {
        const a = LETTERS.includes(x && x.a) ? x.a : null;
        const cancelled = !!key && key[i] === "-";
        const ok = key && !cancelled && a ? a === key[i] : null;
        return { i, t: Math.max(0, Number(x && x.t) || 0), a, ok, cancelled, seen: (x && x.visits) > 0, firstSkip: !!(x && x.firstSkip) };
      });
      let d = null, y = null;
      if (key) { d = items.filter((x) => x.ok === true).length; y = items.filter((x) => x.ok === false).length; }
      else if (s.counts && s.counts[sid] && (s.counts[sid].d !== "" || s.counts[sid].y !== "")) {
        d = int(s.counts[sid].d, n); y = int(s.counts[sid].y, n - d);
      }
      const answered = items.filter((x) => x.a).length;
      const time = sum(items.map((x) => x.t));
      const okTimes = items.filter((x) => x.ok === true).map((x) => x.t);
      const ansTimes = items.filter((x) => x.a).map((x) => x.t);
      const medOk = median(okTimes.length >= 3 ? okTimes : ansTimes);
      const trapLimit = Math.max(target * 2, target + 60);
      const traps = items.filter((x) => x.t >= trapLimit && !x.cancelled).map((x) => ({
        i: x.i, t: x.t, res: x.ok === true ? "ok" : x.ok === false ? "wrong" : x.a ? "answered" : "blank"
      }));
      const lostTraps = traps.filter((x) => x.res === "wrong" || x.res === "blank");
      const wasted = sum(lostTraps.map((x) => x.t - target));
      const returnedItems = items.filter((x) => x.firstSkip && x.a);
      const minutes = time / 60;
      const net = d == null ? null : round(CFG.calcNet(d, y), 2);
      return {
        sid, name: sub ? L(sub.short || sub.name) : sid, q: n, target, hasKey: !!key, hasResult: d != null,
        d, y, b: d == null ? null : n - d - y, net, answered, blank: n - answered, time,
        avg: answered ? sum(ansTimes) / answered : 0, medOk, trapLimit, traps, lostTraps: lostTraps.length, wasted,
        costly: traps.filter((x) => x.res === "ok").length,
        untouched: items.filter((x) => !x.seen).length,
        firstSkips: items.filter((x) => x.firstSkip).length,
        returned: returnedItems.length, returnedOk: returnedItems.filter((x) => x.ok === true).length,
        cut: round5(clamp(medOk ? medOk * 1.6 : target * 1.5, target * 1.2, target * 2)),
        perMin: minutes > 0.5 ? (net != null ? net : answered) / minutes : null,
        items
      };
    });
    const tot = (k) => sum(subjects.map((x) => Number(x[k]) || 0));
    const withResult = subjects.filter((x) => x.hasResult);
    const total = {
      q: tot("q"), answered: tot("answered"), blank: tot("blank"), time: tot("time"), wasted: tot("wasted"),
      traps: tot("lostTraps"), costly: tot("costly"), untouched: tot("untouched"), firstSkips: tot("firstSkips"),
      returned: tot("returned"), returnedOk: tot("returnedOk"),
      net: withResult.length ? round(sum(withResult.map((x) => x.net)), 2) : null,
      d: withResult.length ? sum(withResult.map((x) => x.d)) : null,
      y: withResult.length ? sum(withResult.map((x) => x.y)) : null
    };
    // Tahmini kazanç: tuzakta yanan süre boş kalan sorulara, kendi doğru hızın ve isabetinle harcansaydı
    let estimate = null;
    if (withResult.length && total.wasted > 0) {
      const okT = [].concat(...subjects.map((x) => x.items.filter((it) => it.ok === true).map((it) => it.t)));
      const pace = Math.max(30, okT.length ? sum(okT) / okT.length : sum(subjects.map((x) => x.target)) / subjects.length);
      const extra = Math.min(total.blank, Math.floor(total.wasted / pace));
      const acc = total.d + total.y > 0 ? total.d / (total.d + total.y) : 0;
      estimate = { questions: extra, net: Math.max(0, round(extra * (acc - (1 - acc) / 4), 1)) };
    }
    const keyed = subjects.some((x) => x.hasKey);
    return { subjects, total, estimate, keyed, tips: tips(subjects, total, keyed), usedSec: Math.min(s.elapsed || 0, s.durationSec || 0), durationSec: s.durationSec || 0 };
  }

  function tips(subjects, total, keyed) {
    const out = [];
    const min = (sec) => Math.max(1, Math.round(sec / 60));
    if (total.wasted >= 90) out.push(["warn", P(
      "Zaman tuzaklarında yaklaşık " + min(total.wasted) + " dk kaybettin: " + total.traps + " soruya hedefin iki katından fazla süre verdin ve sonunda yanlış yaptın ya da boş bıraktın. Bunlar 1. turda işaretlenip geçilmeliydi.",
      "You lost about " + min(total.wasted) + " min in time traps: " + total.traps + " questions took more than twice your target and still ended wrong or blank. Mark and skip these in the first round.", "Du hast in Zeitfallen etwa " + min(total.wasted) + " Min. verloren: " + total.traps + " Fragen dauerten mehr als doppelt so lange wie das Ziel und endeten trotzdem falsch oder leer. Diese hätten in Runde eins markiert und übersprungen werden sollen.")]);
    if (total.untouched > 0) out.push(["warn", P(
      "Süre yetmedi: " + total.untouched + " soruyu hiç göremedin. Turlama yaparsan kolay sorular sona kalmaz.",
      "You ran out of time: " + total.untouched + " questions were never seen. Rounds keep easy questions from being left to the end.", "Die Zeit hat nicht gereicht: " + total.untouched + " Fragen hast du nie gesehen. Mit Runden bleiben leichte Fragen nicht bis zum Schluss liegen.")]);
    if (total.firstSkips === 0 && total.traps + total.costly > 0) out.push(["info", P(
      "Hiç soru atlamadın. Zorlandığın soruda \"Atla\" deyip ilerle; ikinci turda geri dönersin.",
      "You never skipped. Press \"Skip\" when a question drags on and come back in the second round.")]);
    if (total.returned > 0 && keyed) {
      const rate = total.returnedOk / total.returned;
      out.push(rate >= 0.5
        ? ["good", P("İkinci turda döndüğün " + total.returned + " sorunun " + total.returnedOk + " tanesini doğru yaptın: turlama sende işe yarıyor.",
          "You got " + total.returnedOk + " of the " + total.returned + " questions you came back to right: rounds work for you.", "Von den " + total.returned + " Fragen, zu denen du zurückgekehrt bist, hast du " + total.returnedOk + " richtig gelöst: Die Rundenstrategie funktioniert bei dir.")]
        : ["info", P("İkinci turda döndüğün " + total.returned + " sorudan yalnızca " + total.returnedOk + " doğru. İkinci turda emin olmadığını boş bırakmak netini koruyabilir.",
          "Only " + total.returnedOk + " of the " + total.returned + " questions you came back to were right. Leaving unsure ones blank in round two may protect your net.", "Von den " + total.returned + " Fragen, zu denen du zurückgekehrt bist, waren nur " + total.returnedOk + " richtig. Unsichere Fragen in Runde zwei leer zu lassen, kann deinen Netto-Wert schützen.")]);
    }
    if (total.costly >= 2) out.push(["info", P(
      total.costly + " soruyu doğru yaptın ama çok pahalıya: her biri hedefin iki katından uzun sürdü. Bu süre başka kolay sorulara yetebilirdi.",
      total.costly + " questions were right but expensive: each took over twice the target. That time could have covered easier questions.", total.costly + " Fragen waren richtig, aber teuer: Jede dauerte mehr als doppelt so lange wie das Ziel. Diese Zeit hätte für andere leichte Fragen gereicht.")]);
    const ranked = subjects.filter((x) => x.perMin != null && x.time > 120).sort((a, b) => b.perMin - a.perMin);
    if (ranked.length >= 2 && ranked.some((x) => x.hasResult)) out.push(["info", P(
      "Dakika başına en çok net getirdiğin ders " + ranked[0].name + ", en az getirdiğin " + ranked[ranked.length - 1].name + ". Sıkıştığında önce verimli olduğun derse dön.",
      "Your most net per minute came from " + ranked[0].name + ", the least from " + ranked[ranked.length - 1].name + ". When pressed for time, go back to your efficient subject first.", "Die meisten Netto-Punkte pro Minute brachte dir " + ranked[0].name + ", die wenigsten " + ranked[ranked.length - 1].name + ". Wenn es knapp wird, geh zuerst zu dem Fach zurück, in dem du effizient bist.")]);
    if (!out.length) out.push(["good", P("Süreni dengeli kullandın; zaman tuzağına düşen soru yok.", "You used your time evenly; no time traps.")]);
    return out;
  }

  /* ---------------- Kayıt ---------------- */
  const loadActive = async () => { const r = await App.db.get("meta", ACTIVE).catch(() => null); return r && r.session && r.session.q ? r.session : null; };
  const saveActive = (s) => App.db.put("meta", { id: ACTIVE, kind: "coach-active", session: s });
  const clearActive = () => App.db.remove("meta", ACTIVE).catch(() => {});
  async function history() {
    const rows = await App.db.getAll("meta").catch(() => []);
    return rows.filter((r) => r && typeof r.id === "string" && r.id.indexOf(PREFIX) === 0 && r.session && r.session.q)
      .map((r) => r.session).sort((a, b) => String(b.finishedAt || "").localeCompare(String(a.finishedAt || "")));
  }

  /* ---------------- Ortak parçalar ---------------- */
  const head = (title, sub, actions) => '<div class="page-head"><div><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>" +
    (actions ? '<div class="page-head__actions">' + actions + "</div>" : "") + "</div>";
  const stat = (label, value, sub) => '<div class="stat"><div class="stat__label">' + esc(label) + '</div><div class="stat__value">' + value + '</div><div class="stat__sub">' + (sub || "&nbsp;") + "</div></div>";

  /* ---------------- Başlangıç ---------------- */
  async function renderHome(view, alive) {
    const [active, past] = await Promise.all([loadActive(), history()]);
    if (!alive()) return;
    let type = CFG.types[App.prefs.get("coachType", "TYT")] ? App.prefs.get("coachType", "TYT") : "TYT";
    const resume = active ? '<div class="card dk-resume"><div><div class="card__title">' + esc(active.finishedAt ? P("Cevap anahtarı bekleyen deneme", "Exam waiting for its answer key") : P("Devam eden deneme", "Exam in progress")) + "</div>" +
      '<p class="card__sub">' + esc(active.name) + " · " + esc(active.finishedAt ? P("süre bitti", "finished") : clock(active.durationSec - active.elapsed) + " " + P("kaldı", "left")) + "</p></div>" +
      '<div class="dk-resume__act"><a class="btn btn--primary" href="#/deneme-kocu/coz">' + App.icon("play") + esc(active.finishedAt ? P("Anahtarı gir", "Enter key") : P("Devam et", "Resume")) + "</a>" +
      '<button class="btn btn--ghost btn--danger" type="button" data-dk-drop>' + App.icon("trash") + esc(P("Vazgeç", "Discard")) + "</button></div></div>" : "";
    view.innerHTML = '<div class="page dk">' +
      head(P("Deneme Turlama Koçu", "Exam Round Coach"), P("Denemeyi kâğıtta çöz, cevaplarını burada işaretle. Her soruya harcadığın süre ölçülür; bitince zamanı nerede kaybettiğini ve sana uygun turlama stratejisini görürsün.",
        "Solve the exam on paper and mark your answers here. Time per question is measured; afterwards you see where time was lost and a round strategy that fits you."),
        '<a class="btn" href="#/denemeler">' + App.icon("chart") + esc(P("Deneme Takibi", "Exam tracking")) + "</a>") +
      resume +
      '<form class="card dk-start" data-dk-start' + (active ? " hidden" : "") + '><div class="card__title">' + esc(P("Yeni deneme başlat", "Start a new exam")) + "</div>" +
        '<div class="tabs dk-types" role="tablist">' + Object.keys(CFG.types).map((ty) => '<button class="tab" type="button" role="tab" data-dk-type="' + ty + '">' + ty + "</button>").join("") + "</div>" +
        '<fieldset class="dk-subjects"><legend class="field__label">' + esc(P("Testler", "Tests")) + '</legend><div data-dk-subjects></div></fieldset>' +
        '<div class="form-row"><label class="field"><span class="field__label">' + esc(P("Süre (dakika)", "Time (minutes)")) + '</span><input class="input" type="number" inputmode="numeric" min="5" max="300" step="5" name="minutes"></label>' +
        '<label class="field"><span class="field__label">' + esc(P("Deneme adı (isteğe bağlı)", "Exam name (optional)")) + '</span><input class="input" name="name" maxlength="80" autocomplete="off"></label></div>' +
        '<p class="hint">' + esc(P("Çözerken: A–E ile işaretle, zorlandığın soruda \"Atla\" de. Sayfadan çıkarsan süre durur, kaldığın yerden devam edersin.",
          "While solving: mark with A–E and press \"Skip\" on hard questions. Leaving the page pauses the clock; you can resume later.")) + "</p>" +
        '<div class="form-actions" style="justify-content:flex-start"><button class="btn btn--primary" type="submit">' + App.icon("play") + esc(P("Başlat", "Start")) + "</button></div></form>" +
      '<h2 class="section-title">' + esc(P("Geçmiş analizler", "Past analyses")) + "</h2>" +
      (past.length ? '<ul class="dk-history">' + past.map((s) => {
        const a = analyze(s);
        return '<li><a class="dk-history__row" href="#/deneme-kocu/analiz/' + encodeURIComponent(s.id) + '"><span class="dk-history__name">' + esc(s.name) + '</span><span class="hint">' + esc(App.utils.fmtDate(s.date, true)) + " · " + esc(clock(a.usedSec)) +
          (a.total.net != null ? " · " + esc(P("net", "net")) + " " + esc(App.utils.fmtNum(a.total.net)) : "") +
          (a.total.wasted >= 60 ? " · " + esc(P("tuzakta", "lost") + " " + Math.round(a.total.wasted / 60) + " " + P("dk", "min")) : "") + "</span>" + App.icon("chevron") + "</a></li>";
      }).join("") + "</ul>"
        : '<p class="hint">' + esc(P("Henüz bu araçla çözülmüş deneme yok.", "No exams solved with the coach yet.")) + "</p>") +
    "</div>";
    const form = view.querySelector("[data-dk-start]");
    const box = view.querySelector("[data-dk-subjects]");
    const chosen = () => Array.from(box.querySelectorAll("input:checked")).map((i) => i.value);
    const syncMinutes = () => { const s = chosen(); form.minutes.value = s.length ? defaultMinutes(type, s) : ""; };
    const paintType = () => {
      view.querySelectorAll("[data-dk-type]").forEach((b) => { const on = b.dataset.dkType === type; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on); });
      const saved = App.prefs.get("coachSubjects:" + type, null);
      box.innerHTML = CFG.types[type].subjects.map((s) => '<label class="check-row"><input type="checkbox" value="' + s.id + '"' + (!saved || saved.includes(s.id) ? " checked" : "") + "><span>" + esc(L(s.name)) + ' <small class="hint">' + s.questions + " " + esc(P("soru", "q")) + "</small></span></label>").join("");
      syncMinutes();
    };
    paintType();
    const onClick = async (e) => {
      const tb = e.target.closest("[data-dk-type]");
      if (tb) { type = tb.dataset.dkType; paintType(); return; }
      if (e.target.closest("[data-dk-drop]")) {
        if (!(await App.ui.confirm(P("Devam eden deneme silinsin mi? İşaretlerin ve süre kayıtların kaybolur.", "Discard the exam in progress? Your marks and timings will be lost."), P("Sil", "Discard"), true))) return;
        await clearActive();
        if (alive()) App.router.refresh();
      }
    };
    view.addEventListener("click", onClick);
    box.addEventListener("change", syncMinutes);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const s = chosen();
      if (!s.length) { App.ui.toast(P("En az bir test seç.", "Choose at least one test."), "error"); return; }
      App.prefs.set("coachType", type);
      App.prefs.set("coachSubjects:" + type, s);
      await saveActive(newSession(type, s, form.minutes.value, form.name.value));
      App.router.go("deneme-kocu/coz");
    });
    return () => view.removeEventListener("click", onClick);
  }

  /* ---------------- Çözüm ekranı ---------------- */
  function renderLive(view, s, alive) {
    let enterAt = Date.now(), timer = null, ticks = 0, advance = null, done = false;
    if (!s.cur || !s.q[s.cur.sid] || !s.q[s.cur.sid][s.cur.i]) s.cur = { sid: s.subjects[0], i: 0 };
    const cell = () => s.q[s.cur.sid][s.cur.i];
    if (!cell().visits) cell().visits = 1;
    const flush = () => {
      const now = Date.now(), dt = Math.max(0, Math.min(60, (now - enterAt) / 1000));   // uyuyan cihazda tek adımda en çok 60 sn
      enterAt = now;
      cell().t += dt; s.elapsed += dt;
    };
    const save = () => saveActive(s).catch(() => {});
    const left = () => Math.max(0, s.durationSec - s.elapsed);

    view.innerHTML = '<div class="page dk dk--live">' +
      '<div class="dk-bar"><div class="dk-bar__clock" aria-live="off"><span class="hint">' + esc(P("Kalan süre", "Time left")) + '</span><b data-dk-left></b></div>' +
        '<div class="dk-bar__name">' + esc(s.name) + "</div>" +
        '<button class="btn btn--primary" type="button" data-dk-finish>' + App.icon("check") + esc(P("Bitir", "Finish")) + "</button></div>" +
      '<div class="dk-tabs" role="tablist" aria-label="' + esc(P("Testler", "Tests")) + '">' + s.subjects.map((sid) => '<button class="tab" type="button" role="tab" data-dk-sub="' + sid + '"></button>').join("") + "</div>" +
      '<section class="card dk-q" aria-live="polite">' +
        '<div class="dk-q__head"><div class="dk-q__title" data-dk-title></div><div class="dk-q__time"><span data-dk-qtime></span><small class="hint" data-dk-target></small></div></div>' +
        '<p class="dk-q__hint" data-dk-hint hidden></p>' +
        '<div class="dk-opts" role="group" aria-label="' + esc(P("Cevabın", "Your answer")) + '">' + LETTERS.map((l) => '<button class="dk-opt" type="button" data-dk-ans="' + l + '" aria-pressed="false">' + l + "</button>").join("") + "</div>" +
        '<div class="dk-q__nav"><button class="btn" type="button" data-dk-prev>' + App.icon("chevronL") + esc(P("Önceki", "Previous")) + "</button>" +
          '<button class="btn dk-skip" type="button" data-dk-skip>' + App.icon("flag") + esc(P("Atla, sonra dön", "Skip for now")) + "</button>" +
          '<button class="btn" type="button" data-dk-next>' + esc(P("Sonraki", "Next")) + App.icon("chevron") + "</button></div>" +
      "</section>" +
      '<div class="dk-grid" data-dk-grid></div>' +
      '<div class="dk-legend hint"><span><i class="is-ans"></i>' + esc(P("İşaretli", "Marked")) + '</span><span><i class="is-skip"></i>' + esc(P("Atlandı", "Skipped")) + '</span><span><i></i>' + esc(P("Görülmedi", "Not seen")) + "</span></div>" +
      '<p class="hint dk-keys">' + esc(P("Klavye: A–E işaretle · ← → gez · S atla", "Keyboard: A–E mark · ← → move · S skip")) + "</p>" +
    "</div>";
    const $ = (sel) => view.querySelector(sel);

    function paintTabs() {
      view.querySelectorAll("[data-dk-sub]").forEach((b) => {
        const sid = b.dataset.dkSub, list = s.q[sid], on = sid === s.cur.sid;
        b.textContent = L(subjectOf(s.type, sid).short || subjectOf(s.type, sid).name) + " " + list.filter((x) => x.a).length + "/" + list.length;
        b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on);
      });
    }
    function paintGrid() {
      const list = s.q[s.cur.sid];
      $("[data-dk-grid]").innerHTML = list.map((x, i) => '<button type="button" class="dk-cell' + (x.a ? " is-ans" : x.skip ? " is-skip" : "") + (i === s.cur.i ? " is-cur" : "") +
        '" data-dk-go="' + i + '" aria-label="' + esc(P("Soru", "Question") + " " + (i + 1) + (x.a ? ": " + x.a : "")) + '"' + (i === s.cur.i ? ' aria-current="true"' : "") + ">" + (i + 1) + (x.a ? "<small>" + x.a + "</small>" : "") + "</button>").join("");
    }
    function paintTime() {
      const c = cell(), target = targetFor(s.type, s.cur.sid), lim = Math.max(target * 2, target + 60);
      $("[data-dk-left]").textContent = clock(left());
      $("[data-dk-left]").classList.toggle("is-low", left() <= 600);
      $("[data-dk-qtime]").textContent = clock(c.t);
      const q = $(".dk-q");
      q.classList.toggle("is-slow", c.t >= target * 1.5 && !c.a);
      q.classList.toggle("is-trap", c.t >= lim && !c.a);
      const hint = $("[data-dk-hint]");
      const show = c.t >= target * 1.5 && !c.a;
      hint.hidden = !show;
      if (show) hint.textContent = c.t >= lim
        ? P("Bu soru zaman tuzağına dönüyor. İşaretle ve geç; ikinci turda dönersin.", "This is turning into a time trap. Mark it and move on; come back in round two.")
        : P("Hedef süreyi geçtin. Çözüm yolu net değilse atlamayı düşün.", "You passed the target time. If the path isn't clear, consider skipping.");
    }
    function paintQuestion() {
      const sub = subjectOf(s.type, s.cur.sid);
      $("[data-dk-title]").textContent = L(sub.short || sub.name) + " · " + P("Soru", "Question") + " " + (s.cur.i + 1) + " / " + s.q[s.cur.sid].length;
      $("[data-dk-target]").textContent = " / " + P("hedef", "target") + " " + clock(targetFor(s.type, s.cur.sid));
      view.querySelectorAll("[data-dk-ans]").forEach((b) => { const on = cell().a === b.dataset.dkAns; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
      paintTabs(); paintGrid(); paintTime();
    }
    function go(sid, i) {
      if (done || !s.q[sid] || !s.q[sid][i]) return;
      clearTimeout(advance);
      flush();
      s.cur = { sid, i };
      cell().visits = (cell().visits || 0) + 1;
      paintQuestion();
      save();
    }
    function step(dir) {
      const si = s.subjects.indexOf(s.cur.sid), n = s.q[s.cur.sid].length;
      if (dir > 0 && s.cur.i + 1 < n) return go(s.cur.sid, s.cur.i + 1);
      if (dir < 0 && s.cur.i > 0) return go(s.cur.sid, s.cur.i - 1);
      const nsid = s.subjects[si + dir];
      if (nsid) return go(nsid, dir > 0 ? 0 : s.q[nsid].length - 1);
      if (dir > 0) {
        const skipped = s.subjects.reduce((a, sid) => a + s.q[sid].filter((x) => !x.a).length, 0);
        App.ui.toast(skipped ? P("Son soru. " + skipped + " işaretsiz soruya dönebilir ya da bitirebilirsin.", "Last question. Go back to " + skipped + " unmarked questions or finish.", "Letzte Frage. Kehre zu " + skipped + " unmarkierten Fragen zurück oder beende.") : P("Tüm sorular işaretli. Bitirebilirsin.", "Every question is marked. You can finish."));
      }
    }
    function answer(l) {
      if (done) return;
      const c = cell(), fresh = c.a !== l;
      c.a = fresh ? l : null;
      if (c.a) c.skip = false;
      paintQuestion();
      save();
      clearTimeout(advance);
      if (fresh) advance = setTimeout(() => step(1), 260);
    }
    function skip() {
      const c = cell();
      if (!c.a) { c.skip = true; if (c.visits <= 1) c.firstSkip = true; }
      step(1);
    }
    async function finish(auto) {
      if (done) return;
      if (!auto) {
        const open = s.subjects.reduce((a, sid) => a + s.q[sid].filter((x) => !x.a).length, 0);
        const ok = await App.ui.confirm(open ? P("Denemeyi bitirmek istiyor musun? " + open + " soru işaretsiz.", "Finish the exam? " + open + " questions are unmarked.", "Probeprüfung beenden? " + open + " Fragen sind unmarkiert.") : P("Denemeyi bitirmek istiyor musun?", "Finish the exam?"), P("Bitir", "Finish"));
        if (!ok || done || !alive()) return;
      }
      done = true;
      detach();
      flush();
      s.finishedAt = new Date().toISOString();
      await save();
      if (auto) App.ui.toast(P("Süre doldu. Şimdi cevap anahtarını gir.", "Time is up. Now enter the answer key."));
      if (alive()) renderKey(view, s, alive);
    }

    const onClick = (e) => {
      const a = e.target.closest("[data-dk-ans]"); if (a) return answer(a.dataset.dkAns);
      const g = e.target.closest("[data-dk-go]"); if (g) return go(s.cur.sid, Number(g.dataset.dkGo));
      const t = e.target.closest("[data-dk-sub]"); if (t) { const list = s.q[t.dataset.dkSub]; const first = list.findIndex((x) => !x.a); return go(t.dataset.dkSub, first < 0 ? 0 : first); }
      if (e.target.closest("[data-dk-next]")) return step(1);
      if (e.target.closest("[data-dk-prev]")) return step(-1);
      if (e.target.closest("[data-dk-skip]")) return skip();
      if (e.target.closest("[data-dk-finish]")) return finish(false);
    };
    const onKey = (e) => {
      if (done || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]") || document.querySelector(".modal-backdrop, .modal[open], dialog[open]")) return;
      const k = e.key.toUpperCase();
      if (LETTERS.includes(k)) { e.preventDefault(); answer(k); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (k === "S") { e.preventDefault(); skip(); }
    };
    const detach = () => {
      clearInterval(timer); clearTimeout(advance);
      document.removeEventListener("keydown", onKey);
      view.removeEventListener("click", onClick);
    };
    view.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    timer = setInterval(() => {
      if (done) return;
      flush();
      if (left() <= 0) { finish(true); return; }
      paintTime();
      if (++ticks % 5 === 0) { paintTabs(); save(); }
    }, 1000);
    paintQuestion();
    save();
    return () => {
      detach();
      if (!done) { flush(); save(); }
      done = true;
    };
  }

  /* ---------------- Cevap anahtarı ---------------- */
  function renderKey(view, s, alive) {
    view.innerHTML = '<div class="page page--narrow dk">' +
      head(P("Cevap anahtarı", "Answer key"), P("Her test için anahtarı harf harf yaz (ör. ABCDE…). İptal edilen soruya \"-\" yaz. Anahtarın yoksa doğru ve yanlış sayılarını gir; o zaman yalnızca süre analizi yapılır.",
        "Type each test's key letter by letter (e.g. ABCDE…). Use \"-\" for a cancelled question. Without a key, enter your correct and wrong counts; then only the timing analysis is done.")) +
      '<form class="dk-keyform" data-dk-keyform novalidate>' + s.subjects.map((sid) => {
        const sub = subjectOf(s.type, sid), n = s.q[sid].length, marked = s.q[sid].map((x) => x.a || "·").join("");
        const c = (s.counts && s.counts[sid]) || {};
        return '<fieldset class="card dk-keyrow" data-sid="' + sid + '"><legend class="card__title">' + esc(L(sub.name)) + ' <small class="hint">' + n + " " + esc(P("soru", "q")) + "</small></legend>" +
          '<p class="dk-mine hint"><b>' + esc(P("Senin işaretlerin:", "Your marks:")) + '</b> <span class="dk-mono">' + esc(marked) + "</span></p>" +
          '<label class="field"><span class="field__label">' + esc(P("Cevap anahtarı", "Answer key")) + ' <span class="hint" data-dk-count></span></span>' +
          '<input class="input dk-mono" name="key_' + sid + '" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc((s.keys && s.keys[sid]) || "") + '"></label>' +
          '<div class="form-row dk-counts"><label class="field"><span class="field__label">' + esc(P("ya da doğru sayısı", "or correct count")) + '</span><input class="input" type="number" inputmode="numeric" min="0" max="' + n + '" name="d_' + sid + '" value="' + esc(c.d != null ? c.d : "") + '"></label>' +
          '<label class="field"><span class="field__label">' + esc(P("yanlış sayısı", "wrong count")) + '</span><input class="input" type="number" inputmode="numeric" min="0" max="' + n + '" name="y_' + sid + '" value="' + esc(c.y != null ? c.y : "") + '"></label></div></fieldset>';
      }).join("") +
      '<label class="check-row"><input type="checkbox" name="toExams" checked><span>' + esc(P("Sonucu Deneme Takibi'ne de kaydet", "Also save the result to Exam tracking")) + "</span></label>" +
      '<p class="form-error" data-dk-err hidden></p>' +
      '<div class="form-actions"><button class="btn btn--primary" type="submit">' + App.icon("chart") + esc(P("Analizi göster", "Show analysis")) + "</button></div></form></div>";
    const form = view.querySelector("[data-dk-keyform]");
    const read = () => {
      const keys = {}, counts = {}, errors = [];
      s.subjects.forEach((sid) => {
        const n = s.q[sid].length, name = L(subjectOf(s.type, sid).short || subjectOf(s.type, sid).name);
        const raw = form["key_" + sid].value, pk = parseKey(raw, n);
        const row = form.querySelector('[data-sid="' + sid + '"]');
        row.querySelector("[data-dk-count]").textContent = pk.key.length ? "(" + pk.key.length + "/" + n + ")" : "";
        const dv = form["d_" + sid].value, yv = form["y_" + sid].value;
        if (pk.key.length) {
          if (pk.ok) keys[sid] = pk.key;
          else errors.push(name + ": " + P("anahtar " + n + " harf olmalı (" + pk.key.length + " girildi)", "key must have " + n + " letters (" + pk.key.length + " given)", "Der Schlüssel muss " + n + " Buchstaben haben (" + pk.key.length + " eingegeben)"));
        } else if (dv !== "" || yv !== "") {
          const d = Number(dv) || 0, y = Number(yv) || 0;
          if (d < 0 || y < 0 || d + y > n || !Number.isInteger(d) || !Number.isInteger(y)) errors.push(name + ": " + P("doğru + yanlış en çok " + n + " olabilir", "correct + wrong can be at most " + n, "richtig + falsch darf höchstens " + n + " sein"));
          else counts[sid] = { d, y };
        }
        form["d_" + sid].disabled = form["y_" + sid].disabled = pk.ok;
      });
      return { keys, counts, errors };
    };
    form.addEventListener("input", () => { const r = read(); const err = view.querySelector("[data-dk-err]"); err.hidden = !r.errors.length; err.textContent = r.errors.join(" · "); });
    read();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const r = read();
      if (r.errors.length) { const err = view.querySelector("[data-dk-err]"); err.hidden = false; err.textContent = r.errors.join(" · "); return; }
      s.keys = r.keys; s.counts = r.counts;
      const a = analyze(s);
      const results = {};
      a.subjects.filter((x) => x.hasResult).forEach((x) => { results[x.sid] = { d: x.d, y: x.y }; });
      try {
        if (form.toExams.checked && Object.keys(results).length) {
          const now = new Date().toISOString(), id = s.examId || uid("exam");
          await App.db.put("exams", { id, type: s.type, name: s.name, date: s.date, results, source: "coach", createdAt: now, updatedAt: now });
          s.examId = id;
        }
        await App.db.put("meta", { id: PREFIX + s.id, kind: "coach", session: s });
        await clearActive();
      } catch (err) {
        App.ui.toast(P("Kayıt tamamlanamadı. Depolama alanını kontrol edip tekrar dene.", "Could not save. Check available storage and retry."), "error");
        return;
      }
      if (alive()) App.router.go("deneme-kocu/analiz/" + encodeURIComponent(s.id));
    });
  }

  /* ---------------- Analiz ---------------- */
  function strip(x) {
    const W = 12, H = 64, gap = 2, n = x.items.length, top = x.target * 3;
    const w = n * (W + gap), ty = H - (x.target / top) * H;
    const color = (it) => it.ok === true ? "var(--good)" : it.ok === false ? "var(--bad)" : it.a ? "var(--accent)" : "var(--muted)";
    return '<svg class="dk-strip" viewBox="0 0 ' + w + " " + (H + 14) + '" preserveAspectRatio="none" role="img" aria-label="' + esc(P(x.name + " soru süreleri", x.name + " time per question", x.name + ": Zeit pro Frage")) + '">' +
      x.items.map((it, i) => {
        const h = Math.max(2, (Math.min(it.t, top) / top) * H);
        return '<rect x="' + i * (W + gap) + '" y="' + (H - h) + '" width="' + W + '" height="' + h + '" rx="2" fill="' + color(it) + '"' + (it.t >= x.trapLimit ? ' class="is-trap"' : "") + "><title>" +
          esc(P("Soru", "Q") + " " + (i + 1) + " · " + clock(it.t) + (it.a ? " · " + it.a : "")) + "</title></rect>" +
          ((i + 1) % 5 === 0 ? '<text x="' + (i * (W + gap) + W / 2) + '" y="' + (H + 12) + '" text-anchor="middle">' + (i + 1) + "</text>" : "");
      }).join("") +
      '<line x1="0" x2="' + w + '" y1="' + ty + '" y2="' + ty + '" class="dk-strip__target"/></svg>';
  }

  async function renderAnalysis(view, id, alive) {
    const rec = await App.db.get("meta", PREFIX + id).catch(() => null);
    if (!alive()) return;
    if (!rec || !rec.session) {
      view.innerHTML = '<div class="page">' + App.ui.empty("chart", P("Analiz bulunamadı", "Analysis not found"), P("Bu deneme kaydı silinmiş olabilir.", "This exam record may have been removed."),
        '<a class="btn btn--primary" href="#/deneme-kocu">' + esc(P("Turlama Koçu", "Round Coach")) + "</a>") + "</div>";
      return;
    }
    const s = rec.session, a = analyze(s), t = a.total;
    const resLabel = { ok: P("doğru", "right"), wrong: P("yanlış", "wrong"), blank: P("boş", "blank"), answered: P("işaretli", "marked") };
    view.innerHTML = '<div class="page dk dk--analysis">' +
      head(s.name, s.type + " · " + App.utils.fmtDate(s.date, true), '<a class="btn" href="#/deneme-kocu">' + App.icon("chevronL") + esc(P("Turlama Koçu", "Round Coach")) + "</a>" +
        (s.examId ? '<a class="btn" href="#/denemeler">' + App.icon("chart") + esc(P("Deneme Takibi", "Exam tracking")) + "</a>" : "")) +
      '<div class="grid grid--4 dk-stats">' +
        stat(P("Toplam net", "Total net"), t.net == null ? "—" : esc(App.utils.fmtNum(t.net)), t.d == null ? esc(P("anahtar girilmedi", "no key entered")) : esc(t.d + P(" D · ", " R · ") + t.y + P(" Y · ", " W · ") + (t.q - t.d - t.y) + P(" B", " B"))) +
        stat(P("Kullanılan süre", "Time used"), esc(clock(a.usedSec)), esc(P("toplam ", "of ") + clock(a.durationSec))) +
        stat(P("Zaman tuzağı", "Time traps"), String(t.traps), t.wasted ? esc(P("~" + Math.round(t.wasted / 60) + " dk kayıp", "~" + Math.round(t.wasted / 60) + " min lost", "~" + Math.round(t.wasted / 60) + " Min. verloren")) : "") +
        stat(P("Tahmini kazanç", "Possible gain"), a.estimate && a.estimate.net > 0 ? "+" + esc(App.utils.fmtNum(a.estimate.net)) : "—",
          a.estimate && a.estimate.net > 0 ? esc(P("turlamayla ~" + a.estimate.questions + " soru daha", "~" + a.estimate.questions + " more questions with rounds", "~" + a.estimate.questions + " Fragen mehr mit Runden")) : esc(P("net", "net"))) +
      "</div>" +
      '<section class="card dk-tips"><h2 class="card__title">' + esc(P("Koçun önerileri", "Coach's advice")) + "</h2><ul>" +
        a.tips.map(([kind, text]) => '<li class="dk-tip dk-tip--' + kind + '">' + App.icon(kind === "good" ? "checkCircle" : kind === "warn" ? "flag" : "lightbulb") + "<span>" + esc(text) + "</span></li>").join("") +
        '<li class="dk-tip dk-tip--plan">' + App.icon("timer") + "<span>" + esc(P("Kişisel turlama sınırların (1. turda bu süreyi geçen soruyu işaretle ve geç): ", "Your personal round limits (in round one, mark and skip a question past this time): ")) +
          a.subjects.map((x) => "<b>" + esc(x.name) + "</b> " + esc(clock(x.cut))).join(" · ") + "</span></li>" +
      "</ul>" + (a.estimate ? '<p class="hint">' + esc(P("Tahmini kazanç; tuzakta yanan sürenin, kendi doğru çözme hızın ve isabet oranınla boş kalan sorulara harcandığı varsayımıyla hesaplanır.",
        "The possible gain assumes the time lost in traps had gone to blank questions at your own solving pace and accuracy.")) + "</p>" : "") + "</section>" +
      '<h2 class="section-title">' + esc(P("Test test süre dağılımı", "Time by test")) + "</h2>" +
      a.subjects.map((x) => '<section class="card dk-sub">' +
        '<div class="dk-sub__head"><h3 class="card__title">' + esc(x.name) + "</h3><span class=\"hint\">" +
          esc(clock(x.time) + " · " + P("ortalama ", "avg ") + clock(x.avg) + " / " + P("hedef ", "target ") + clock(x.target) +
            (x.hasResult ? " · " + x.d + P(" D ", " R ") + x.y + P(" Y ", " W ") + x.b + P(" B · net ", " B · net ") + App.utils.fmtNum(x.net) : "") +
            (x.untouched ? " · " + x.untouched + P(" soru görülmedi", " not seen") : "")) + "</span></div>" +
        '<div class="dk-strip-wrap">' + strip(x) + "</div>" +
        '<p class="hint dk-strip-legend"><span><i style="background:var(--good)"></i>' + esc(P("doğru", "right")) + '</span><span><i style="background:var(--bad)"></i>' + esc(P("yanlış", "wrong")) + '</span><span><i style="background:var(--accent)"></i>' + esc(P("işaretli", "marked")) + '</span><span><i style="background:var(--muted)"></i>' + esc(P("boş", "blank")) + "</span><span>— " + esc(P("hedef süre", "target time")) + "</span></p>" +
        (x.traps.length ? '<p class="dk-traps"><b>' + esc(P("Zaman tuzakları: ", "Time traps: ")) + "</b>" + x.traps.map((tr) => esc(P("Soru ", "Q") + (tr.i + 1) + " (" + clock(tr.t) + ", " + resLabel[tr.res] + ")")).join(", ") + "</p>" : "") +
        (x.firstSkips ? '<p class="hint">' + esc(P("İlk görüşte atlanan: " + x.firstSkips + " · sonra dönülüp işaretlenen: " + x.returned + (x.hasKey ? " (" + x.returnedOk + " doğru)" : ""),
          "Skipped at first: " + x.firstSkips + " · marked later: " + x.returned + (x.hasKey ? " (" + x.returnedOk + " right)" : ""), "Beim ersten Mal übersprungen: " + x.firstSkips + " · später markiert: " + x.returned + (x.hasKey ? " (" + x.returnedOk + " richtig)" : ""))) + "</p>" : "") +
        '<p class="hint">' + esc(P("Turlama sınırın: ", "Your round limit: ") + clock(x.cut)) + "</p>" +
      "</section>").join("") +
      '<div class="form-actions" style="justify-content:flex-start"><a class="btn btn--primary" href="#/deneme-kocu">' + App.icon("plus") + esc(P("Yeni deneme başlat", "Start a new exam")) + "</a></div>" +
    "</div>";
  }

  /* ---------------- Rota ---------------- */
  let seq = 0;
  App.router.register("deneme-kocu", async (view, params) => {
    const my = ++seq, path = App.router.current().path;
    const alive = () => my === seq && App.router.current().path === path;
    App.setTitle(P("Deneme Turlama Koçu", "Exam Round Coach"));
    if (params[0] === "analiz" && params[1]) return renderAnalysis(view, params[1], alive);
    if (params[0] === "coz") {
      const s = await loadActive();
      if (!alive()) return;
      if (!s) { App.router.go("deneme-kocu"); return; }
      if (s.finishedAt) return renderKey(view, s, alive);
      return renderLive(view, s, alive);
    }
    return renderHome(view, alive);
  });

  App.examCoach = { analyze, parseKey, targetFor, defaultMinutes, newSession, clock, TARGET };
})();
