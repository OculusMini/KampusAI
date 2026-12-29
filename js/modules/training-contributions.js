
(function () {
  const { esc } = App.utils;
  const T = (tr, en) => App.i18n.pick(tr, en);
  const consent = "2026-11-16-auto-v2";
  const preferenceKey = "kampusai-training-permission";
  const privacyVersion = 1;
  let database, active, running = false, pendingDrain = false, retryTimer;

  function token() {
    const key = "kampusai-contribution-token";
    let value = localStorage.getItem(key);
    if (!/^[0-9a-f]{64}$/.test(value || "")) {
      value = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(key, value);
    }
    return value;
  }

  function randomId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
  }

  async function request(method, id, data, signal, before) {
    const base = App.config?.serverUrl?.replace(/\/+$/, "");
    if (!base) throw Error(T("Katkı servisi bu kurulumda kullanılamıyor.", "Contributions are unavailable in this installation."));
    let res;
    try { res = await fetch(base + "/egitim-katkilari" + (id ? "/" + encodeURIComponent(id) : "") + (before ? "?before=" + encodeURIComponent(before) : ""), {
      method, credentials: "omit", cache: "no-store", headers: { Authorization: "Bearer " + token(), ...(data ? { "Content-Type": "application/json" } : {}) },
      body: data ? JSON.stringify(data) : undefined, signal: signal || AbortSignal.timeout?.(30000)
    }); }
    catch (error) {
      if (signal?.aborted) throw error;
      throw Error(T("Katkı servisine ulaşılamadı. Daha sonra tekrar dene.", "The contribution service is unavailable. Try again later."));
    }
    const out = await res.json().catch(() => ({}));
    if (res.ok) return out;
    const failure = Error(T("Katkı servisine ulaşılamadı. Daha sonra tekrar dene.", "The contribution service is unavailable. Try again later."));
    failure.status = res.status;
    throw failure;
  }

  function permission() {
    try { return JSON.parse(localStorage.getItem(preferenceKey)) || {}; }
    catch { return {}; }
  }

  function permissionHtml() {
    const state = permission();
    return '<fieldset data-training-permission><legend>' + esc(T("Gönüllü eğitim katkısı", "Optional training contributions")) + '</legend>' +
      '<label class="check-row"><input type="checkbox" name="trainingQuestions"' + (state.id ? " checked" : "") + '><span>' +
      esc(T("Sorularımla katkıda bulun", "Contribute my questions")) + '</span></label>' +
      '<p class="hint">' + esc(T("Açarsan bundan sonra yazdığın sorular ve konu istekleri otomatik olarak KampüsAI’ye gönderilir. Ekip, doğruladıklarını model eğitiminde kullanabilir. Deneme sonuçların ve eski sohbetlerin eklenmez.",
        "If enabled, new questions and lesson requests are automatically sent to KampüsAI. The team may train on verified contributions. Exam scores and previous chats are excluded.")) + '</p>' +
      '<label class="check-row"><input type="checkbox" name="trainingPhotos"' + (state.photos ? " checked" : "") + (state.id ? "" : " disabled") + '><span>' +
      esc(T("Soru fotoğraflarımı da paylaş", "Also share my question photos")) + '</span></label>' +
      '<p class="hint">' + esc(T("Katkıdaki algılanan kimlik bilgileri cihazda maskelenir. Görsel katkısı için metnin okunabilmesi gerekir. Yüz ve kişisel bilgi içeren içerikleri ayıkla. İzni ayarlardan kapatabilir, gönderilerini Katkılarım’dan silebilirsin.",
        "Detected identifying details are masked on your device. Photo contributions require readable text. Remove faces and personal details from your content. You can turn this off in settings and delete submissions in My contributions.")) + '</p></fieldset>';
  }

  function bindPermission(root, close) {
    const fields = root.querySelector("[data-training-permission]");
    if (!fields) return;
    const questions = fields.querySelector('[name="trainingQuestions"]');
    const photos = fields.querySelector('[name="trainingPhotos"]');
    function save() {
      const previous = permission();
      const next = questions.checked ? { id: previous.id || randomId(), photos: photos.checked } : {};
      localStorage.setItem(preferenceKey, JSON.stringify(next));
      if (previous.id && (!next.id || (previous.photos && !next.photos))) active?.abort();
      drain();
    }
    questions.addEventListener("change", () => {
      photos.disabled = !questions.checked;
      if (photos.disabled) photos.checked = false;
      if (!close) save();
    });
    photos.addEventListener("change", () => { if (!close) save(); });
    if (close) root.querySelector("[data-save-contribution-permission]").addEventListener("click", () => { save(); close(); });
  }

  function queue(mode, action) {
    database ||= new Promise((resolve, reject) => {
      const open = indexedDB.open("kampusai-training-outbox", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("questions", { keyPath: "id" });
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    }).catch(error => { database = undefined; throw error; });
    return database.then(db => new Promise((resolve, reject) => {
      const transaction = db.transaction("questions", mode);
      const result = action(transaction.objectStore("questions"));
      transaction.oncomplete = () => resolve(result?.result);
      transaction.onabort = () => reject(transaction.error);
    }));
  }

  async function protectedItem(input, id, state) {
    const privacy = App.trainingPrivacy;
    const text = privacy.text(input.text);
    if (text === null) return;
    const image = state.photos && input.image ? await privacy.photo(input.image).catch(() => undefined) : undefined;
    const now = permission();
    if (state.id !== now.id || (!text && !(now.photos && image))) return;
    const photo = now.photos ? image : undefined;
    const subject = privacy.text(input.subject);
    return { id, grant: state.id, privacyVersion, typed: !!text, data: {
      id, kind: photo ? "photo" : input.kind === "lesson" ? "lesson" : "text",
      text: text || T("Fotoğraftaki soruyu çöz.", "Solve the question in the photo."),
      image: photo, grade: [9, 10, 11, 12].includes(input.grade) ? input.grade : undefined,
      subject: subject && !subject.includes("*****") ? subject : undefined, consent
    } };
  }

  async function capture(input) {
    const state = permission();
    if (!state.id) return;
    try {
      const item = await protectedItem(input, randomId(), state);
      if (!item) return;
      await queue("readwrite", store => store.put(item));
      drain();
    } catch { /* A contribution failure must never interrupt the assistant. */ }
  }

  async function drain() {
    if (running) { pendingDrain = true; return; }
    clearTimeout(retryTimer);
    running = true;
    try {
      const items = await queue("readonly", store => store.getAll());
      for (let item of items) {
        const state = permission();
        if (item.grant === state.id && item.privacyVersion !== privacyVersion) {
          // Previous versions could persist an unmasked photo while offline.
          const cleaned = await protectedItem({
            ...item.data, text: item.typed === false ? "" : item.data.text
          }, item.id, state);
          if (!cleaned) {
            await queue("readwrite", store => store.delete(item.id));
            continue;
          }
          item = cleaned;
          await queue("readwrite", store => store.put(item));
        }
        const data = item.data;
        if (item.grant === state.id) {
          if (data.kind === "photo" && !state.photos) {
            if (!item.typed) {
              await queue("readwrite", store => store.delete(item.id));
              continue;
            }
            delete data.image;
            data.kind = "text";
            await queue("readwrite", store => store.put(item));
          }
          const current = permission();
          if (item.grant === current.id && (data.kind !== "photo" || current.photos) && navigator.onLine !== false) {
            active = new AbortController();
            const timeout = setTimeout(() => active.abort(), 30000);
            try { await request("POST", null, data, active.signal); }
            catch (error) {
              const latest = permission();
              if (item.grant !== latest.id || (data.kind === "photo" && !latest.photos)) {
                pendingDrain = true;
                break;
              }
              if (![400, 409, 413].includes(error.status)) {
                retryTimer = setTimeout(drain, 60000);
                break;
              }
            } finally { clearTimeout(timeout); active = undefined; }
          } else if (item.grant === current.id) {
            retryTimer = setTimeout(drain, 60000);
            continue;
          }
        }
        await queue("readwrite", store => store.delete(item.id));
      }
    } catch { /* Local persistence may be unavailable in private browsing. */ }
    finally {
      running = false;
      if (pendingDrain) { pendingDrain = false; drain(); }
    }
  }

  window.addEventListener("online", drain);
  window.addEventListener("storage", event => {
    if (event.key === preferenceKey) { active?.abort(); drain(); }
  });
  setTimeout(drain, 0);

  async function page(view) {
    App.setTitle(T("Katkılarım", "My contributions"));
    view.innerHTML = '<div class="page page--narrow"><div class="page-head"><h1>' + esc(T("Katkılarım", "My contributions")) + '</h1></div><div data-items role="status"></div></div>';
    const list = view.querySelector("[data-items]");
    try {
      const { items, next } = await request("GET");
      if (!Array.isArray(items)) throw Error(T("Katkılar yüklenemedi.", "Could not load contributions."));
      function markup(rows) {
        return rows.map(item =>
          '<article class="card fbp-item"><b>' + esc(item.status === "verified" ? T("Doğrulandı", "Verified") :
            item.status === "rejected" ? T("Eğitime alınmadı", "Not accepted for training") : T("İnceleme bekliyor", "Awaiting review")) +
          '</b><p class="fbp-item__q">' + esc(item.text) + '</p><button class="btn btn--sm" type="button" data-delete-contribution="' + esc(item.id) + '">' + esc(T("Sil", "Delete")) + '</button></article>').join("");
      }
      list.innerHTML = items.length ? markup(items) : '<p>' + esc(T("Bu cihazdan henüz katkı paylaşmadın.", "You have not shared any contributions from this device.")) + '</p>';
      if (next) {
        let before = next;
        const more = document.createElement("button");
        more.type = "button";
        more.className = "btn";
        more.textContent = T("Daha fazla göster", "Show more");
        more.onclick = async () => {
          more.disabled = true;
          try {
            const page = await request("GET", null, null, null, before);
            more.insertAdjacentHTML("beforebegin", markup(page.items));
            before = page.next;
            if (!before) more.remove();
          } catch (error) { App.ui.toast(error.message, "error"); }
          finally { more.disabled = false; }
        };
        list.append(more);
      }
      list.addEventListener("click", async event => {
        const button = event.target.closest("[data-delete-contribution]");
        if (!button || !(await App.ui.confirm(T("Bu katkı sunucudan silinsin mi?", "Delete this contribution from the server?"), T("Sil", "Delete")))) return;
        button.disabled = true;
        try { await request("DELETE", button.dataset.deleteContribution); button.closest("article").remove(); }
        catch (e) { button.disabled = false; App.ui.toast(e.message, "error"); }
      });
    } catch (error) { list.textContent = error.message; }
  }

  App.trainingContributions = { capture, permissionHtml, bindPermission };
  App.router.register("katkilarim", page);
})();

