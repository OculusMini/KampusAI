/* =========================================================
   score.js — Puan Hesaplama ve Hedef Bölüm   (#/puan)

   • Netler Denemeler'den gelir (son N denemenin ortalaması); öğrenci isterse
     her neti değiştirip "ya şöyle olsaydı" diye deneyebilir (kaydedilmez).
   • Tahmini puanlar: TYT, SAY, EA, SÖZ (ham) ve OBP katkısıyla yerleştirme puanı.
   • Hedef bölüm: adı, puan türü ve taban puanı (YÖK Atlas'tan) → fark ve öneriler:
       "Matematik'te 5 net daha artarsa hedefe ulaşırsın", ya da birkaç derse yayılmış plan.
   Kayıt: IndexedDB "meta" deposu, id = "scoreTarget"  { name, type, base, obp, prevPlaced, last,
          source: "official"|"manual", year, sourceNote, sourceLabel, code }
   v1.98.6: hedef bölüm resmî veriden (YÖK Atlas / ÖSYM taban puanı, js/data/tercih-2025.js) seçilebilir;
   resmî veri yoksa öğrenci hedef puanı kendisi girer. Kaynak ve yıl ekranda her zaman yazar; veri uydurulmaz.
   "Gereken netler" tablosu farkı derslere dağıtır (App.goalCalc.requiredNets) ve kazanım, odak, hedef
   netler (Denemeler / Bugün) ve haftalık plan ile bağlantı kurar.

   Katsayılar YAKLAŞIKTIR: ÖSYM puanı standart puanla (sınava girenlerin ortalaması ve
   sapmasıyla) hesaplar; aşağıdaki ham katsayılar son yıllarda yaygın kullanılan ortalama
   değerlerdir (2024–2025). Sonuç ±10 puan sapabilir; sayfada açıkça yazılır.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const L = App.L;
  const CFG = App.data.exams;
  const T = (tr, en) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang === "en" ? en : tr)));
  const fmt = (x, d) => (x == null || isNaN(x) ? "–" : Number(x).toLocaleString(App.i18n.locale, { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }));

  /* ---------------- Katsayılar (yaklaşık) ---------------- */
  const TYT_ONLY = { base: 100, tyt: { turkce: 3.3, sosyal: 3.4, matematik: 3.3, fen: 3.4 }, ayt: {} };
  const TYT_IN = { turkce: 1.32, sosyal: 1.36, matematik: 1.32, fen: 1.36 };     // SAY/EA/SÖZ içinde TYT payı (%40)
  const TYPES = {
    TYT: TYT_ONLY,
    SAY: { base: 100, tyt: TYT_IN, ayt: { matematik: 3, fizik: 2.85, kimya: 3.07, biyoloji: 3.07 } },
    EA:  { base: 100, tyt: TYT_IN, ayt: { matematik: 3, edebiyat: 3, tarih1: 2.8, cografya1: 3.33 } },
    SOZ: { base: 100, tyt: TYT_IN, ayt: { edebiyat: 3, tarih1: 2.8, cografya1: 3.33, tarih2: 2.91, cografya2: 2.91, felsefe: 3, din: 3.33 } }
  };
  const typeName = (k) => ({ TYT: "TYT", SAY: T("Sayısal (SAY)", "Science (SAY)"), EA: T("Eşit Ağırlık (EA)", "Equal Weight (EA)"), SOZ: T("Sözel (SÖZ)", "Verbal (SÖZ)") })[k];
  const OBP_K = 0.12, OBP_K_PREV = 0.06;

  const subjects = (ex) => CFG.types[ex].subjects;
  const subj = (ex, id) => subjects(ex).find((s) => s.id === id);

  /** nets: { TYT: {id: net}, AYT: {id: net} } → ham puan */
  function raw(type, nets) {
    const k = TYPES[type];
    let p = k.base;
    for (const [id, c] of Object.entries(k.tyt)) p += c * (nets.TYT[id] || 0);
    for (const [id, c] of Object.entries(k.ayt)) p += c * (nets.AYT[id] || 0);
    return p;
  }
  const obpPoints = (diploma) => (diploma ? Math.max(250, Math.min(500, Number(diploma) * 5)) : 0);
  const placement = (type, nets, st) => raw(type, nets) + obpPoints(st.obp) * (st.prevPlaced ? OBP_K_PREV : OBP_K);

  /** Son n denemenin ders ortalamaları (deneme yoksa 0) */
  async function averages(n) {
    const all = await App.db.getAll("exams");
    const out = { TYT: {}, AYT: {}, count: { TYT: 0, AYT: 0 }, has: { TYT: {}, AYT: {} } };
    for (const ex of ["TYT", "AYT"]) {
      const list = App.exams.sortChrono(all.filter((e) => e.type === ex)).slice(-n);
      out.count[ex] = list.length;
      subjects(ex).forEach((s) => {
        const vals = list.map((e) => App.exams.compute(e).per[s.id]).filter(Boolean).map((r) => r.net);
        out[ex][s.id] = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 4) / 4 : 0;
        out.has[ex][s.id] = vals.length > 0;
      });
    }
    return out;
  }

  /**
   * Hedefe ulaşmak için öneriler.
   *  single: tek derste kaç net artarsa yeter (sığıyorsa), az netten çoğa
   *  mix   : boşluğu en çok olan derslere, kalan soru oranında dağıtılmış plan
   */
  function suggest(type, nets, gap) {
    const k = TYPES[type];
    const items = [];
    for (const ex of ["TYT", "AYT"]) {
      for (const [id, c] of Object.entries(ex === "TYT" ? k.tyt : k.ayt)) {
        const s = subj(ex, id);
        const room = Math.max(0, s.questions - (nets[ex][id] || 0));
        if (room > 0.24) items.push({ ex, id, name: L(s.short || s.name), c, room, cur: nets[ex][id] || 0 });
      }
    }
    const q = (x) => Math.ceil(x * 4) / 4;            // 0,25 net adımları
    const single = items.map((it) => Object.assign({}, it, { need: q(gap / it.c) }))
      .filter((it) => it.need <= it.room).sort((a, b) => a.need - b.need).slice(0, 4);
    // Karma plan: puan getirisi (katsayı × boşluk) en büyük derslere orantılı
    const pool = items.slice().sort((a, b) => b.c * b.room - a.c * a.room).slice(0, 3);
    const cap = pool.reduce((a, it) => a + it.c * it.room, 0);
    let mix = null;
    if (pool.length && cap >= gap) {
      mix = pool.map((it) => Object.assign({}, it, { need: Math.min(it.room, q((gap * it.room) / cap)) })).filter((it) => it.need > 0);
    }
    const possible = items.reduce((a, it) => a + it.c * it.room, 0) >= gap;
    return { single, mix, possible };
  }

  /** Türkçe bulunma eki: Matematik'te, Kimya'da, Biyoloji'de, Edebiyat'ta, Tarih-1'de */
  function locSuffix(word) {
    const DIG = { 0: "sıfır", 1: "bir", 2: "iki", 3: "üç", 4: "dört", 5: "beş", 6: "altı", 7: "yedi", 8: "sekiz", 9: "dokuz" };
    let w = String(word).trim();
    if (/\d$/.test(w)) w = DIG[w.slice(-1)];
    const lw = w.toLocaleLowerCase("tr");
    const vowels = lw.match(/[aeıioöuü]/g) || ["e"];
    const back = /[aıou]/.test(vowels[vowels.length - 1]);
    const hard = /[fsthşçkp]$/.test(lw);
    return "'" + (hard ? "t" : "d") + (back ? "a" : "e");
  }

  /* ---------------- Kayıt ---------------- */
  const DEF = { id: "scoreTarget", name: "", type: "SAY", base: "", obp: "", prevPlaced: false, last: 3, source: "manual", year: "", sourceNote: "", sourceLabel: "", code: null };

  /* ---------------- Resmî veri (YÖK Atlas / ÖSYM taban puanları) ---------------- */
  async function officialRows() {
    if (App.lazy && !App.tercih) await App.lazy.load("tercih");
    if (!App.tercih) throw new Error("tercih");
    await App.tercih.loadData();
    return { rows: App.tercih.rows(), year: App.data.tercih.y, src: App.data.tercih.src };
  }
  const normQ = (q) => (App.nav && App.nav.norm ? App.nav.norm(q) : String(q).toLocaleLowerCase("tr"));
  function searchPrograms(rows, q, limit) {
    const words = normQ(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const out = [];
    for (const r of rows) {
      if (words.every((w) => r.q.includes(w))) { out.push(r); if (out.length >= 200) break; }
    }
    return out.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, limit || 8);
  }
  const typeLabelIdx = (t) => ["TYT", "SAY", "EA", "SÖZ", "DİL"][t] || "";
  async function loadState() {
    const r = await App.db.get("meta", "scoreTarget").catch(() => null);
    return Object.assign({}, DEF, r || {});
  }
  const saveState = (st) => App.db.put("meta", Object.assign({}, st, { id: "scoreTarget", updatedAt: new Date().toISOString() }));
  let pendingWrite = Promise.resolve(), renderId = 0;

  /* ---------------- Sayfa ---------------- */
  async function render(view) {
    const route = ++renderId;
    App.setTitle(T("Puan ve Hedef", "Score & Target"));
    await pendingWrite;
    const st = await loadState();
    let avg = await averages(st.last);
    if (route !== renderId || !["puan", "tercih"].includes(App.router.current().name)) return;
    let nets = { TYT: Object.assign({}, avg.TYT), AYT: Object.assign({}, avg.AYT) };
    const noExams = !avg.count.TYT && !avg.count.AYT;

    const netInputs = (ex) => '<div class="score-nets">' + subjects(ex).map((s) =>
      '<label class="score-net"><span>' + esc(L(s.short || s.name)) + ' <small>/' + s.questions + '</small></span>' +
      '<input class="input" type="number" inputmode="decimal" step="0.25" min="0" max="' + s.questions + '" data-ex="' + ex + '" data-id="' + s.id + '" value="' + nets[ex][s.id] + '"></label>').join("") + "</div>";

    view.innerHTML =
      '<div class="page page--narrow score-page">' +
        '<div class="page-head"><div><h1>' + esc(T("Puan ve Hedef", "Score & Target")) + "</h1><p>" +
          esc(T("Deneme netlerinden tahmini YKS puanını hesaplar, hedef bölümünün taban puanıyla karşılaştırır ve hangi derste kaç net artırman gerektiğini söyler.",
                "Estimates your YKS score from your practice exam nets, compares it with your target program's base score and tells you how many more nets you need in which subject.")) + "</p></div>" +
          '<div class="page-head__actions"><a class="btn" href="#/tercih">' + App.icon("grad") + esc(T("Tercih Robotu", "Programme Finder")) + "</a></div></div>" +

        '<section class="card score-target">' +
          '<div class="card__title">' + App.icon("target") + esc(T("Hedef bölüm", "Target program")) + "</div>" +
          '<div class="score-prog"><label class="field"><span class="field__label">' + App.icon("search") + esc(T("Resmî veriden bölüm seç", "Pick a programme from official data")) + '</span>' +
            '<input class="input" id="sProg" type="search" autocomplete="off" maxlength="80" aria-controls="sProgList" placeholder="' + esc(T("Ör. bilgisayar mühendisliği ankara", "e.g. computer engineering ankara")) + '"></label>' +
            '<ul class="score-prog__list" id="sProgList" role="listbox" aria-label="' + esc(T("Bölüm sonuçları", "Programme results")) + '" hidden></ul>' +
            '<p class="hint" id="sProgHint">' + esc(T("Seçince bölüm adı, puan türü ve taban puanı resmî veriden dolar. Aradığın bölüm yoksa ya da taban puanı oluşmadıysa hedef puanını aşağıya kendin yaz.",
              "Picking fills name, score type and base score from official data. If your programme is missing or had no base score, type your own target score below.")) + "</p></div>" +
          '<div class="form-row">' +
            '<label class="field" style="flex:2"><span class="field__label">' + esc(T("Bölüm ve üniversite", "Program and university")) + '</span><input class="input" id="sName" maxlength="80" placeholder="' + esc(T("Ör. Bilgisayar Mühendisliği – ODTÜ", "e.g. Computer Engineering – METU")) + '" value="' + esc(st.name) + '"></label>' +
            '<label class="field"><span class="field__label">' + esc(T("Puan türü", "Score type")) + '</span><select class="select" id="sType">' +
              Object.keys(TYPES).map((k) => '<option value="' + k + '"' + (k === st.type ? " selected" : "") + ">" + esc(typeName(k)) + "</option>").join("") + "</select></label>" +
            '<label class="field"><span class="field__label">' + esc(T("Taban / hedef puan", "Base / target score")) + '</span><input class="input" id="sBase" type="number" inputmode="decimal" step="0.01" min="100" max="600" placeholder="ör. 480,25" value="' + esc(st.base) + '"></label>' +
          "</div>" +
          '<p class="score-source" id="sSource" role="status"></p>' +
          '<details class="score-manual" id="sManualSrc"' + (st.source === "manual" && (st.sourceNote || st.year) ? " open" : "") + '><summary>' + esc(App.i18n.pick("Puanın kaynağını ve yılını ekle (isteğe bağlı)", "Add the source and year of the score (optional)", "Quelle und Jahr der Punktzahl ergänzen (optional)")) + '</summary><div class="form-row">' +
            '<label class="field" style="flex:2"><span class="field__label">' + esc(T("Puanın kaynağı", "Source of the score")) + '</span><input class="input" id="sSrcNote" maxlength="120" placeholder="' + esc(T("Ör. YÖK Atlas, okul rehberliği, kendi hedefim", "e.g. YÖK Atlas, school counsellor, my own goal")) + '" value="' + esc(st.source === "manual" ? st.sourceNote || "" : "") + '"></label>' +
            '<label class="field"><span class="field__label">' + esc(T("Verinin yılı", "Year of the data")) + '</span><input class="input" id="sYear" type="number" inputmode="numeric" min="2000" max="2100" step="1" placeholder="' + esc(T("Ör. 2025", "e.g. 2025")) + '" value="' + esc(st.source === "manual" ? st.year || "" : "") + '"></label>' +
          "</div>" +
          '<p class="hint">' + esc(T("Taban puanını YÖK Atlas'tan doğrulayabilirsin:", "Verify base scores on YÖK Atlas:")) + ' <a href="https://yokatlas.yok.gov.tr" target="_blank" rel="noopener">yokatlas.yok.gov.tr</a></p></details>' +
          '<div class="form-row">' +
            '<label class="field"><span class="field__label">' + esc(T("Diploma notu (OBP için, 50–100)", "Diploma grade (for OBP, 50–100)")) + '</span><input class="input" id="sObp" type="number" inputmode="decimal" step="0.01" min="50" max="100" value="' + esc(st.obp) + '"></label>' +
            '<label class="field"><span class="field__label">' + esc(T("Netler", "Nets")) + '</span><select class="select" id="sLast">' +
              [1, 3, 5].map((n) => '<option value="' + n + '"' + (n === st.last ? " selected" : "") + ">" + esc((App.i18n.lang==='de' ? App.i18n.format("Average of last {v0} exam{v1}",{v0:(n),v1:(n > 1 ? "s" : "")}) : T("Son " + n + " deneme ortalaması", "Average of last " + n + " exam" + (n > 1 ? "s" : "")))) + "</option>").join("") + "</select></label>" +
          "</div>" +
          '<label class="check-row"><input type="checkbox" id="sPrev"' + (st.prevPlaced ? " checked" : "") + "> <span>" + esc(T("Geçen yıl bir programa yerleştim (OBP katkısı yarıya iner)", "I was placed in a program last year (OBP contribution is halved)")) + "</span></label>" +
        "</section>" +

        '<section class="card" id="sResult" aria-live="polite"></section>' +
        '<section class="card score-need" id="sNeed" data-score-need></section>' +

        '<section class="card">' +
          '<div class="card__title">' + App.icon("chart") + esc(T("Netler", "Nets")) + "</div>" +
          '<p class="hint">' + esc(noExams ? T("Henüz deneme yok: netleri buraya elle yazabilir ya da Denemeler'den deneme ekleyebilirsin.", "No exams yet: type nets here or add exams in Exam Tracker.")
            : T("Denemeler'deki ortalamalarınla dolduruldu. Değiştirip \"ya şöyle olsaydı\" diye deneyebilirsin; denemelerin değişmez.", "Filled with your Exam Tracker averages. Change them to try \"what if\"; your exams aren't changed.")) +
            ' <button class="btn btn--sm btn--ghost" type="button" id="sReset">' + App.icon("refresh") + esc(T("Ortalamalara dön", "Reset to averages")) + "</button></p>" +
          '<h3 class="score-h">TYT</h3>' + netInputs("TYT") +
          '<h3 class="score-h">AYT</h3>' + netInputs("AYT") +
        "</section>" +

        '<p class="hint">' + esc(T("Puanlar tahminidir: ÖSYM puanı, o yıl sınava girenlerin ortalamasına göre (standart puan) hesaplar. Burada son yıllarda yaygın kullanılan ortalama katsayılar kullanıldı; gerçek puan ±10 puan farklı çıkabilir. Yabancı dil (DİL) puanı hesaplanmaz.",
          "Scores are estimates: ÖSYM uses standardized scores based on that year's candidates. Average coefficients from recent years are used here; the real score may differ by ±10 points. Language (DİL) score isn't calculated.")) + "</p>" +
      "</div>";

    const page = view.firstElementChild;
    const $ = (s) => page.querySelector(s);      // olaylar sayfaya bağlanır (#view her sayfada yeniden kullanılır)
    // Kaynak durumu: resmî veriden seçildiyse "official", aksi hâlde öğrencinin girdiği "manual"
    const src = { source: st.source === "official" ? "official" : "manual", year: st.year || "", sourceLabel: st.sourceLabel || "", code: st.code || null, officialBase: st.source === "official" ? String(st.base) : null };
    const readSt = () => ({
      name: $("#sName").value.trim(), type: $("#sType").value, base: $("#sBase").value,
      obp: $("#sObp").value, prevPlaced: $("#sPrev").checked, last: Number($("#sLast").value),
      source: src.source, sourceLabel: src.source === "official" ? src.sourceLabel : "",
      year: src.source === "official" ? src.year : $("#sYear").value.trim(),
      sourceNote: src.source === "official" ? "" : $("#sSrcNote").value.trim(), code: src.source === "official" ? src.code : null
    });
    const edited = { TYT: {}, AYT: {} };
    const examsAll = await App.db.getAll("exams").catch(() => []);
    if (route !== renderId || !document.body.contains(page)) return;
    const weak = App.examPlan ? App.examPlan.analyze(examsAll, "both").rows : [];
    /** Dersin en çok kaybedilen kazanımına bağlantı; yoksa konu listesi */
    const outcomeHref = (ex, id) => {
      const row = weak.find((r) => r.key === ex + ":" + id);
      const topic = row && (row.topics || []).find((x) => x.key && App.lessons?.find?.(x.key));
      return topic ? "#/konular/" + encodeURIComponent(topic.key) : "#/konular";
    };

    function paintSource() {
      const s = readSt();
      const info = App.goalCalc.sourceInfo(s);
      $("#sManualSrc").hidden = info.kind === "official";
      const yearTxt = info.year ? String(info.year) : T("belirtilmedi", "not given");
      $("#sSource").innerHTML = App.icon(info.kind === "official" ? "checkCircle" : "edit") + "<span>" +
        (info.kind === "official"
          ? "<b>" + esc(T("Kaynak:", "Source:")) + "</b> " + esc(info.label) + " · <b>" + esc(T("Yıl:", "Year:")) + "</b> " + esc(yearTxt) +
            ". " + esc(T("Taban puanlar her yıl değişir; bu yılın puanı değildir.", "Base scores change every year; this is not this year's score."))
          : "<b>" + esc(T("Kaynak:", "Source:")) + "</b> " + esc(info.label ? T("Senin girdiğin hedef puan · ", "Target score you entered · ") + info.label : T("Senin girdiğin hedef puan (resmî veri değil)", "Target score you entered (not official data)")) +
            " · <b>" + esc(T("Yıl:", "Year:")) + "</b> " + esc(yearTxt)) + "</span>";
      $("#sSource").dataset.source = info.kind;
    }

    function needHtml(s, base, mine) {
      if (!(base > 0)) return '<div class="card__title">' + App.icon("target") + esc(T("Hedef için gereken netler", "Nets needed for the target")) + '</div><p class="hint">' +
        esc(T("Bir bölüm seç ya da hedef puanını yaz; ders ders gereken neti ve deneme ortalamanla farkını burada görürsün.", "Pick a programme or type a target score to see the nets needed per subject and the gap to your exam averages.")) + "</p>";
      const gap = Math.round((base - mine.place) * 100) / 100;
      const avgNets = { TYT: {}, AYT: {} };
      ["TYT", "AYT"].forEach((ex) => subjects(ex).forEach((sb) => { if ((avg.has && avg.has[ex][sb.id]) || edited[ex][sb.id]) avgNets[ex][sb.id] = nets[ex][sb.id]; }));
      const req = App.goalCalc.requiredNets(s.type, avgNets, gap, TYPES, CFG);
      lastReq = { type: s.type, rows: req.rows, name: s.name };
      const group = (ex) => {
        const rows = req.rows.filter((r) => r.ex === ex);
        if (!rows.length) return "";
        return '<h3 class="score-h">' + ex + "</h3>" + '<div class="score-need__table" role="table" aria-label="' + esc(ex + " " + T("gereken netler", "needed nets")) + '">' +
          '<div class="score-need__row is-head" role="row"><span role="columnheader">' + esc(T("Ders", "Subject")) + '</span><span role="columnheader">' + esc(T("Ortalaman", "Your avg")) + '</span><span role="columnheader">' + esc(T("Gereken", "Needed")) + '</span><span role="columnheader">' + esc(T("Fark", "Gap")) + '</span><span role="columnheader"><span class="sr-only">' + esc(T("Bağlantılar", "Links")) + "</span></span></div>" +
          rows.map((r) => {
            const sb = subj(ex, r.id);
            return '<div class="score-need__row" role="row" data-need-row="' + ex + ":" + r.id + '"><span role="cell"><b>' + esc(L(sb.short || sb.name)) + '</b> <small>/' + r.q + "</small></span>" +
              '<span role="cell">' + (r.has ? fmt(r.avg, 2) : '<span class="hint" title="' + esc(T("Bu derste kayıtlı deneme yok; 0 kabul edildi.", "No saved exam for this subject; counted as 0.")) + '">–</span>') + "</span>" +
              '<span role="cell"><b>' + fmt(r.need, 2) + "</b></span>" +
              '<span role="cell" class="' + (r.diff > 0 ? "delta-down" : "delta-up") + '">' + (r.diff > 0 ? "+" + fmt(r.diff, 2) : "✓") + "</span>" +
              '<span role="cell" class="score-need__links"><a class="btn btn--sm btn--ghost" href="' + esc(outcomeHref(ex, r.id)) + '" title="' + esc(T("Kazanımlara git", "Go to learning outcomes")) + '">' + App.icon("book") + '<span class="score-need__lbl">' + esc(T("Kazanım", "Outcomes")) + "</span></a>" +
              '<button class="btn btn--sm btn--ghost" type="button" data-need-focus="' + esc(L(sb.name)) + '" title="' + esc(T("Bu derse odak oturumu başlat", "Start a focus session for this subject")) + '">' + App.icon("timer") + '<span class="score-need__lbl">' + esc(T("Odaklan", "Focus")) + "</span></button></span></div>";
          }).join("") + "</div>";
      };
      const noData = !req.rows.some((r) => r.has);
      return '<div class="card__title">' + App.icon("target") + esc(T("Hedef için gereken netler", "Nets needed for the target")) + "</div>" +
        '<p class="hint">' + esc(gap <= 0
          ? T("Şu anki netlerin hedefe yetiyor; tablo korunması gereken netleri gösterir.", "Your current nets reach the target; the table shows the nets to keep.")
          : App.i18n.pick("Fark derslere dengeli dağıtıldı: her derste kalan soruların %" + Math.round(req.f * 100) + " kadarını nete çevirmen gerekir. Ortalama, son " + s.last + " denemenden; katsayılar yaklaşıktır.",
              "The gap is spread evenly: turn " + Math.round(req.f * 100) + "% of the remaining questions in each subject into nets. Averages from your last " + s.last + " exams; coefficients are approximate.",
              "Die Differenz ist gleichmäßig verteilt: Du musst in jedem Fach rund " + Math.round(req.f * 100) + " % der übrigen Fragen in Nettopunkte umwandeln. Durchschnitt aus deinen letzten " + s.last + " Prüfungen; die Koeffizienten sind Näherungen.")) + "</p>" +
        (noData ? '<p class="hint">' + esc(T("Henüz kayıtlı deneme yok: ortalamalar 0 kabul edildi. Denemeler'den deneme ekleyince fark gerçek ortalamanla hesaplanır.", "No saved exams yet: averages are counted as 0. Add exams in Exam Tracker for a real gap.")) + ' <a href="#/denemeler">' + esc(T("Denemeler", "Exam Tracker")) + "</a></p>" : "") +
        (!req.reachable ? '<p class="hint">' + esc(T("Bu puan türünde tam net bile farkı kapatmıyor; diploma notu ya da başka bir hedef düşünebilirsin.", "Even full marks in this score type don't close the gap.")) + "</p>" : "") +
        group("TYT") + group("AYT") +
        '<div class="score-need__actions">' +
          '<button class="btn btn--primary" type="button" id="sSaveTargets">' + App.icon("flag") + esc(T("Bu netleri hedef netlerim yap", "Make these my target nets")) + "</button>" +
          (App.examPlan ? '<button class="btn" type="button" id="sPlan">' + App.icon("calendar") + esc(T("Haftalık plan yap", "Build weekly plan")) + "</button>" : "") +
          '<a class="btn btn--ghost" href="#/bugun">' + App.icon("sun") + esc(T("Bugün", "Today")) + "</a></div>" +
        '<p class="hint">' + esc(T("Hedef netler Denemeler'deki hedef kartında, Hedef Yol Haritası'nda ve Bugün ekranında kullanılır; haftalık plan hedef net açığına göre ağırlıklandırılabilir.",
          "Target nets are used by the Exam Tracker goal card, the Target Roadmap and the Today screen; the weekly plan can be weighted by the target gap.")) + "</p>";
    }
    let lastReq = null;

    function paint() {
      const s = readSt();
      paintSource();
      const scores = Object.keys(TYPES).map((k) => ({ k, raw: raw(k, nets), place: placement(k, nets, s) }));
      const base = parseFloat(String(s.base).replace(",", "."));
      const mine = scores.find((x) => x.k === s.type);
      let target = "";
      if (base > 0) {
        const gap = Math.round((base - mine.place) * 100) / 100;
        if (gap <= 0) {
          target = '<div class="score-verdict is-ok">' + App.icon("checkCircle") + "<div><b>" + esc(T("Hedefin üzerindesin!", "You're above your target!")) + "</b><p>" +
            esc((App.i18n.lang==='de' ? App.i18n.format("Your estimated {v0} score is {v1} points above the base score. Keep taking practice exams to hold the lead.",{v0:(typeName(s.type)),v1:(fmt(-gap, 2))}) : T("Tahmini " + typeName(s.type) + " puanın taban puanından " + fmt(-gap, 2) + " puan yüksek. Bu farkı korumak için düzenli deneme çözmeye devam et.",
                  "Your estimated " + typeName(s.type) + " score is " + fmt(-gap, 2) + " points above the base score. Keep taking practice exams to hold the lead."))) + "</p></div></div>";
        } else {
          const sg = suggest(s.type, nets, gap);
          const li = (it) => "<li>" + esc((App.i18n.lang==='de' ? App.i18n.format("If {v0} ({v1}) goes up by {v2} nets, you reach your target",{v0:(it.name),v1:(it.ex),v2:(fmt(it.need, 2))}) : T(it.ex + " " + it.name + locSuffix(it.name) + " " + fmt(it.need, 2) + " net daha artarsa hedefe ulaşırsın",
                                            "If " + it.name + " (" + it.ex + ") goes up by " + fmt(it.need, 2) + " nets, you reach your target"))) +
            ' <small class="hint">(' + fmt(it.cur, 2) + " → " + fmt(it.cur + it.need, 2) + ")</small></li>";
          target = '<div class="score-verdict">' + App.icon("flag") + "<div><b>" +
            esc((App.i18n.lang==='de' ? App.i18n.format("{v0} points to your target",{v0:(fmt(gap, 2))}) : T("Hedefe " + fmt(gap, 2) + " puan var", fmt(gap, 2) + " points to your target"))) + "</b><p>" +
            esc((App.i18n.lang==='de' ? App.i18n.format("{v0}base {v1}, your estimate {v2}.",{v0:(s.name ? s.name + " · " : ""),v1:(fmt(base, 2)),v2:(fmt(mine.place, 2))}) : T((s.name ? s.name + " · " : "") + "taban " + fmt(base, 2) + ", senin tahmini puanın " + fmt(mine.place, 2) + ".",
                  (s.name ? s.name + " · " : "") + "base " + fmt(base, 2) + ", your estimate " + fmt(mine.place, 2) + "."))) + "</p></div></div>" +
            (sg.single.length ? '<h3 class="score-h">' + esc(T("Tek bir derste", "In a single subject")) + '</h3><ul class="score-tips">' + sg.single.map(li).join("") + "</ul>" : "") +
            (sg.mix && sg.mix.length > 1 ? '<h3 class="score-h">' + esc(sg.single.length ? T("Ya da birkaç derse yayarak", "Or spread across subjects") : T("Birkaç derse yayarak", "Spread across subjects")) + '</h3><p class="score-mix">' +
              esc(sg.mix.map((it) => it.ex + " " + it.name + " +" + fmt(it.need, 2) + " net").join(" · ")) + "</p>" : "") +
            (!sg.possible ? '<p class="hint">' + esc(T("Bu puan türünde kalan netlerin hepsi bile farkı kapatmaya yetmiyor; diploma notu (OBP) ya da farklı bir bölüm seçeneğini düşünebilirsin.",
                "Even all remaining nets in this score type can't close the gap; consider your diploma grade (OBP) or another program.")) + "</p>" : "") +
            (!s.obp ? '<p class="hint">' + esc(T("Diploma notunu yazarsan OBP katkısı (en fazla 60 puan) da hesaba katılır.", "Enter your diploma grade to include the OBP contribution (up to 60 points).")) + "</p>" : "");
        }
      } else {
        target = '<p class="hint">' + esc(T("Hedef bölümünün taban puanını yazarsan farkı ve hangi derste kaç net artırman gerektiğini burada görürsün.",
          "Enter your target program's base score to see the gap and how many nets you need per subject.")) + "</p>";
      }
      $("#sResult").innerHTML =
        '<div class="card__title">' + App.icon("sparkle") + esc(T("Tahmini puanların", "Your estimated scores")) + "</div>" +
        '<div class="score-grid">' + scores.map((x) =>
          '<div class="score-tile' + (x.k === s.type ? " is-target" : "") + '"><span class="score-tile__k">' + esc(typeName(x.k)) + "</span>" +
          '<span class="score-tile__v">' + fmt(x.place, 2) + "</span>" +
          '<span class="score-tile__s">' + esc(s.obp ? T("ham ", "raw ") + fmt(x.raw, 2) + " + OBP" : T("ham puan", "raw score")) + "</span></div>").join("") + "</div>" +
        target;
      $("#sNeed").innerHTML = needHtml(s, base, mine);
      App.hydrateIcons?.($("#sNeed"));
    }

    let saveTimer = null, snapshot = null, alive = true, refillId = 0;
    const flush = () => {
      clearTimeout(saveTimer);
      if (!snapshot) return;
      const value = snapshot;
      snapshot = null;
      pendingWrite = pendingWrite.then(() => saveState(value)).then(() => { refreshSummary(); }).catch(() => {
        App.ui.toast(T("Puan hedefi kaydedilemedi.", "Could not save the score target."), "error");
      });
    };
    const persist = () => { snapshot = readSt(); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400); };

    page.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-ex]");
      if (inp) {
        const s = subj(inp.dataset.ex, inp.dataset.id);
        let v = parseFloat(String(inp.value).replace(",", "."));
        if (isNaN(v)) v = 0;
        nets[inp.dataset.ex][inp.dataset.id] = Math.max(-s.questions / 4, Math.min(s.questions, v));
        edited[inp.dataset.ex][inp.dataset.id] = true;
      } else if (e.target.id === "sProg") {
        return;
      } else {
        if (e.target.id === "sBase" && src.source === "official" && String(e.target.value) !== src.officialBase) {
          Object.assign(src, { source: "manual", sourceLabel: "", code: null, year: "", officialBase: null });
          $("#sYear").value = ""; $("#sSrcNote").value = "";
        }
        persist();
      }
      paint();
    });
    page.addEventListener("change", async (e) => {
      if (e.target.id === "sLast" || e.target.id === "sReset") return;
      if (e.target.id === "sPrev" || e.target.id === "sType") { persist(); paint(); }
    });
    const refill = async (n) => {
      const request = ++refillId;
      const next = await averages(n);
      if (!alive || request !== refillId || !["puan", "tercih"].includes(App.router.current().name)) return;
      avg = next;
      nets = { TYT: Object.assign({}, avg.TYT), AYT: Object.assign({}, avg.AYT) };
      view.querySelectorAll("[data-ex]").forEach((inp) => { inp.value = nets[inp.dataset.ex][inp.dataset.id]; });
      edited.TYT = {}; edited.AYT = {};
      paint();
    };
    $("#sLast").addEventListener("change", async () => { persist(); await refill(Number($("#sLast").value)); });
    $("#sReset").addEventListener("click", () => refill(Number($("#sLast").value)));
    /* Resmî veriden bölüm arama */
    const progIn = $("#sProg"), progList = $("#sProgList");
    let progData = null, progReq = 0, progHits = [];
    const drawHits = () => {
      progList.hidden = !progHits.length;
      progList.innerHTML = progHits.map((r, i) => '<li role="option" aria-selected="false"><button type="button" class="score-prog__item" data-prog="' + i + '"><b>' + esc(r.name) + "</b><span>" + esc(r.uni + " · " + r.city + " · " + typeLabelIdx(r.t)) + "</span><small>" +
        esc(r.score != null ? T("taban ", "base ") + fmt(r.score, 2) + " (" + progData.year + ")" : App.i18n.pick("taban puanı oluşmadı (" + progData.year + ")", "no base score (" + progData.year + ")", "keine Mindestpunktzahl (" + progData.year + ")")) + "</small></button></li>").join("");
    };
    const searchNow = App.utils.debounce(async () => {
      const q = progIn.value.trim(), req = ++progReq;
      if (q.length < 2) { progHits = []; drawHits(); return; }
      try { progData = progData || await officialRows(); }
      catch (err) { $("#sProgHint").textContent = T("Resmî veri yüklenemedi; hedef puanını kendin yazabilirsin.", "Official data could not be loaded; you can type your own target score."); return; }
      if (req !== progReq || !alive) return;
      progHits = searchPrograms(progData.rows, q, 8);
      drawHits();
      if (!progHits.length) $("#sProgHint").textContent = T("Sonuç yok. Hedef puanını aşağıya kendin yazabilirsin.", "No results. You can type your own target score below.");
    }, 180);
    progIn.addEventListener("input", searchNow);
    progIn.addEventListener("keydown", (e) => { if (e.key === "Escape") { progHits = []; drawHits(); } });
    progList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-prog]");
      if (!b) return;
      const r = progHits[Number(b.dataset.prog)];
      const tg = App.goalCalc.programTarget(r, progData.year, progData.src);
      progHits = []; drawHits(); progIn.value = "";
      if (!TYPES[tg.type]) { App.ui.toast(T("Bu bölüm DİL puanıyla alıyor; DİL puanı burada hesaplanmıyor.", "This programme uses the DİL score, which isn't calculated here."), "error"); return; }
      $("#sName").value = tg.name; $("#sType").value = tg.type;
      if (tg.base) {
        $("#sBase").value = tg.base;
        Object.assign(src, { source: "official", year: tg.year, sourceLabel: tg.sourceLabel, code: tg.code, officialBase: tg.base });
        $("#sProgHint").textContent = T("Resmî veriden dolduruldu.", "Filled from official data.");
      } else {
        $("#sBase").value = "";
        Object.assign(src, { source: "manual", year: "", sourceLabel: "", code: null, officialBase: null });
        $("#sProgHint").textContent = App.i18n.pick("Bu bölümde " + progData.year + " yılında taban puanı oluşmadı (kontenjan dolmamış olabilir). Hedef puanını kendin yaz.", "This programme had no base score in " + progData.year + ". Type your own target score.", "Für diesen Studiengang gab es " + progData.year + " keine Mindestpunktzahl. Gib deine Zielpunktzahl selbst ein.");
        $("#sBase").focus();
      }
      persist(); paint();
    });

    /* Gereken netler: odak, hedef netler ve plan bağlantıları */
    $("#sNeed").addEventListener("click", async (e) => {
      const f = e.target.closest("[data-need-focus]");
      if (f && App.focus) { App.focus.setSubject(f.dataset.needFocus); location.hash = "#/odak"; return; }
      if (e.target.closest("#sPlan") && App.examPlan) { App.examPlan.open(); return; }
      if (!e.target.closest("#sSaveTargets") || !lastReq) return;
      const ok = await App.ui.confirm(T("Denemeler'deki TYT/AYT ders hedeflerin ve Hedef Yol Haritan bu netlerle değiştirilsin mi?", "Replace your TYT/AYT subject targets and Target Roadmap with these nets?"), T("Kaydet", "Save"));
      if (!ok) return;
      try {
        const g = JSON.parse(JSON.stringify(App.goals.get()));
        ["TYT", "AYT"].forEach((ex) => {
          const rows = lastReq.rows.filter((r) => r.ex === ex);
          if (!rows.length) return;
          g.targets[ex] = { total: null, per: Object.fromEntries(rows.map((r) => [r.id, Math.max(0, r.need)])) };
        });
        await App.goals.save(g);
        if (App.targetRoadmap) {
          const cur = await App.targetRoadmap.load();
          const parts = String(lastReq.name || "").split(" – ");
          const targets = Object.assign({}, cur.targets);
          lastReq.rows.forEach((r) => { targets[r.ex + ":" + r.id] = Math.max(0, r.need); });
          await App.db.put("meta", Object.assign({ id: App.targetRoadmap.META_ID }, App.targetRoadmap.normalize({
            university: parts[1] || cur.university || "", program: parts[0] || cur.program || "", track: lastReq.type, targets })));
        }
        App.ui.toast(T("Hedef netler kaydedildi: Denemeler, Yol Haritası ve Bugün ekranı güncellendi.", "Target nets saved: Exam Tracker, Roadmap and Today updated."));
      } catch (err) {
        App.ui.toast(T("Hedef netler kaydedilemedi.", "Could not save target nets."), "error");
      }
    });
    paint();
    return () => { alive = false; flush(); };
  }

  App.router.register("puan", render);

  /** Asistanın hafızası için kısa özet (hedef bölüm ve tahmini puan); arka planda güncellenir */
  let cachedSummary = "", summaryAt = 0;
  async function refreshSummary() {
    try {
      const st = await loadState();
      if (!st.base) { cachedSummary = ""; return; }
      const avg = await averages(st.last || 3);
      const p = placement(st.type, avg, st);
      const gap = parseFloat(String(st.base).replace(",", ".")) - p;
      const info = App.goalCalc ? App.goalCalc.sourceInfo(st) : { kind: "manual" };
      cachedSummary = "Hedef bölüm: " + (st.name || "belirtilmedi") + " (" + typeName(st.type) + ", " + (info.kind === "official" ? "resmî taban puanı " + st.base + ", " + (info.year || "") + " verisi" : "öğrencinin girdiği hedef puan " + st.base) + "). " +
        "Son denemelere göre tahmini yerleştirme puanı: " + p.toFixed(2) + (gap > 0 ? " (hedefe " + gap.toFixed(2) + " puan var)." : " (hedefin üzerinde).");
    } catch (e) { /* yok say */ }
  }
  function summaryTR() {
    if (Date.now() - summaryAt > 60000) { summaryAt = Date.now(); refreshSummary(); }
    return cachedSummary;
  }

  App.score = { TYPES, raw, placement, averages, suggest, summaryTR };
})();
