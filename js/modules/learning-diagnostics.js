(function () {
  const D = App.learningDiagnostics, E = App.utils.esc, T = (...labels) => App.i18n.pick(...labels);
  const lessonOf = key => App.lessons.find(key);
  const titleOf = key => App.L(lessonOf(key)?.outcome.title) || "";
  const subjectOf = key => App.L(lessonOf(key)?.subject.name) || D.subjectOf({ key });
  const lessonLink = (key, title, classes = "btn") => '<a class="' + classes + '" href="#/konular/' + E(key) + '">' + E(title) + '</a>';
  const overridesKey = "crossSubjectSkillTags", resultsKey = "crossSubjectChecks";

  function choiceForm(items, submitLabel) {
    return '<form class="skill-check">' + items.map((item, i) => '<fieldset><legend>' + E(T(...item.prompt)) + '</legend>' +
      item.options.map((label, index) => '<label><input type="radio" name="skill' + i + '" value="' + index + '" required> ' + E(T(...label)) + '</label>').join("") +
      '</fieldset>').join("") + '<button type="submit" class="btn btn--primary">' + E(submitLabel) + '</button><p role="status" tabindex="-1"></p></form>';
  }

  function connect(form, items, onResult) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(form);
      const result = D.assess(items, items.map((_, i) => Number(data.get("skill" + i) ?? NaN)));
      const status = form.querySelector('[role="status"]');
      status.textContent = result.filter(Boolean).length + "/" + result.length + " · " + result.map((right, i) => right ? "" :
        T(...items[i].prompt) + " → " + T(...items[i].options[items[i].answer])).filter(Boolean).join(" · ") +
        (result.every(Boolean) ? T("İki yanıt da doğru.", "Both answers are correct.", "Beide Antworten sind richtig.") : "");
      onResult(result);
      status.focus();
    });
  }

  function hasCheck(key) {
    return Object.hasOwn(D.targets, key) && !!lessonOf(D.pairs[D.targets[key]].lesson);
  }
  function button(key) {
    if (!hasCheck(key)) return "";
    return '<a class="btn btn--primary" href="#/on-bilgi/' + E(key) + '">' + App.icon("roots") +
      E(T("Ön bilgilerimi kontrol et", "Check my prerequisites", "Vorwissen prüfen")) + '</a>';
  }
  D.button = button;
  App.router.register("on-bilgi", (view, params) => {
    const key = params.join("/");
    if (!hasCheck(key) || !lessonOf(key)) {
      view.innerHTML = '<div class="page">' + App.ui.empty("roots", T("Ön bilgi kontrolü", "Prerequisite check", "Vorwissensprüfung"),
        T("Bu kazanım için kısa kontrol henüz hazırlanmadı.", "A quick check is not available for this outcome yet.", "Für dieses Lernziel gibt es noch keinen Kurztest."), '<a class="btn" href="#/kok">' +
        E(T("Eksik analizini aç", "Open gap analysis", "Lückenanalyse öffnen")) + "</a>") + "</div>";
      return;
    }
    const check = D.pairs[D.targets[key]], title = T("Ön bilgi kontrolü", "Prerequisite check", "Vorwissensprüfung");
    App.setTitle(title);
    view.innerHTML = '<div class="page page--narrow"><header class="page-head"><div><h1>' + E(title) + '</h1><p>' + E(titleOf(key)) +
      '</p></div></header><section class="card prereq-check"><h2>' + E(titleOf(check.lesson)) + '</h2>' +
      choiceForm(check.items, T("Yanıtları kontrol et", "Check answers", "Antworten prüfen")) +
      '<div data-prereq-review hidden><p>' + E(T(...check.review)) + '</p>' +
      lessonLink(check.lesson, T("Ön konuyu tekrar et", "Review the prerequisite", "Grundlage wiederholen")) + '</div>' +
      lessonLink(key, T("Asıl konuya dön", "Return to the original topic", "Zum Ausgangsthema zurück")) +
      '<a class="btn" href="#/test/' + E(key) + '">' + E(T("Konu testini aç", "Open the topic quiz", "Thementest öffnen")) + '</a></section></div>';
    connect(view.querySelector("form"), check.items, result => {
      view.querySelector("[data-prereq-review]").hidden = result.every(Boolean);
    });
  });

  App.router.register("dersler-arasi-hatalar", async view => {
    const title = T("Dersler Arası Hata Haritası", "Cross-Subject Mistake Map", "Fächerübergreifende Fehlerkarte");
    App.setTitle(title);
    const page = document.createElement("div");
    page.className = "page";
    view.replaceChildren(page);
    const all = await App.db.getAll("mistakes");
    if (!page.isConnected) return;
    const overrides = { ...App.prefs.get(overridesKey, {}) };
    const results = { ...App.prefs.get(resultsKey, {}) };
    const records = all.filter(x => x.id && !x.demo && !x.sourceRefOnly && D.subjectOf(x) && x.q &&
      (!Number.isInteger(x.chosen) || (x.chosen >= 0 && x.chosen !== x.answer)));
    const tagChoices = [
      ["", [ "Otomatik", "Automatic", "Automatisch"]],
      ...Object.entries(D.skills).map(([id, value]) => [id, value.name]),
      ["none", ["Bu soruyu dahil etme", "Exclude this question", "Diese Aufgabe ausschließen"]]
    ];
    page.innerHTML = '<header class="page-head"><div><h1>' + E(title) + '</h1><p>' + E(T(
      "Yanlış defterinden, en az iki derste görülen benzer becerileri incele. Ortak beceriyi iki kısa soruyla kontrol et.",
      "Find skills appearing in mistakes from at least two subjects. Check each pattern with two short questions.",
      "Finde gemeinsame Fertigkeiten in Fehlern aus mindestens zwei Fächern und prüfe sie mit zwei kurzen Fragen.")) +
      '</p></div><a href="#/yanlislar" class="btn">' + App.icon("bookmark") + E(T("Yanlış defteri", "Mistake book", "Fehlerheft")) +
      '</a></header><div class="skill-grid"></div>' +
      (records.length ? '<details class="card"><summary>' + E(T("Son yanlışların beceri etiketlerini düzenle", "Edit skill tags for recent mistakes", "Fertigkeiten für letzte Fehler bearbeiten")) +
        '</summary><div class="yks-grid">' + records.slice().sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 30).map(row =>
          '<label class="field"><span class="field__label">' + E(subjectOf(row.key) + " · " + String(row.q).slice(0, 115)) + '</span><select class="input" data-skill-tag="' + E(row.id) + '">' +
          tagChoices.map(([id, name]) => '<option value="' + id + '"' + ((overrides[row.id] || "") === id ? " selected" : "") + ">" + E(T(...name)) + "</option>").join("") +
          '</select></label>').join("") + '</div></details>' : '');
    const grid = page.querySelector(".skill-grid");

    function paint() {
      const groups = D.crossSubject(records, overrides);
      grid.innerHTML = groups.length ? groups.map(group => {
        const { skill, evidence } = group, spec = D.skills[skill];
        return '<section class="card skill-card" data-skill="' + skill + '"><h2>' + E(T(...spec.name)) + '</h2><p>' +
          E([...new Set(evidence.map(item => subjectOf(item.row.key)))].join(" · ")) + '</p><p class="hint">' + evidence.length + " " +
          E(T("benzer kayıt. Otomatik eşleşmeler soru ve etiket metnine dayanır.", "similar records. Automatic matches use question and tag text.", "ähnliche Einträge. Automatische Treffer beruhen auf Frage- und Markierungstext.")) +
          '</p><details><summary>' + E(T("Örnekleri gör", "See examples", "Beispiele ansehen")) + '</summary><ul class="skill-evidence">' +
          evidence.slice(0, 12).map(({row, manual}) => '<li><b>' + E(subjectOf(row.key)) + ' · ' +
          E(manual ? T("Senin etiketin", "Your tag", "Deine Markierung") : T("Olası eşleşme", "Possible match", "Möglicher Treffer")) + '</b><br>' + E(String(row.q).slice(0, 260)) + '</li>').join("") +
          '</ul></details><details><summary>' + E(T("İki soruyla kontrol et", "Check with two questions", "Mit zwei Fragen prüfen")) +
          '</summary><p class="hint" data-skill-last>' + (Number.isInteger(results[skill]) ? E(T("Son sonuç", "Last result", "Letztes Ergebnis")) + " " + results[skill] + "/" + spec.items.length : '') +
          '</p>' + choiceForm(spec.items, T("Yanıtları kontrol et", "Check answers", "Antworten prüfen")) + '</details></section>';
      }).join("") : '<section class="card"><p>' + E(T(
        "Henüz farklı iki dersten eşleşen yanlış bulunmadı. Yanlışlarının dersini kazanım üzerinden kaydedebilir veya aşağıda beceri etiketi seçebilirsin.",
        "No matching mistakes from two subjects yet. Save new mistakes against a learning outcome or choose skill tags below.",
        "Bisher passen keine Fehler aus zwei verschiedenen Fächern zusammen. Ordne neue Fehler einem Lernziel zu oder wähle unten eine Fertigkeit.")) + '</p></section>';
      grid.querySelectorAll("[data-skill]").forEach(card => {
        const skill = card.dataset.skill, spec = D.skills[skill];
        connect(card.querySelector("form"), spec.items, result => {
          results[skill] = result.filter(Boolean).length;
          App.prefs.set(resultsKey, results);
          card.querySelector("[data-skill-last]").textContent = T("Son sonuç", "Last result", "Letztes Ergebnis") + " " + results[skill] + "/" + result.length;
        });
      });
    }
    page.addEventListener("change", event => {
      const id = event.target.dataset.skillTag;
      if (!id) return;
      if (event.target.value) overrides[id] = event.target.value;
      else delete overrides[id];
      App.prefs.set(overridesKey, overrides);
      paint();
    });
    paint();
  });
})();
