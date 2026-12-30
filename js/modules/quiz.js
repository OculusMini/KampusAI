/* =========================================================
   quiz.js — Konu sonu testi   (#/test/<sınıf>/<ders>/<ünite>/<kazanım>)

   Yapay zekâ, kazanımın anlatımından 30 soruluk etiketli havuz üretir.
   Geçmiş sonuçlar ve her cevap, sıradaki 10 test sorusunun zorluğunu belirler. Test bitince doğru/yanlış/boş sayılır,
   açıklamalar gösterilir; yanlış ve boş sorular yanlış defterine eklenir.
   Sonuç IndexedDB "quizzes" deposuna kaydedilir.
   ========================================================= */
(function () {
  const { esc, uid } = App.utils;
  const t = App.t, L = App.L;
  const C = () => App.data.curriculum;
  const N = 10;
  const LETTERS = "ABCDE";
  const POOL_SIZE = 30;
  let renderEpoch = 0;
  const pendingPools = new Map();

  const plain = (s) => {
    const doc = new DOMParser().parseFromString("<body>" + String(s || "") + "</body>", "text/html");
    return doc.body.textContent;
  };
  const inline = (s) => App.markdown.render(String(s == null ? "" : s)).replace(/^<p>([\s\S]*)<\/p>$/, "$1");

  /** Kazanımın içeriğini modele verilecek metne çevir */
  function lessonText(outcome) {
    const ct = outcome.content || {};
    const parts = [];
    if (ct.anlatim) parts.push(plain(L(ct.anlatim)));
    (ct.ornekler || []).forEach((o, i) => parts.push("Örnek " + (i + 1) + ": " + plain(L(o.soru)) + " / Çözüm: " + plain(L(o.cozum))));
    if (ct.ozet && ct.ozet.length) parts.push("Hap bilgiler: " + ct.ozet.map((x) => plain(L(x))).join(" | "));
    return parts.join("\n\n").slice(0, 7000);
  }

  function prompts(grade, subject, unit, outcome, options) {
    options = options || {};
    const count = options.count || 3, d = options.difficulty, tr = App.i18n.lang === "tr";
    const system = tr ? "Lise öğretmeni. Yalnız geçerli JSON. Kısa ve doğru yaz." : "High-school teacher. Valid JSON only. Be concise and accurate.";
    const schema = '{"questions":[{"q":"...","options":["...","...","...","...","..."],"answer":0,"difficulty":2,"explain":"...","reasonOptions":["...","...","..."],"reasonAnswer":0,"hints":["...","...","..."]}]}';
    const head = grade.id + " · " + L(subject.name) + " · " + L(outcome.title);
    const rule = tr ? "TAM " + count + " benzersiz soru; 5 farklı şık; answer ve reasonAnswer 0 tabanlı. " + (d ? "difficulty=" + d + ". " : "Kolay(1), orta(2), zor(3) dengeli dağılsın. ") +
      "Kolay tek kavram; orta iki adım/tablo; zor gerçek bağlamda iki kavramlı çok adım. Çeldiriciler kavram yanılgılarından. explain: 1–3 kısa çözüm adımı ve yanlış şıkların nedeni. 3 gerekçe; 3 ipucu: kavram, strateji, ilk işlem; cevap sızdırma. JSON LaTeX kaçışlarını koru."
      : count + " unique questions; 5 distinct options; answer/reasonAnswer zero-based. " + (d ? "difficulty=" + d + ". " : "Balance easy(1), medium(2), hard(3). ") +
      "Easy one concept; medium two steps/table; hard real context combining two concepts. Misconception distractors. explain: 1–3 short solution steps plus why distractors fail. 3 reasoning choices; 3 hints: concept, strategy, first step; no answer leak. Escape JSON LaTeX.";
    return { system, prompt: head + "\n" + rule + "\n" + schema + "\n" + lessonText(outcome).slice(0, 2400) +
      (options.exclude && options.exclude.length ? "\n" + (tr ? "Tekrarlama: " : "Do not repeat: ") + options.exclude.slice(-9).map((q) => q.slice(0, 100)).join(" | ") : "") };
  }

  /** Modelin döndürdüğünü doğrula ve düzelt */
  function normalize(data, adaptive) {
    const list = (data && (data.questions || data.sorular)) || (Array.isArray(data) ? data : []);
    const out = [];
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    list.forEach((x) => {
      if (!x) return;
      const q = String(x.q || x.question || x.soru || "").trim();
      const rawOptions = x.options || x.secenekler || x.choices || [];
      if (!Array.isArray(rawOptions)) return;
      let options = rawOptions.map((o) => String(o).replace(/^\s*[A-Ea-e][\)\.:]\s+/, "").trim()).filter(Boolean);
      let answer = x.answer != null ? x.answer : x.cevap != null ? x.cevap : x.correct;
      if (typeof answer === "string") {
        const value = answer.trim();
        answer = /^[A-Ea-e](?:[).:]|$)/.test(value) ? LETTERS.indexOf(value[0].toUpperCase())
          : /^[0-4]$/.test(value) ? Number(value) : options.indexOf(value);
      }
      if (answer == null || answer === "" || typeof answer === "boolean") return;
      answer = Number(answer);
      if (!q || options.length < 4 || options.length > 5 || !(Number.isInteger(answer) && answer >= 0 && answer < options.length)) return;
      const difficulty = Number(x.difficulty || ({easy:1,kolay:1,medium:2,orta:2,hard:3,zor:3})[String(x.zorluk || "").toLowerCase()]);
      if (adaptive && ![1, 2, 3].includes(difficulty)) return;
      const signature = q.toLocaleLowerCase().replace(/\s+/g, " ");
      if (seen.has(signature) || new Set(options).size !== options.length) return;
      seen.add(signature);
      const reason = App.metacognition ? App.metacognition.reasonSchema(x) : null;
      const hints = App.scaffolding ? App.scaffolding.normalize(x.hints, x) : null;
      out.push(Object.assign({ q, options, answer, difficulty: [1, 2, 3].includes(difficulty) ? difficulty : 2, explain: String(x.explain || x.aciklama || x.explanation || "").trim() }, reason || {}, hints ? { hints } : {}));
    });
    return out.slice(0, adaptive ? POOL_SIZE : N);
  }

  /* ---------------- Kalıcı soru havuzu önbelleği (v1.51) ----------------
     Tamamlanan havuz cihazda saklanır (meta "qpool:<özet>", 21 gün). Aynı konuya yeniden girildiğinde test beklemeden
     başlar; arka planda havuza 3 yeni soru eklenir (en çok 30), böylece tekrarlar zamanla çeşitlenir. */
  const POOL_TTL = 21 * 86400000;
  const poolId = (cacheKey) => { let h = 2166136261; for (let i = 0; i < cacheKey.length; i++) { h ^= cacheKey.charCodeAt(i); h = Math.imul(h, 16777619); } return "qpool:" + (h >>> 0).toString(36); };
  async function loadPool(cacheKey) {
    try {
      const r = await App.db.get("meta", poolId(cacheKey));
      if (!r || r.key !== cacheKey || Date.now() - r.at > POOL_TTL) return null;
      const questions = normalize({ questions: r.questions }, true);
      return questions.length >= N ? { questions, model: r.model || "" } : null;
    } catch (e) { return null; }
  }
  async function savePool(cacheKey, questions, model) {
    try { await App.db.put("meta", { id: poolId(cacheKey), key: cacheKey, at: Date.now(), questions: questions.slice(-POOL_SIZE), model }); } catch (e) { /* depolama dolu: yalnızca bellekte kalır */ }
  }
  /** Bulut sağlayıcıda partiler paralel istenir; yerel model (tek iş parçacığı) için sırayla */
  async function canParallel(signal) {
    try { const eng = await App.engine.resolve(signal); return !!eng && eng.kind !== "local"; } catch (e) { return false; }
  }

  /** İlk 3 dengeli soru hemen önizlenir; kalan 3 parti (kolay/orta/zor) bulutta paralel üretilir; 12'lik havuz saklanır. */
  async function generatePool(grade, subject, unit, outcome, options) {
    options = options || {};
    const cacheKey = JSON.stringify([grade.id, subject.id || L(subject.name), unit.id || L(unit.name), outcome.id || L(outcome.title), App.i18n.lang, lessonText(outcome).slice(0, 2400)]);
    // Kalıcı önbellek yalnızca çağıran isterse (konu testi): araştırma modu yalnız kendi deposuna yazar
    if (options.cache && !options.fresh) {
      const stored = await loadPool(cacheKey);
      if (stored) {
        if (options.onProgress) options.onProgress({ ready: stored.questions.length, total: stored.questions.length, questions: stored.questions.slice() });
        if (stored.questions.length < POOL_SIZE && !options.noRefresh) refreshPool(grade, subject, unit, outcome, cacheKey, stored);
        return { data: { questions: stored.questions }, model: stored.model, cached: true };
      }
    }
    if (options.cache) return quickPool(grade, subject, unit, outcome, cacheKey, options);
    const cached = pendingPools.get(cacheKey);
    let questions = cached && Date.now() - cached.at < 600000 ? cached.questions.slice() : [];
    const next = questions.length ? cached.next : 0, models = new Set(cached && questions.length ? cached.models : []);
    if (questions.length && options.onProgress) options.onProgress({ ready: questions.length, total: 12, questions: questions.slice() });
    const signature = q => q.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
    // normalize() şıkları, cevap anahtarını ve zorluğu doğrular ("B" / "2" gibi değerleri çevirir). Gerekçe ve ipucu
    // isteğe bağlıdır (yoksa serbest gerekçe ve genel ipuçları kullanılır); eksik diye partiyi atmak yalnız gecikme getirir.
    const validGenerated = q => q.options.length === 5 && !!q.explain;
    const batchFor = async (difficulty, exclude) => {
      let batch = [], model = "";
      const excluded = new Set(exclude.map(signature));
      const select = data => {
        const candidates = normalize(data, true).filter(q => validGenerated(q) && !excluded.has(signature(q.q)));
        return difficulty ? candidates.filter(q => q.difficulty === difficulty).slice(0, 3)
          : [1, 2, 3].map(d => candidates.find(q => q.difficulty === d)).filter(Boolean);
      };
      for (let attempt = 0; attempt < 2; attempt++) {
        if (options.signal && options.signal.aborted) throw new Error("aborted");
        const pr = prompts(grade, subject, unit, outcome, { count: 3, difficulty, exclude });
        const res = await App.ai.generate(Object.assign({}, pr, {
          temperature: options.temperature == null ? 0.45 : options.temperature, maxTokens: 3600,
          signal: options.signal, onStage: options.onStage, onDelta: options.onDelta, arrayKey: 'questions',
          onPreview: items => {
            if (options.signal?.aborted || !options.onProgress) return;
            const preview = normalize({questions: questions.concat(select({questions:items}))}, true);
            options.onProgress({ready: preview.length, total:12, questions:preview, provisional:true});
          }
        }));
        batch = select(res.data); model = res.model;
        if (batch.length === 3) break;
      }
      if (batch.length < 3) throw new Error(t("quiz.badOutput"));
      return { batch, model };
    };
    const commit = (stage, batch, model) => {
      models.add(model);
      questions = normalize({ questions: questions.concat(batch) }, true);
      if (pendingPools.size >= 8) pendingPools.delete(pendingPools.keys().next().value);
      pendingPools.set(cacheKey, { at: Date.now(), next: stage + 1, questions: questions.slice(), models: Array.from(models) });
      if (options.onProgress) options.onProgress({ ready: questions.length, total: 12, questions: questions.slice() });
    };
    let stage = next;
    if (stage === 0) { const r = await batchFor(0, []); commit(0, r.batch, r.model); stage = 1; }
    if (stage < 4 && (await canParallel(options.signal))) {
      const exclude = questions.map((q) => q.q);
      const rest = [1, 2, 3].slice(stage - 1);
      const results = await Promise.all(rest.map((d) => batchFor(d, exclude)));
      results.forEach((r, k) => commit(stage + k, r.batch, r.model));
    } else {
      for (; stage < 4; stage++) { const r = await batchFor(stage, questions.map((q) => q.q)); commit(stage, r.batch, r.model); }
    }
    pendingPools.delete(cacheKey);
    if (questions.length < 12) throw new Error(t("quiz.badOutput"));
    const model = Array.from(models).join(" + ");
    if (options.cache) savePool(cacheKey, questions, model);
    return { data: { questions }, model };
  }

  // Normal study mode accepts every independently valid question. Research bank generation
  // above retains its fixed balance and explicit failure contract.
  async function quickPool(grade, subject, unit, outcome, cacheKey, options) {
    const session = {}, previous = pendingPools.get(cacheKey);
    let questions = previous && Date.now() - previous.at < 600000 ? previous.questions.slice() : [];
    const models = new Set();
    const report = () => options.onProgress?.({ ready: questions.length, total: 12, questions: questions.slice() });
    const add = (items, model) => {
      // Missing difficulty means the default study level, not a reason to discard a sound question.
      const prepared = Array.isArray(items) ? items.filter(q=>q && typeof q==='object').map(q=>{
        const difficulty=Number(q.difficulty || ({easy:1,kolay:1,medium:2,orta:2,hard:3,zor:3})[String(q.zorluk || '').toLowerCase()]);
        return {...q,difficulty:[1,2,3].includes(difficulty)?difficulty:2};
      }) : [];
      const safe = normalize({questions:prepared}, true).filter(q => !!q.explain);
      const all = normalize({questions:questions.concat(safe)}, true);
      // An oversized response may group questions by difficulty. Sample every
      // available level before capping the pool, preserving real answer keys.
      const groups=[1,2,3].map(d=>all.filter(q=>q.difficulty===d));
      questions=[];
      for(let round=0;questions.length<12 && groups.some(g=>g.length>round);round++) {
        for(const group of groups)if(group[round] && questions.length<12)questions.push(group[round]);
      }
      if (model) models.add(model);
      if (pendingPools.size >= 8 && !pendingPools.has(cacheKey)) pendingPools.delete(pendingPools.keys().next().value);
      pendingPools.set(cacheKey,{at:Date.now(),questions:questions.slice(),models:[...models],next:0});
      report();
    };
    const request = App.aiRequest?.scope(options.signal,{connectMs:75000,totalMs:75000});
    const signal = request?.signal || options.signal;
    const batch = async count => {
      if (signal?.aborted) return;
      const pr = prompts(grade,subject,unit,outcome,{count,exclude:questions.map(q=>q.q)});
      let complete = [];
      try {
        const task = App.ai.generate({...pr, session, maxAttempts:1, temperature:0.3, maxTokens:6000,
          signal, onStage:options.onStage, onDelta:options.onDelta, arrayKey:'questions',
          onPreview:items=>{if(signal?.aborted||!Array.isArray(items)||!items.length)return;complete=items;if(options.progressive)add(items,'');else options.onProgress?.({ready:questions.length+normalize({questions:items},false).length,total:12,questions:questions.concat(normalize({questions:items},false)),provisional:true});}
        });
        const res = request ? await request.wait(task) : await task;
        add(Array.isArray(res.data)?res.data:res.data?.questions || res.data?.sorular || [],res.model);
      } catch (error) {
        if (options.signal?.aborted) throw error;
        // Only complete, validated objects survive a malformed or interrupted response.
        add(complete, '');
      }
    };
    try {
      if (questions.length < N) await batch(options.progressive?3:6);
      if (questions.length < N && !signal?.aborted) await batch(options.progressive?Math.min(6,12-questions.length):Math.max(4,12-questions.length));
      if (questions.length < N && !signal?.aborted) await batch(Math.max(3,12-questions.length));
      if (options.signal?.aborted) throw new Error('aborted');
      if (!questions.length) throw new Error(t('quiz.badOutput'));
      const model = [...models].join(' + ');
      if (questions.length >= N) { pendingPools.delete(cacheKey); await savePool(cacheKey,questions,model); }
      return {data:{questions},model,short:questions.length<N};
    } finally { request?.close(); }
  }

  /** Önbellekten açılan havuza arka planda 3 yeni soru ekler (hata sessizce yok sayılır) */
  const refreshing = new Set();
  async function refreshPool(grade, subject, unit, outcome, cacheKey, stored) {
    if (refreshing.has(cacheKey)) return;
    refreshing.add(cacheKey);
    try {
      const pr = prompts(grade, subject, unit, outcome, { count: 3, difficulty: 0, exclude: stored.questions.map((q) => q.q) });
      const res = await App.ai.generate(Object.assign({}, pr, { temperature: 0.7 }));
      const fresh = normalize(res.data, true).filter((q) => !stored.questions.some((p) => p.q === q.q));
      if (fresh.length) await savePool(cacheKey, normalize({ questions: stored.questions.concat(fresh) }, true), stored.model);
    } catch (e) { /* arka plan yenilemesi isteğe bağlıdır */ }
    finally { refreshing.delete(cacheKey); }
  }

  const outcomeLabel = (grade, subject, unit, outcome) =>
    C().gradeName(grade) + " · " + L(subject.name) + " · " + L(outcome.title);

  async function render(view, p) {
    let testSize = N;
    const epoch = ++renderEpoch;
    const myHash = location.hash;
    const gone = () => epoch !== renderEpoch || location.hash !== myHash;
    const grade = C().findGrade(p[0]);
    const subject = grade && C().findSubject(p[0], p[1]);
    const unit = subject && subject.units.find((u) => u.id === p[2]);
    const outcome = unit && unit.outcomes.find((k) => k.id === p[3]);
    if (!outcome) { App.router.go("konular"); return; }
    const key = C().key(grade.id, subject.id, unit.id, outcome.id);
    const back = "#/konular/" + key;
    App.setTitle(t("quiz.title"));
    const ctrl = new AbortController(), backgroundCtrl=new AbortController();
    ctrl.signal.addEventListener("abort",()=>backgroundCtrl.abort(),{once:true});
    const research = null;   // 1.98.8: Araştırma modu kaldırıldı
    const hintsEnabled = !research || research.policy.hints;
    const history = research ? [] : await App.db.getAll("quizzes");
    if (gone()) return;
    let draft = !research && App.learning182Model ? await App.db.get("meta", "quizDraft:"+key).catch(()=>null) : null;
    if(draft && (!App.learning182Model.validDraft(draft,key) || await App.db.get("quizzes",draft.quizId))) draft=null;
    if(draft && (normalize({questions:draft.pool},true).length!==draft.pool.length || normalize({questions:draft.questions},true).length!==draft.questions.length)) draft=null;
    const supportPhase=research?'standard':draft?.supportPhase||App.learning182Model?.support(history,key)||'guided';
    const startAbility = draft ? draft.startAbility : research ? 2 : App.adaptive.initial(history, key);
    let ability = draft ? draft.ability : startAbility;
    const used = new Set();
    let pool = [], backgroundDone=!!research, startedTest=false;
    const availability=new Set();
    const wake=()=>{for(const resolve of availability)resolve();availability.clear();};
    const merge=items=>{const seen=new Set(pool.map(q=>q.q.trim().toLocaleLowerCase().replace(/\s+/g,' ')));for(const q of items||[]){const sig=q.q.trim().toLocaleLowerCase().replace(/\s+/g,' ');if(!seen.has(sig)){seen.add(sig);pool.push(q);}}wake();};
    const backgroundStatus=()=>{if(gone()||!startedTest)return;const el=view.querySelector('#qBackground');if(!el)return;const label=el.querySelector('[role=status]');if(backgroundDone){testSize=Math.min(N,pool.length);const size=view.querySelector('[data-quiz-size]');if(size&&!research)size.textContent=t('quiz.sub',{n:testSize});label.textContent=pool.length<N?(App.i18n.lang==='tr'?'Üretim durdu; '+pool.length+' geçerli soruyla devam ediliyor.':'Generation stopped; continuing with '+pool.length+' valid questions.'):(App.i18n.lang==='tr'?'Sorular hazır.':'Questions ready.');el.querySelector('button').hidden=true;}else label.textContent=App.i18n.lang==='tr'?pool.length+' soru hazır; kalanlar arka planda hazırlanıyor.':pool.length+' questions ready; the rest are being prepared.';};
    const stopBackground=()=>{backgroundDone=true;backgroundCtrl.abort();backgroundStatus();wake();};

    const head = () =>
      '<div class="page-head"><div>' +
        '<nav class="crumbs"><a href="' + back + '">' + App.icon("chevronL") + esc(L(outcome.title)) + "</a></nav>" +
        '<h1 style="margin-top:8px">' + esc(t("quiz.title")) + "</h1><p data-quiz-size>" + esc(t(research ? "research.offlineBank" : "quiz.sub", { n: testSize })) + "</p></div></div>";

    const loading = (model) => {
      view.innerHTML = '<div class="page page--narrow">' + head() +
        '<div class="card quiz-loading"><div class="stage"><span class="spinner"></span>' + App.icon("sparkle") +
        "<span>" + esc(t("quiz.generating")) + "</span>" + (model ? "<code>" + esc(model) + "</code>" : "") + '<span class="stage__time" id="qTime"></span></div>' +
        '<p class="hint">' + esc(t("quiz.generatingHint")) + '</p><div id="qGeneration"></div></div></div>';
      App.hydrateIcons(view);
    };
    loading("");
    const generation = App.generation.mount(view.querySelector("#qGeneration"), N, () => ctrl.abort());
    const stopGenerationGuard = App.generation.guard(ctrl);
    const started = Date.now();
    const tick = setInterval(() => { const el = view.querySelector("#qTime"); if (el) el.textContent = t("ai.seconds", { n: Math.round((Date.now() - started) / 1000) }); }, 1000);

    let questions = [], model = "";
    try {
      if(draft){
        pool=draft.pool;model=draft.model;backgroundDone=true;testSize=Math.min(draft.testSize||N,pool.length);
        if(pool.length<N && (draft.testSize||N)>=N){
          backgroundDone=false;testSize=N;
          generatePool(grade,subject,unit,outcome,{cache:true,progressive:true,signal:backgroundCtrl.signal,onProgress:info=>{if(!gone()&&!backgroundCtrl.signal.aborted&&!info.provisional){merge(info.questions);backgroundStatus();}}})
          .then(res=>{if(!gone()&&!backgroundCtrl.signal.aborted)merge(res.data.questions);}).catch(()=>{})
          .finally(()=>{backgroundDone=true;backgroundStatus();wake();});
        }
      }
      else if (research) { pool = research.session.bank; model = t("research.offlineBank"); }
      else {
        let readyResolve;
        const ready=new Promise(resolve=>{readyResolve=resolve;});
        const full=generatePool(grade, subject, unit, outcome, { cache: true, progressive:true, signal: backgroundCtrl.signal,
          onDelta:()=>{if(!gone()&&!startedTest)generation.stream();},onProgress:info=>{
            if(gone()||backgroundCtrl.signal.aborted)return;
            if(!info.provisional){merge(info.questions);if(pool.length>=3)readyResolve(null);}
            if(!startedTest)generation.update(info);else backgroundStatus();
          }
        }).then(res=>{if(!gone()&&!backgroundCtrl.signal.aborted){merge(res.data.questions);model=res.model||model;}return res;},error=>{if(ctrl.signal.aborted||!pool.length)throw error;return null;}).finally(()=>{backgroundDone=true;backgroundStatus();wake();});
        // First three complete objects pass the normal schema validator before becoming answerable.
        await Promise.race([ready,full]);
        if(gone()){ctrl.abort();clearInterval(tick);stopGenerationGuard();return;}
        if(!pool.length)throw new Error(t('quiz.badOutput'));
        full.catch(()=>{}); // handled above; route cancellation cannot create an unhandled rejection
        model=model||(App.i18n.lang==='tr'?'Yapay zekâ':'AI');
        if(backgroundDone)testSize=Math.min(N,pool.length);
      }
    } catch (e) {
      stopGenerationGuard();
      clearInterval(tick);
      if (gone()) return;
      if (ctrl.signal.aborted) {
        // Öğrenci kendisi vazgeçti: hata değil, sakin bir durum ve tek dokunuşla yeniden başlatma.
        view.innerHTML = '<div class="page page--narrow">' + head() + '<section class="card quiz-cancelled" role="status"><h2>' + esc(t("gen.cancelledTitle")) + "</h2><p>" + esc(t("gen.cancelled")) + '</p><div class="page-head__actions">' +
          '<button class="btn btn--primary" type="button" id="qRetry">' + App.icon("refresh") + esc(t("gen.restart")) + '</button><a class="btn" href="' + back + '">' + esc(t("quiz.backToLesson")) + "</a></div></section></div>";
        App.hydrateIcons(view);
        view.querySelector("#qRetry").addEventListener("click", () => App.router.refresh());
        return () => ctrl.abort();
      }
      if (!research) {
        const ct=outcome.content || {};
        view.innerHTML='<div class="page page--narrow">'+head()+'<section class="card"><h2>'+esc(App.i18n.lang==='tr'?'Konu çalışmasına devam et':'Continue studying')+'</h2><p>'+esc(App.i18n.lang==='tr'?'Yapay zekâ şu anda test hazırlayamadı. Bu konunun örnekleriyle çalışabilir veya yeniden deneyebilirsin.':'The AI could not prepare a test right now. Use the lesson examples or try again.')+'</p>'+(ct.ornekler||[]).slice(0,5).map(x=>'<details><summary>'+esc(plain(L(x.soru)))+'</summary><div class="md">'+App.markdown.render(L(x.cozum)||'')+'</div></details>').join('')+'<div class="mis__actions"><a class="btn btn--primary" href="'+back+'">'+esc(t('quiz.backToLesson'))+'</a><button class="btn" id="qRetry">'+esc(t('ai.retry'))+'</button></div></section></div>';
        view.querySelector('#qRetry').onclick=()=>App.router.refresh();
        return ()=>ctrl.abort();
      }
      view.innerHTML = '<div class="page page--narrow">' + head() +
        '<div class="msg__error"><b>' + esc(t("quiz.failed")) + "</b><p>" + esc(errorText(e)) + '</p><div class="msg__error-actions">' +
        '<button class="btn btn--sm" type="button" id="qRetry">' + App.icon("refresh") + esc(t("ai.retry")) + '</button><a class="btn btn--sm btn--ghost" href="' + back + '">' + esc(t("quiz.backToLesson")) + "</a></div></div></div>";
      App.hydrateIcons(view);
      view.querySelector("#qRetry").addEventListener("click", () => App.router.refresh());
      return () => ctrl.abort();
    }
    clearInterval(tick);
    if (gone()) {ctrl.abort();stopGenerationGuard();return;}

    if (testSize < N) App.ui.toast(App.i18n.lang==='tr' ? testSize+' geçerli soruyla kısa test hazırlandı.' : 'A short test with '+testSize+' valid questions is ready.');
    const answers = [], observations = [], indices = [], questionStarted = [];
    let researchResult = null;
    let finished = false, committing = false, finalAnswerLocked = false;
    let savedQuiz = false;
    const savedMistakes = new Set(), mistakeIds = new Map();
    const quizId = draft ? draft.quizId : uid("quiz");
    let current = draft ? draft.current : 0;
    let checkpointEnabled=!research,checkpointQueue=Promise.resolve();
    function checkpoint(){
      if(!checkpointEnabled || !questions.length || finished || research)return checkpointQueue;
      const row={id:"quizDraft:"+key,schema:1,key,quizId,supportPhase,at:new Date().toISOString(),pool:pool.slice(),model,testSize,ability,startAbility,current,questions:questions.slice(),answers:answers.slice(),observations:observations.map((o,i)=>({...o,elapsedMs:i===current?Math.min(86400000,(o.elapsedMs||0)+Date.now()-questionStarted[i]):o.elapsedMs})),indices:indices.slice(),used:[...used]};
      checkpointQueue=checkpointQueue.catch(()=>{}).then(()=>App.db.put("meta",row)).catch(()=>{if(!gone())App.ui.toast(App.i18n.lang==='tr'?'Taslak kaydedilemedi. Depolama alanını kontrol et.':'Could not save draft; check storage.','error');});return checkpointQueue;
    }
    function appendQuestion() {
      if(used.size>=pool.length)return false;
      const selected = research && !research.policy.adaptive ? { q: pool[questions.length], i: questions.length } : App.adaptive.pick(pool, used, ability);
      used.add(selected.i); indices.push(selected.i); questions.push(selected.q); answers.push(-1);
      observations.push(App.metacognition.observation()); questionStarted.push(Date.now());return true;
    }
    if(draft){questions.push(...draft.questions);answers.push(...draft.answers);observations.push(...draft.observations);indices.push(...draft.indices);draft.used.forEach(x=>used.add(x));questions.forEach(()=>questionStarted.push(Date.now()));}
    else appendQuestion();

    function qHtml(q, i) {
      return '<section class="card quiz-q"' + (i!==current ? ' hidden' : '') + ' data-i="' + i + '"><div class="quiz-q__head"><b>' + esc(t("quiz.question", { n: i + 1 })) + '</b><span class="quiz-q__mark"></span></div>' +
        '<div class="md quiz-q__text">' + App.markdown.render(q.q) + "</div>" +
        '<ol class="opts">' + q.options.map((o, j) =>
          '<li><button type="button" class="opt" data-q="' + i + '" data-o="' + j + '"><span class="opt__letter">' + LETTERS[j] + '</span><span class="opt__text md">' + inline(o) + "</span></button></li>").join("") + "</ol>" +
        App.metacognition.fieldsHtml(q, i) + (hintsEnabled ?
          (!research && supportPhase==="independent" ? '<details class="fading182"><summary>'+esc(App.i18n.pick("Önce kendin dene; gerekirse ipucunu aç", "Try independently first; open hints if needed", "Versuche es zuerst selbst; Hinweise bei Bedarf öffnen"))+'</summary>'+App.scaffolding.html(i)+'</details>' : App.scaffolding.html(i)) : '') +
        '<div class="quiz-q__explain" hidden></div></section>';
    }

    view.innerHTML = '<div class="page page--narrow">' + head() +
      '<div class="quiz-meta hint">' + esc(t("quiz.madeBy", { model })) + "</div>" +
      (!research ? '<p class="hint" id="support182">'+esc(App.i18n.pick("Destek önerisi: ","Suggested support: ","Empfohlene Hilfe: "))+esc(supportPhase==='guided'?App.i18n.pick("rehberli; ipuçları açıkça sunulur.","guided; hints are prominent.","geführt; Hinweise sind sichtbar."):supportPhase==='light'?App.i18n.pick("hafif; önce kendi çözüm adımını dene, gerekirse ipucu iste.","light; try your own step before requesting hints.","leicht; versuche einen eigenen Schritt, Hinweise bei Bedarf."):App.i18n.pick("bağımsız; önce kendin dene. Tüm ipuçlarını yine açabilirsin.","independent; try first. All hints remain available.","selbstständig; versuche es zuerst. Alle Hinweise bleiben verfügbar."))+'</p>' : '') +
      (research ? '<p class="research-banner">' + esc(t("research.active", { group: research.policy.group })) + '</p>' : '') +
      (!research?'<div class="card quiz-background" id="qBackground"><span role="status"></span><button class="btn btn--sm" id="qStopGeneration" type="button">'+esc(App.i18n.lang==='tr'?'Eldeki sorularla devam et':'Continue with available questions')+'</button></div>':'') +
      '<p class="hint adaptive-help">' + esc(t(research ? "research.testIntro" : "adaptive.intro")) + '</p><div id="adaptiveQuestions">' + questions.map(qHtml).join("") + '</div>' +
      '<div class="quiz-finish card"><span class="hint" id="qProgress" role="status" aria-live="polite"></span><button class="btn btn--ghost" type="button" id="qSkip">' + esc(t("adaptive.skip")) + '</button><button class="btn btn--primary" type="button" id="qFinish">' + App.icon("check") + esc(t("adaptive.next")) + "</button></div>" +
      '<div id="qResult"></div></div>';
    App.hydrateIcons(view);

    startedTest=true;backgroundStatus();
    const progress = () => {
      view.querySelector("#qProgress").textContent = t("adaptive.progress", { n: current + 1, total: testSize, level: t("adaptive.level" + questions[current].difficulty) });
      const next = view.querySelector("#qFinish");
      next.textContent = t(current === testSize - 1 ? "quiz.finish" : "adaptive.next");
      next.disabled = answers[current] < 0 || !App.metacognition.ready(questions[current], observations[current]);
    };
    if(draft){
      questions.forEach((q,i)=>{
        const sec=view.querySelector('.quiz-q[data-i="'+i+'"]'),o=observations[i];
        sec.querySelectorAll('.opt').forEach(b=>b.classList.toggle('is-picked',+b.dataset.o===answers[i]));
        sec.querySelectorAll('[data-reason]').forEach(el=>el.checked=+el.value===o.reasonChoice);
        sec.querySelectorAll('[data-confidence]').forEach(el=>el.checked=+el.value===o.confidence);
        const text=sec.querySelector('[data-reason-text]');if(text)text.value=o.reasonText||'';
        for(let h=0;h<o.hintLevel;h++)sec.querySelector('#hint-panel-'+i)?.insertAdjacentHTML('beforeend','<li>'+App.markdown.render(App.scaffolding.texts(q)[h])+'</li>');
        const hint=sec.querySelector('[data-hint]');if(hint){hint.disabled=o.hintLevel>=3;hint.textContent=t(o.hintLevel>=3?'hint.usedAll':'hint.next',{n:o.hintLevel+1});}
      });
      App.ui.toast(App.i18n.pick("Yarım kalan testin geri yüklendi.","Your unfinished quiz was restored.","Dein unvollständiger Test wurde wiederhergestellt."));
    }
    progress();checkpoint();
    const saveOnHide=()=>checkpoint();window.addEventListener("pagehide",saveOnHide);

    const onInput = (e) => {
      if (finished || committing || finalAnswerLocked) return;
      const el = e.target, o = observations[current];
      if (Number(el.dataset.reason) === current) o.reasonChoice = Number(el.value);
      else if (Number(el.dataset.confidence) === current) o.confidence = Number(el.value);
      else if (Number(el.dataset.reasonText) === current) o.reasonText = el.value.slice(0, 800);
      else return;
      progress();checkpoint();
    };
    view.addEventListener("change", onInput); view.addEventListener("input", onInput);
    const onClick = async (e) => {
      if(e.target.closest('#qStopGeneration')){stopBackground();if(!committing)progress();return;}
      const hintButton = e.target.closest("[data-hint]");
      if (hintButton && hintsEnabled && !finished && !committing && !finalAnswerLocked && Number(hintButton.dataset.hint) === current) {
        const o = observations[current];
        const text = App.scaffolding.consume(questions[current], o, Date.now() - questionStarted[current]);
        if (text) {
          view.querySelector("#hint-panel-" + current).insertAdjacentHTML("beforeend", '<li><b>' + esc(t("hint.step", { n: o.hintLevel })) + '</b><div class="md">' + App.markdown.render(text) + '</div></li>');
          hintButton.setAttribute("aria-expanded", "true");
          hintButton.textContent = t(o.hintLevel === 3 ? "hint.usedAll" : "hint.next", { n: o.hintLevel + 1 });
          hintButton.disabled = o.hintLevel === 3; checkpoint();
        }
        return;
      }
      const sb = e.target.closest("[data-sim-i]");
      if (sb) {
        const q = questions[Number(sb.dataset.simI)];
        App.similar.open({ q: q.q, options: q.options, answer: q.answer, explain: q.explain, label: outcomeLabel(grade, subject, unit, outcome), key });
        return;
      }
      const fq = e.target.closest("[data-fb-q]");
      if (fq && App.feedback) {
        const i = Number(fq.dataset.fbQ);
        App.feedback.onQuestion(fq, questions[i], { key, label: outcomeLabel(grade, subject, unit, outcome), model, chosen: answers[i] });
        return;
      }
      const b = e.target.closest(".opt[data-q]");
      if (b && !finished && !committing && !finalAnswerLocked && Number(b.dataset.q) === current) {
        const i = Number(b.dataset.q), j = Number(b.dataset.o);
        answers[i] = answers[i] === j ? -1 : j;                  // aynı şıkka tekrar basınca boş bırak
        view.querySelectorAll('.opt[data-q="' + i + '"]').forEach((x) => x.classList.toggle("is-picked", Number(x.dataset.o) === answers[i]));
        progress();checkpoint();
        return;
      }
      const skip = e.target.closest("#qSkip");
      if ((skip || e.target.closest("#qFinish")) && !finished && !committing) {
        if (!skip && !finalAnswerLocked && (answers[current] < 0 || !App.metacognition.ready(questions[current], observations[current]))) return;
        committing = true;
        if (skip && !finalAnswerLocked) answers[current] = -1;
        observations[current].elapsedMs = Math.min(86400000, Math.max(0, (observations[current].elapsedMs||0)+Date.now() - questionStarted[current]));
        while(!backgroundDone && current<N-1 && pool.length<=questions.length){
          view.querySelector('#qProgress').textContent=App.i18n.lang==='tr'?'Sıradaki soru hazırlanıyor; istersen eldeki sorularla bitirebilirsin.':'Preparing the next question; you can finish with the available questions.';
          view.querySelectorAll('.quiz-finish button').forEach(x=>x.disabled=true);
          await new Promise(resolve=>availability.add(resolve));
          if(gone()||ctrl.signal.aborted)return;
        }
        if(backgroundDone)testSize=Math.min(N,pool.length);
        if (current < testSize - 1) {
          ability = App.adaptive.update(ability, questions[current].difficulty, answers[current] === questions[current].answer, App.metacognition.evidence(questions[current], answers[current], observations[current]));
          view.querySelector('.quiz-q[data-i="' + current + '"]').hidden = true;
          current++;
          appendQuestion();checkpoint();
          view.querySelector("#adaptiveQuestions").insertAdjacentHTML("beforeend", qHtml(questions[current], current));
          App.hydrateIcons(view);
          view.querySelector('#qSkip').disabled=false;
          progress();
          const first = view.querySelector('.quiz-q[data-i="' + current + '"] .opt');
          if (first) first.focus();
          committing = false;
        } else {
          finalAnswerLocked = true;
          view.querySelectorAll(".quiz-finish button").forEach((x) => { x.disabled = true; });
          try { await finish(); finished = true; }
          catch (error) {
            if (gone()) return;
            App.ui.toast(t("adaptive.saveFailed"));
            console.error(error);
            view.querySelector("#qFinish").disabled = false;
          }
          committing = false;
        }
      }
    };
    view.addEventListener("click", onClick);

    async function finish() {
      if(gone()||ctrl.signal.aborted)return;
      if(!backgroundDone)stopBackground();
      const label = outcomeLabel(grade, subject, unit, outcome);
      const adaptive = App.adaptive.result(questions, answers, startAbility, observations);
      const metacognition = App.metacognition.summarize(questions, answers, observations);
      const counts = { correct: 0, wrong: 0, empty: 0 };
      questions.forEach((q, i) => { counts[answers[i] === q.answer ? "correct" : answers[i] < 0 ? "empty" : "wrong"]++; });
      if (research) {
        if (!savedQuiz) {
          researchResult = await App.research.saveResult(research, indices, observations.map((o, i) => Object.assign({}, o, { chosen: answers[i] })));
          savedQuiz = true;
        }
      } else {
        for (let i = 0; i < questions.length; i++) {
          const q = questions[i];
          if (answers[i] !== q.answer && !savedMistakes.has(i)) {
            const mistake = await App.mistakes.add({ source: "quiz", key, label, q: q.q, options: q.options, answer: q.answer, chosen: answers[i], explain: q.explain });
            mistakeIds.set(i,mistake.id);
            savedMistakes.add(i);
          }
        }
        if (!savedQuiz) {
          await App.db.put("quizzes", Object.assign({ id: quizId, key, label, date: new Date().toISOString(), total: questions.length, model, adaptive, metacognition,
            questions: questions.map((q, i) => Object.assign({}, q, { chosen: answers[i], observation: observations[i], supportPhase })) }, counts));
          savedQuiz = true;
        }
      }
      if(!research){checkpointEnabled=false;await checkpointQueue;await App.db.remove("meta","quizDraft:"+key);if(App.prefs.get("learningLastActivity",{}).path==="test/"+key)App.prefs.set("learningLastActivity",null);}
      if (gone()) return;
      let correct = 0, wrong = 0, empty = 0;
      const missed = [];
      questions.forEach((q, i) => {
        const a = answers[i];
        const ok = a === q.answer;
        if (ok) correct++; else if (a < 0) empty++; else wrong++;
        const sec = view.querySelector('.quiz-q[data-i="' + i + '"]');
        sec.hidden = false;
        sec.querySelectorAll("input, textarea, [data-hint]").forEach((el) => { el.disabled = true; });
        sec.classList.add(ok ? "is-right" : "is-missed");
        sec.querySelector(".quiz-q__mark").innerHTML = App.icon(ok ? "checkCircle" : "xCircle") + esc(ok ? t("quiz.right") : a < 0 ? t("quiz.blank") : t("quiz.wrong"));
        sec.querySelectorAll(".opt").forEach((x) => {
          const j = Number(x.dataset.o);
          x.disabled = true;
          if (j === q.answer && (ok || research)) x.classList.add("is-correct");
          else if (j === a) x.classList.add("is-wrong");
        });
        if (q.explain) { const ex = sec.querySelector(".quiz-q__explain"); ex.hidden = false; ex.innerHTML = "<b>" + esc(t("cur.solution")) + '</b><div class="md">' + App.markdown.render(q.explain) + "</div>"; }
        const evaluation = App.metacognition.evaluate(q, a, observations[i]);
        sec.insertAdjacentHTML("beforeend", '<p class="meta-question-result">' + esc(t("meta.category." + evaluation.category)) + ' · ' + esc(t("meta.hintUse", { n: evaluation.hintLevel })) + '</p>' +
          (App.metacognition.reasonSchema(q) && (ok || research) ? '<p class="hint">' + esc(t("meta.expectedReason")) + ' ' + esc(q.reasonOptions[q.reasonAnswer]) + '</p>' : ''));
        if (!ok) missed.push({ q, a });
        sec.insertAdjacentHTML("beforeend", '<div class="quiz-q__more">' + (!ok && !research ? '<button class="btn btn--sm btn--ghost" type="button" data-sim-i="' + i + '">' + App.icon("layers") + esc(t("sim.button")) + "</button>" : "") +
          (!ok && !research && mistakeIds.has(i) && App.mistakeLab ? App.mistakeLab.button(mistakeIds.get(i)) : "") +
          (App.feedback && !research ? App.feedback.questionButtonHtml(i) : "") + "</div>");
      });
      App.hydrateIcons(view);
      const finishBar = view.querySelector(".quiz-finish");
      if (finishBar) finishBar.remove();

      // Yanlışların türünü (kavram/işlem/dikkat…) arka planda yapay zekâya sınıflandırt
      if (!research && missed.some((x) => x.a >= 0)) App.mistakes.classifyPending().catch(() => {});
      const pct = Math.round((correct / questions.length) * 100);
      const res = view.querySelector("#qResult");
      // Sonuçtan sonra tek belirgin adım: yanlış varsa tekrar, yoksa sıradaki konu.
      const flat = subject.units.flatMap((u) => u.outcomes.map((o) => [u.id, o.id]));
      const after = flat[flat.findIndex(([u, o]) => u === unit.id && o === outcome.id) + 1];
      const nextStep = missed.length ? '<a class="btn btn--primary" href="#/yanlislar">' + App.icon("refresh") + esc(App.i18n.pick("Yanlışlarını tekrar et", "Review your mistakes", "Fehler wiederholen")) + "</a>"
        : after ? '<a class="btn btn--primary" href="#/konular/' + grade.id + "/" + subject.id + "/" + after.join("/") + '">' + App.icon("chevron") + esc(t("cur.next")) + "</a>" : "";
      res.innerHTML =
        '<section class="card quiz-result"><div class="quiz-score"><span class="quiz-score__big">' + correct + "<small>/" + questions.length + "</small></span>" +
          '<span class="hint">' + esc(t("quiz.summary", { c: correct, w: wrong, e: empty, pct })) + "</span></div>" +
          '<p class="adaptive-summary">' + esc(t("adaptive.result", { score: adaptive.score, level: t("adaptive.level" + adaptive.level) })) + '</p>' +
          '<p class="quiz-verdict">' + esc(pct >= 80 ? t("quiz.great") : pct >= 50 ? t("quiz.good") : t("quiz.review")) + "</p>" +
          (!research && missed.length ? '<p class="hint">' + App.icon("bookmark") + esc(t("quiz.addedToMistakes", { n: missed.length })) + "</p>" : "") +
          App.metacognition.summaryHtml(metacognition) +
          '<div class="mis__actions">' + (research ? '<button class="btn btn--primary" type="button" id="qResearchShare">' + esc(t("research.shareResult")) + '</button><a class="btn" href="#/arastirma">' + esc(t("research.title")) + '</a>' : nextStep + '<button class="btn" type="button" id="qAgain">' + App.icon("refresh") + esc(t("quiz.again")) + '</button>') +
          '<a class="btn" href="' + back + '">' + esc(t("quiz.backToLesson")) + "</a>" + "</div></section>";
      App.hydrateIcons(res);
      const again = res.querySelector("#qAgain");
      if (again) again.addEventListener("click", () => App.router.refresh());
      // Düşük puan: zorluğun kökü daha temel bir konuda olabilir (kök eksik analizi)
      if (!research && pct < 70) {
        const check = App.learningDiagnostics?.button(key);
        if (check) {
          const area = res.querySelector(".mis__actions");
          area.insertAdjacentHTML("beforeend", check);
          App.hydrateIcons(area);
        }
      }
      if (!research && pct < 70 && App.roots) App.roots.quizHintHtml(key).then((h) => {
        if (!h || !res.isConnected) return;
        const card = res.querySelector(".quiz-result");
        card.insertAdjacentHTML("beforeend", h);
        App.hydrateIcons(card);
      }).catch(() => {});
      res.scrollIntoView({ behavior: "smooth", block: "start" });
      App.ui.toast(t("quiz.saved"));
    }

    return () => { checkpoint();window.removeEventListener("pagehide",saveOnHide);startedTest=false;ctrl.abort();wake();stopGenerationGuard(); clearInterval(tick); view.removeEventListener("click", onClick); view.removeEventListener("input", onInput); view.removeEventListener("change", onInput); };
  }

  function errorText(e) {
    if (e && (e.name === "AbortError" || e.message === "aborted")) return t("gen.cancelled");
    const code = e && e.code;
    if (code === "no-key") return t("ai.err.nokeyBody");
    if (code === "no-audio") return t("fey.v.errNoAudio");
    if (code === "quota") return t("ai.err.quotaBody");
    if (code === "busy") return t("ai.err.busyBody");
    if (code === "offline") return t("ai.err.offlineTitle");
    if (code === "device") return t("ai.err.deviceTitle");
    if (code === "net") return t("ai.err.netBody");
    if (e instanceof SyntaxError || (e && e.message === "json")) return t("quiz.badOutput");
    return (e && e.message) || String(e);
  }

  /** Kazanım sayfasındaki "Konu sonu testi" kartı */
  async function cardHtml(key, href) {
    const list = (await App.db.getAll("quizzes")).filter((q) => q.key === key).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const last = list[0];
    const best = list.reduce((m, q) => Math.max(m, q.correct), 0);
    return '<section class="card lesson__section quiz-card"><h2>' + App.icon("quiz") + esc(t("quiz.title")) + "</h2>" +
      '<div class="quiz-card__row"><p class="hint">' + esc(last ? t("quiz.lastResult", { c: last.correct, total: last.total, date: App.utils.fmtDate(last.date.slice(0, 10)), n: list.length, best }) : t("quiz.cardIntro", { n: N })) + "</p>" +
      '<a class="btn btn--primary" href="' + href + '">' + App.icon("play") + esc(last ? t("quiz.newTest") : t("quiz.start", { n: N })) + '</a></div></section>';
  }

  App.router.register("test", render);
  App.quiz = { cardHtml, normalize, prompts, lessonText, errorText, generatePool };
})();
