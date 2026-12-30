(function () {
  const pick = (...values) => App.i18n.pick(...values);
  const prompts = {
    lesson: ["Bu konuyu bir örnekle açıklar mısın?", "Can you explain this topic with an example?", "Kannst du dieses Thema an einem Beispiel erklären?"],
    quiz: ["Bu konudaki sorularda nereden başlamalıyım?", "Where should I start with questions on this topic?", "Wie gehe ich bei Aufgaben zu diesem Thema vor?"],
    lab: ["Bu deneyde neyi değiştirip neyi sabit tutmalıyım?", "What should I change and keep constant in this experiment?", "Was sollte ich in diesem Experiment ändern und konstant halten?"],
    practice: ["Bu beceriyi geliştirmek için kısa bir örnek verir misin?", "Can you give me a short example to practise this skill?", "Gibst du mir ein kurzes Beispiel zum Üben?"],
    progress: ["Deneme sonuçlarımı incelerken nelere dikkat etmeliyim?", "What should I look for when reviewing my exam results?", "Worauf sollte ich bei meinen Prüfungsergebnissen achten?"],
    plan: ["Bu hafta tekrar ve soru çözümünü nasıl dengeleyebilirim?", "How can I balance revision and practice this week?", "Wie kann ich Wiederholen und Üben diese Woche ausbalancieren?"],
    explore: ["Bu bölümde gördüklerimi nasıl yorumlayabilirim?", "How can I interpret what I see in this section?", "Wie kann ich interpretieren, was ich hier sehe?"],
  };
  const groups = {
    test: "quiz", yazili: "quiz", kontrol: "quiz",
    lab: "lab", "bilim-lab": "lab",
    anlat: "practice", "bana-ogret": "practice",
    formuller: "practice", yanlislar: "practice", tekrar: "practice",
    "mol-cozelti": "practice", "fonksiyon-cizici": "practice", "olcum-analizi": "practice",
    denemeler: "progress", gelisimim: "progress", rapor: "progress", kok: "progress", harita: "progress",
    program: "plan", atlas: "explore", zaman: "explore", kure: "explore", modeller: "explore",
  };
  const threads = new Map();
  let currentDialog;

  function open(route, title, prompt) {
    if (currentDialog) return;
    const thread = threads.get(route) || { history: [], selection: {} };
    threads.delete(route);
    if (threads.size >= 8) threads.delete(threads.keys().next().value);
    threads.set(route, thread);
    const esc = App.utils.esc;
    const qLabel = pick("Sorunu yaz", "Write your question", "Schreib deine Frage");
    let request;
    const dialog = App.ui.modal({
      title: pick("Bu bölüm hakkında sor", "Ask about this section", "Zu diesem Abschnitt fragen"),
      body: '<p class="context-chat__scope"></p>' +
        '<button class="btn context-chat__example" type="button">' + esc(prompt) + '</button>' +
        '<div class="context-chat__messages" role="log" aria-live="polite"></div>' +
        '<p class="context-chat__status hint" role="status"></p>' +
        '<form class="context-chat__form"><label for="contextChatQuestion">' + esc(qLabel) + '</label>' +
        '<textarea id="contextChatQuestion" class="input" rows="2" maxlength="2000" required></textarea>' +
        '<div class="context-chat__actions"><button class="btn btn--primary" type="submit">' +
        esc(pick("Gönder", "Send", "Senden")) + '</button>' +
        '<button class="btn context-chat__stop" type="button" hidden>' + esc(pick("Durdur", "Stop", "Stoppen")) + '</button></div></form>',
      onClose() {
        request?.abort();
        currentDialog = null;
      },
    });
    currentDialog = dialog;
    const root = dialog.el;
    root.classList.add("modal--context-chat");
    root.querySelector(".context-chat__scope").textContent = title;
    const list = root.querySelector(".context-chat__messages");
    const status = root.querySelector(".context-chat__status");
    const form = root.querySelector("form");
    const input = root.querySelector("textarea");
    const submit = form.querySelector('[type="submit"]');
    const stop = root.querySelector(".context-chat__stop");
    function append(message) {
      const box = document.createElement("div");
      box.className = "context-chat__message context-chat__message--" + message.role;
      const who = document.createElement("strong");
      who.textContent = message.role === "user" ? pick("Sen", "You", "Du") : "KampüsAI";
      const body = document.createElement("div");
      body.className = "md";
      if (message.role === "assistant") body.innerHTML = App.markdown.render(message.text);
      else body.textContent = message.text;
      box.append(who, body);
      const experiment = message.role === "user" && App.experimentQuestion?.action(message.text);
      if (experiment) box.append(experiment);
      list.append(box);
      list.scrollTop = list.scrollHeight;
      return box;
    }
    thread.history.forEach(append);
    root.querySelector(".context-chat__example").addEventListener("click", () => {
      if (!input.value.trim()) input.value = prompt;
      input.focus();
    });
    stop.addEventListener("click", () => request?.abort());
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question || request || App.modules.assistant.isBusy()) {
        if (!request && App.modules.assistant.isBusy()) status.textContent = App.t("ai.busy");
        return;
      }
      request = new AbortController();
      const signal = request.signal;
      const user = { role: "user", text: question };
      const pending = append(user);
      input.value = "";
      submit.disabled = true;
      stop.hidden = false;
      status.textContent = pick("Yanıt hazırlanıyor…", "Preparing a reply…", "Antwort wird vorbereitet…");
      try {
        const result = await App.ai.run({
          text: question,
          studySection: title,
          history: thread.history,
          session: thread.selection,
          useData: false,
          socratic: App.prefs.get("aiSocratic", false),
          signal,
        });
        if (signal.aborted) throw signal.reason;
        const answer = { role: "assistant", text: result.text };
        thread.history = [...thread.history, user, answer].slice(-12);
        append(answer);
        while (list.children.length > thread.history.length) list.firstElementChild.remove();
        status.textContent = "";
      } catch (error) {
        if (root.isConnected) {
          pending.remove();
          if (!input.value) input.value = question;
          status.textContent = signal.aborted
            ? pick("Yanıt durduruldu.", "Reply stopped.", "Antwort gestoppt.")
            : pick("Yanıt alınamadı. Sorun hazır, tekrar gönderebilirsin.", "No reply received. Your question is ready to retry.", "Keine Antwort. Du kannst die Frage erneut senden.");
        }
      } finally {
        request = null;
        submit.disabled = false;
        stop.hidden = true;
      }
    });
  }

  function mount(view, route) {
    currentDialog?.close();
    const lesson = route.name === "konular" && route.params.length === 4;
    const kind = lesson ? "lesson" : groups[route.name];
    const heading = view.querySelector("h1");
    if (!kind || !heading) return;
    const title = heading.textContent.trim().slice(0, 180);
    if (!title) return;
    const action = document.createElement("div");
    action.className = "context-chat-entry no-print";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn context-chat-entry__button";
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = App.icon("sparkle");
    const label = document.createElement("span");
    label.className = "context-chat-entry__label";
    label.textContent = pick("Yapay zekâya sor", "Ask AI", "KI fragen");
    button.append(label);
    button.title = label.textContent;
    button.addEventListener("click", () => {
      button.focus({preventScroll:true});
      open(route.path, title, pick(...prompts[kind]));
    });
    action.append(button);
    const header = heading.closest(".page-head");
    // Düğme her sayfada aynı yerde durur: başlığın yanındaki eylemlerin sonunda.
    if (!header) { heading.after(action); return; }
    let actions = header.querySelector(".page-head__actions");
    if (!actions) {
      actions = document.createElement("div");
      actions.className = "page-head__actions";
      header.append(actions);
    }
    actions.append(action);
  }

  App.contextChat = { mount };
})();
