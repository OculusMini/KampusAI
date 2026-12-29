/* UI language catalog, deterministic fallback, interpolation, persistence and direction. */
(function () {
  App.locales = App.locales || {};
  App.uiLocales = App.uiLocales || {};

  const LANGS = {
    tr: { name: "Türkçe", short: "TR", locale: "tr-TR" },
    en: { name: "English", short: "EN", locale: "en-US" },
    de: { name: "Deutsch", short: "DE", locale: "de-DE" }
  };
  const DEFAULT = "tr", META_ID = "app:language";
  // 1.98.8: İspanyolca, Fransızca, Çince, Hintçe ve Arapça paketleri kaldırıldı (çevirileri eksikti).
  // O dillerden birini seçmiş kullanıcı Türkçeye değil İngilizceye geçer.
  const RETIRED = { es: "en", fr: "en", zh: "en", hi: "en", ar: "en" };
  const supported = (code) => LANGS[code] ? code : RETIRED[code] || null;
  const listeners = [];
  let lang = supported(App.prefs.get("lang", DEFAULT)) || DEFAULT;
  if (App.prefs.get("lang", DEFAULT) !== lang) App.prefs.set("lang", lang);
  let requested = lang;

  function normaliseCatalog(code) {
    const base = App.locales.en || App.locales.tr || {};
    App.locales[code] = Object.assign({}, base, App.locales[code] || {});
  }
  function loadLanguage(code) {
    if (App.locales[code]) { normaliseCatalog(code); return Promise.resolve(); }
    return App.utils.loadScript("js/i18n/" + code + ".js").then(() => normaliseCatalog(code));
  }
  const warned = new Set();
  function t(key, vars) {
    if (key == null || key === "") return "";
    const dictionary = App.locales[lang] || {};
    let value = dictionary[key];
    if (value == null) value = (App.locales.en || {})[key];
    if (value == null) value = (App.locales[DEFAULT] || {})[key];
    if (value == null) {
      // Eksik anahtar arayüzde ham anahtar ya da "undefined" olarak görünmez; geliştiriciye bir kez uyarı verilir.
      if (!warned.has(key)) { warned.add(key); console.warn("[i18n] missing key:", key); }
      return "";
    }
    let result = String(value);
    if (vars) result = result.replace(/\{([\w]+)\}/g, (match, name) => vars[name] == null ? match : String(vars[name]));
    return result;
  }
  function tn(key, n, vars) {
    const values = Object.assign({ n }, vars || {}), dictionary = App.locales[lang] || {};
    return n === 1 && dictionary[key + "_one"] != null ? t(key + "_one", values) : t(key, values);
  }
  function L(value) {
    if (value == null) return "";
    if (typeof value !== "object") return String(value);
    if (value[lang] != null) return value[lang];
    if (value.en != null) {
      const translated = (App.uiLocales[lang] || {})[String(value.en)];
      return translated == null ? value.en : translated;
    }
    return value.tr != null ? value.tr : "";
  }
  function translatedPair(tr, en, de) {
    if (lang === "tr") return tr == null ? (en == null ? "" : en) : tr;
    const english = en == null ? tr : en;
    if (lang === "en") return english == null ? "" : english;
    if (lang === "de" && de != null) return de;
    const dictionary = App.uiLocales[lang] || {};
    const translated = english != null && Object.prototype.hasOwnProperty.call(dictionary, String(english))
      ? dictionary[String(english)]
      : tr != null && Object.prototype.hasOwnProperty.call(dictionary, String(tr)) ? dictionary[String(tr)] : null;
    if (translated != null) return translated;
    if (lang === "de" && de != null) return de;
    return english == null ? "" : english;
  }
  function pick(tr, en, de) {
    if (Array.isArray(tr) && en === undefined) return translatedPair(tr[0], tr[1], tr[2]);
    return translatedPair(tr, en, de);
  }
  function format(template, vars) {
    const result = (App.uiLocales[lang] || {})[template] || template;
    return String(result).replace(/\{(v\d+)\}/g, (match, key) => vars && vars[key] != null ? String(vars[key]) : match);
  }
  /** Türkçe veri metninin seçili dildeki karşılığı (js/data/ceviri-*.js). ns: aynı yazılan adları ayırır ("baskent", "tex"). Yoksa metin olduğu gibi döner. */
  function data(text, ns) {
    if (lang === "tr" || typeof text !== "string" || !App.dataTr) return text;
    const pair = (ns && App.dataTr[ns + ":" + text]) || App.dataTr[text];
    return (pair && pair[lang === "de" ? 1 : 0]) || text;
  }
  function has(value) { return value != null && (typeof value !== "object" || value[lang] != null); }

  function apply(root) {
    const scope = root || document;
    // Eksik anahtarda HTML'deki mevcut metin korunur (boş etiket ya da ham anahtar gösterilmez).
    const each = (selector, attr, write) => scope.querySelectorAll(selector).forEach((el) => { const value = t(el.dataset[attr]); if (value) write(el, value); });
    each("[data-i18n]", "i18n", (el, value) => { el.textContent = value; });
    each("[data-i18n-title]", "i18nTitle", (el, value) => { el.title = value; });
    each("[data-i18n-placeholder]", "i18nPlaceholder", (el, value) => { el.placeholder = value; });
    each("[data-i18n-aria]", "i18nAria", (el, value) => { el.setAttribute("aria-label", value); });
    document.documentElement.lang = LANGS[lang].locale;
    document.documentElement.dir = "ltr";
  }
  async function selectLanguage(next, persist) {
    if (!LANGS[next]) return false;
    await loadLanguage(next);
    if (requested !== next) return false;
    if (next !== lang) lang = next;
    App.prefs.set("lang", lang);
    apply(document);
    listeners.forEach((fn) => { try { fn(lang); } catch (error) { console.error(error); } });
    if (persist && App.db?.put) {
      try { await App.db.put("meta", { id: META_ID, lang, updatedAt: Date.now() }); }
      catch (error) { console.warn("[i18n] language sync metadata could not be saved", error); }
    }
    return true;
  }
  async function setLang(next) {
    if (!LANGS[next]) return false;
    requested = next;
    try { return await selectLanguage(next, true); }
    catch (_) {
      if (requested === next) App.ui?.toast(pick("Dil paketi yüklenemedi. Tekrar dene.", "Language pack could not be loaded. Try again."), "error");
      return false;
    }
  }
  async function restoreSyncedLanguage() {
    if (!App.db?.get) return;
    const row = await App.db.get("meta", META_ID).catch(() => null);
    const synced = row && supported(row.lang);
    if (synced) {
      requested = synced;
      await selectLanguage(synced, synced !== row.lang);
      return;
    }
    requested = lang;
    await selectLanguage(lang, false);
    await App.db.put("meta", { id: META_ID, lang, updatedAt: Date.now() }).catch(() => {});
  }

  App.i18n = {
    langs: LANGS, META_ID,
    get lang() { return lang; },
    get locale() { return LANGS[lang].locale; },
    t, tn, L, has, pick, data, format, apply, setLang,
    async ready() { try { await loadLanguage(lang); } catch (_) { lang = DEFAULT; normaliseCatalog(DEFAULT); } },
    async acceptSyncedLanguage() {
      const row = await App.db.get("meta", META_ID).catch(() => null);
      const synced = row && supported(row.lang);
      if (!synced || synced === lang) return;
      requested = synced;
      await selectLanguage(synced, false);
    },
    restoreSyncedLanguage,
    onChange(fn) { listeners.push(fn); }
  };
  if (App.db?.on) App.db.on("meta", (opts) => { if (opts?.fromSync) App.i18n.acceptSyncedLanguage(); });
  normaliseCatalog("tr");
  normaliseCatalog("en");
  App.t = t;
  App.tn = tn;
  App.L = L;
})();
