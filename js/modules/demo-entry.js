/* Lightweight entry point for the optional sample student profile. */
(function () {
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  async function change(action) {
    await App.lazy.load("demo");
    await App.demoFixtures[action]();
    mark();
  }
  async function isLoaded() {
    return !!(await App.db.get("exams", "demo_tyt0").catch(() => null));
  }
  async function toggle() {
    try {
      if (await isLoaded()) {
        if (!await App.ui.confirm(T("Örnek öğrenci kayıtları silinsin mi?", "Remove the sample student records?"), T("Sil", "Remove"), true)) return;
        await change("clear");
      } else await change("load");
      App.router.refresh();
    } catch (_) {
      App.ui.toast(T("Örnek öğrenci verisi hazırlanamadı. Tekrar dene.", "Sample student data could not be prepared. Try again."));
    }
  }
  function examples(view) {
    const esc = App.utils.esc;
    const link = ([route, label]) => '<a class="btn" href="#/' + esc(route) + '">' + esc(label) + "</a>";
    const featured = [
      ["bugun", T("Bugünün örnek çalışma planı", "Sample plan for today")],
      ["sohbet/demo_chat1", T("Örnek yapay zekâ sohbeti", "Sample AI chat")],
      ["sohbet/demo_chat2", T("Denetim etiketi ve çapraz kontrol örneği", "Sample check label and cross-check", "Beispiel für Prüfvermerk und Gegenprüfung")],
      ["denemeler", T("TYT ve AYT deneme sonuçları", "TYT and AYT mock exam results", "Ergebnisse der TYT- und AYT-Probeprüfungen")],
      ["deneme-kocu/analiz/demo_coach", T("Turlama Koçu analizi", "Round coach analysis", "Analyse des Rundencoachs")],
      ["puan", T("Hedef bölüm ve gereken netler", "Target programme and required nets", "Zielstudiengang und nötige Netto-Punkte")],
      ["hedefim", T("İlgi envanteri sonucu", "Interest inventory result", "Ergebnis des Interessentests")],
      ["harita", T("Öğrenme haritası", "Learning map", "Lernkarte")],
      ["tekrar", T("Bugünkü tekrar sırası", "Today's review queue", "Heutige Wiederholungen")],
      ["derse-hazirlik", T("Yarınki derse hazırlık", "Prepare for tomorrow", "Vorbereitung auf morgen")],
      ["yanlislar", T("Yanlış defteri", "Mistake book")],
      ["tani-ogretmen/demo_diagnostic", T("Tanısal öğretmen oturumu", "Diagnostic teacher session")],
      ["kontrol", T("Kontrol edilmiş çözümler", "Checked solutions", "Geprüfte Lösungen")],
      ["yazili/12/matematik", T("Yazılı sınav puanı", "Written exam score", "Punkte der schriftlichen Prüfung")],
      ["duello/oyna/demo_duel", T("Bitmiş arkadaş düellosu", "Finished friend duel", "Beendetes Freundesduell")],
      ["video", T("Videodan çalışma kaydı", "Study-from-video record", "Lernen mit Video")],
      ["ph", T("Örnek sanal pH ölçümleri", "Sample virtual pH measurements")],
    ];
    const text = value => Array.isArray(value) ? App.toolCategories.text(value) : App.t(value);
    const tools = (App.toolCategories?.groups || []).map(group => {
      const rows = (App.hub?.TOOLS || []).filter(tool => App.toolCategories.groupFor(tool[0]).id === group.id);
      return '<details class="card"><summary>' + esc(text(group.title)) + '</summary><div class="page-head__actions">' +
        rows.map(tool => link([tool[0], text(tool[2])])).join("") + "</div></details>";
    }).join("");
    view.innerHTML = '<div class="page"><div class="page-head"><div><h1>' + esc(T("Örnek öğrenci rehberi", "Sample student guide")) +
      '</h1><p>' + esc(T("Kurgusal kayıtları incele, sonra diğer araçları kendi örneğinle dene.", "Explore fictional records, then try other tools with your own example.")) +
      '</p></div><a class="btn btn--primary" href="#/demo">' + esc(T("Örnek verileri yükle veya güncelle", "Load or refresh sample records")) +
      '</a></div><section class="card"><h2>' + esc(T("Hazır kayıtlar", "Prepared records")) + '</h2><div class="page-head__actions">' +
      featured.map(link).join("") + '</div><p class="hint">' + esc(T("Öğrenme kanıtların, üstbiliş karnen, Hatalarım haritası ve Çalışma yöntemim yalnız gerçek çalışmandan ölçülür; örnek kayıtlar bu sayfalara katılmaz.",
        "Learning evidence, the metacognition report, the mistake map and My study method measure only your real work; sample records are not counted there.",
        "Lernnachweise, Metakognitionsbericht, Fehlerkarte und Meine Lernmethode messen nur deine echte Arbeit; Beispieldaten zählen dort nicht.")) + "</p></section>" + tools + "</div>";
  }
  App.router.register("demo", async (view, params) => {
    if (params[0] === "ornekler") { examples(view); return; }
    if (!App.prefs.get("tourDone", null)) App.prefs.set("tourDone", "demo");
    view.innerHTML = '<div class="page"><p class="hint" role="status">' + T("Demo verisi hazırlanıyor…", "Preparing demo data…") + "</p></div>";
    try {
      await change("load");
      if (App.router.current().name === "demo") App.router.go("bugun");
    } catch (_) {
      const status = view.querySelector('[role="status"]');
      if (App.router.current().name === "demo" && status)
        status.textContent = T("Demo hazırlanamadı. Bu sayfayı yenileyip tekrar dene.", "The demo could not be prepared. Reload this page to try again.");
    }
  });
  function mark() {
    const current = document.getElementById("demoPill");
    if (!App.prefs.get("demoMode", false)) { current?.remove(); return; }
    if (current) return;
    const button = document.createElement("button");
    button.id = "demoPill";
    button.type = "button";
    button.className = "demo-pill";
    button.title = T("Örnek öğrenci verisini kaldır", "Remove sample student data");
    button.innerHTML = 'DEMO<span class="demo-pill__more"> · ' + T("örnek öğrenci", "sample student") + "</span>";
    button.addEventListener("click", toggle);
    const toolbar = document.querySelector(".topbar__actions");
    if (toolbar) toolbar.prepend(button);
  }
  mark();
  App.demo = { load: () => change("load"), clear: () => change("clear"), toggle, isLoaded };
})();
