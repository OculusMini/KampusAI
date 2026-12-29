(function () {
  const M = App.studyMethodModel;
  const E = App.utils.esc;
  const T = (...text) => App.i18n.pick(...text);
  const route = M.route;
  const label = (method) => T(...M.labels[method]);
  const heading = () => T("Çalışma yöntemim", "My study method", "Meine Lernmethode");
  const link = (href, text, css = "btn") => '<a class="' + css + '" href="#/' + href + '">' + E(text) + "</a>";
  const date = (at) => new Intl.DateTimeFormat(App.i18n.locale, { dateStyle: "medium", timeStyle: "short" }).format(at);
  const activeTime = (ms) => ms > 0 ? Math.max(1, Math.round(ms / 1000)) + " " + T("sn", "sec", "Sek.") : "—";
  const trialId = (topic) => M.prefix + topic;
  const readRows = async () => (await Promise.all(Object.keys(M.topics).map(topic => App.db.get("meta", trialId(topic))))).filter(M.valid);

  // Serialize actions across tabs when the platform exposes Web Locks.
  function update(topic, apply) {
    const id = trialId(topic);
    const transaction = async () => {
      const saved = await App.db.get("meta", id);
      const next = apply(M.valid(saved) ? saved : null);
      if (next && next !== saved) await App.db.put("meta", next);
    };
    return navigator.locks ? navigator.locks.request(id, transaction) : transaction();
  }

  function resultHtml(rows, showRecommendation = true) {
    const report = M.report(rows);
    const recommendation = report.preferred ?
      T("Bugün ekranındaki matematik çalışmaları için önerilen sıra", "Recommended order for maths practice in Today", "Empfohlene Reihenfolge für Mathematikübungen unter Heute") + " · " + label(report.preferred)
      : report.pairs < 3 ? T("Kişisel öneri için üç konu karşılaştırmasını tamamla.", "Finish three comparisons for a personal recommendation.", "Schließe drei Vergleiche für eine persönliche Empfehlung ab.")
      : T("Sonuçlar birbirine yakın. İki yöntem arasında öneri oluşturmak için belirgin bir fark görülmedi.", "Results are close. There is no clear preference from these comparisons.", "Die Ergebnisse liegen eng beieinander. Daraus ergibt sich keine klare Empfehlung.");
    return '<section class="card method-section"><h2>' + E(T("Sonuçların", "Your results", "Deine Ergebnisse")) + '</h2><div class="method-results">' +
      M.conditions.map(method => {
        const counts = report.results[method];
        return '<article class="method-result"><h3>' + E(label(method)) + '</h3><dl><div><dt>' +
          E(T("Bir hafta sonraki doğruluk", "Accuracy after one week", "Genauigkeit nach einer Woche")) + '</dt><dd>' +
          (counts.total ? counts.correct + " / " + counts.total : "—") + '</dd></div><div><dt>' +
          E(T("Toplam çalışma süresi", "Total study time", "Gesamte Lernzeit")) + '</dt><dd>' + E(activeTime(counts.studyMs)) +
          '</dd></div></dl></article>';
      }).join("") + '</div>' + (showRecommendation ? '<p role="status">' + E(recommendation) + '</p>' : '') + '<p class="hint">' +
      E(T("Bu sonuçlar bu profildeki kısa çalışmalara dayanır. Süre, sayfanın açık kaldığı süreyi yaklaşık olarak gösterir. Dışarıdan alınan yardım ölçülemez.",
        "Results describe short sessions on this profile. Time approximates time with the page open. Help outside the app cannot be measured.",
        "Die Ergebnisse beschreiben kurze Sitzungen in diesem Profil. Zeiten sind Näherungswerte. Hilfe außerhalb der App wird nicht erfasst.")) + "</p></section>";
  }

  function overview(view, rows) {
    const byTopic = new Map(rows.map(row => [row.topic, row]));
    view.innerHTML = '<div class="page method-page"><header class="page-head"><div><h1>' + E(heading()) + '</h1><p>' +
      E(T("Benzer sorularla iki sırayı dene. Bir hafta sonra yeni soruları ipucusuz çöz ve sonuçlarını karşılaştır.",
        "Try two orders with similar questions. Return in a week to answer new questions without hints and compare.",
        "Teste zwei Reihenfolgen mit ähnlichen Aufgaben. Löse nach einer Woche neue Aufgaben ohne Hinweise und vergleiche.")) +
      '</p></div></header><section class="card method-section"><h2>' + E(T("Bir konu seç", "Choose a topic", "Wähle ein Thema")) +
      '</h2><div class="method-topics">' + Object.entries(M.topics).map(([topic, title]) => {
        const row = byTopic.get(topic);
        const state = row && M.state(row);
        const action = !state ? T("Başla", "Start", "Starten") :
          state.phase === "done" ? T("Sonucu gör", "See result", "Ergebnis ansehen") :
          state.phase === "waiting" ? T("Ölçüm tarihi", "Check date", "Prüftermin") :
          state.phase === "check" ? T("Yeni soruları çöz", "Answer new questions", "Neue Aufgaben lösen") :
          T("Devam et", "Resume", "Fortsetzen");
        return '<article class="method-result"><h3>' + E(T(...title)) + '</h3>' +
          (state?.phase === "waiting" ? '<p class="hint">' + E(date(state.due)) + '</p>' : '') +
          link(route + "/" + topic, action) + '</article>';
      }).join("") + '</div></section>' + resultHtml(rows) + "</div>";
  }

  function detail(topic, row) {
    const state = row && M.state(row);
    const top = '<header class="page-head"><div><h1 tabindex="-1">' + E(T(...M.topics[topic])) + '</h1><p>' +
      E(heading()) + '</p></div>' + link(route, T("Tüm konular", "All topics", "Alle Themen")) + '</header>';
    const section = (body) => top + '<section class="card method-section">' + body + "</section>";
    if (!state) return section('<p>' + E(T("İki kısa çalışmayı tamamla. İkinci ölçüm, ikisini bitirdikten yedi gün sonra açılır.", "Complete two short activities. The follow-up opens seven days after both are complete.", "Schließe zwei kurze Übungen ab. Sieben Tage später öffnet sich die Prüfung.")) +
      '</p><button type="button" class="btn btn--primary" data-method-start>' + E(T("Çalışmayı başlat", "Begin study", "Übung beginnen")) + '</button><p role="status" data-method-status></p>');
    if (state.phase === "waiting") return section('<h2>' + E(T("Sonraki ölçüm", "Next check", "Nächste Prüfung")) + '</h2><p>' + E(date(state.due)) + '</p><p class="hint">' +
      E(T("Bu tarihte dört yeni soru açılacak. Hazır olduğunda Bugün ekranında görünecek.", "Four new questions unlock at this time. Today will show them when ready.", "Zu diesem Zeitpunkt öffnen sich vier neue Aufgaben. Sie erscheinen unter Heute.")) + '</p>');
    if (state.phase === "done") return top + resultHtml([row], false);

    const check = state.phase === "check";
    const example = state.phase === "example";
    const title = check ? T("İpucusuz ölçüm", "Check without hints", "Prüfung ohne Hinweise") : label(state.step.method);
    const stage = (check ? state.index - 3 : state.index + 1) + " / 4";
    return section('<h2>' + E(title + " · " + stage) + '</h2><p class="method-question">' + E(T(...state.item.text)) + '</p>' +
      (example ? '<p class="method-solution">' + E(state.item.solution) + '</p>' : '') +
      '<form data-method-step data-index="' + state.index + '">' +
      (example ? '' : '<label class="field"><span>' + E(T("Yanıtın", "Your answer", "Deine Antwort")) +
        '</span><input class="input" name="answer" type="text" inputmode="numeric" autocomplete="off" maxlength="8" required></label>') +
      '<button type="submit" class="btn btn--primary">' + E(example ? T("Örneği inceledim", "I reviewed the example", "Beispiel angesehen") :
        T("Yanıtı kaydet", "Save answer", "Antwort speichern")) + '</button><p role="status" data-method-status></p></form>');
  }

  let sequence = 0;
  async function render(view, params) {
    const token = ++sequence;
    const current = App.router.current().path;
    const topic = Object.hasOwn(M.topics, params[0]) ? params[0] : null;
    const rows = await readRows();
    if (token !== sequence || App.router.current().path !== current) return;
    App.setTitle(heading());
    if (!topic) return overview(view, rows);
    const page = document.createElement("div");
    page.className = "page method-page";
    view.replaceChildren(page);
    let row = rows.find(item => item.topic === topic);
    let since = null, elapsed = 0, busy = false;
    const stop = () => {
      if (since != null) elapsed += performance.now() - since;
      since = null;
    };
    const tick = () => {
      stop();
      if (!document.hidden && !busy && page.querySelector("[data-method-step]")) since = performance.now();
    };
    const draw = () => {
      if (!page.isConnected || App.router.current().path !== current) return;
      page.innerHTML = detail(topic, row);
      elapsed = 0;
      tick();
    };
    async function save(event) {
      const form = event.target.closest("form[data-method-step]");
      const start = event.target.closest("[data-method-start]");
      if ((event.type === "submit" && !form) || (event.type === "click" && !start)) return;
      event.preventDefault();
      if (busy) return;
      stop();
      busy = true;
      const button = start || form.querySelector("button");
      button.disabled = true;
      const status = page.querySelector("[data-method-status]");
      const input = form?.elements.answer?.value;
      try {
        if (input != null && (!/^[+-]?\d{1,7}$/.test(input.trim()) || Math.abs(Number(input)) > 1000000)) {
          status.textContent = T("Tam sayı gir.", "Enter a whole number.", "Gib eine ganze Zahl ein.");
          form.elements.answer.focus();
          return;
        }
        await update(topic, (saved) => {
          if (start) return saved || M.create(topic, Math.floor(Math.random() * 1000000));
          if (!saved || saved.seed !== row?.seed || M.state(saved).index !== Number(form.dataset.index)) return saved;
          return M.answer(saved, input, elapsed);
        });
        row = await App.db.get("meta", trialId(topic));
        draw();
        page.querySelector("h1")?.focus();
      } catch (_) {
        status.textContent = T("Kayıt tamamlanamadı. Tekrar dene.", "Could not save. Try again.", "Speichern fehlgeschlagen. Versuche es erneut.");
      } finally {
        button.disabled = false;
        busy = false;
        tick();
      }
    }
    page.addEventListener("click", save);
    page.addEventListener("submit", save);
    document.addEventListener("visibilitychange", tick);
    draw();
    return () => {
      stop();
      document.removeEventListener("visibilitychange", tick);
      page.removeEventListener("click", save);
      page.removeEventListener("submit", save);
    };
  }
  App.router.register("calisma-yontemim", render);
})();
