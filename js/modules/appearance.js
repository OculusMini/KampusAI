/* Personal visual atmosphere and distraction-free lesson reading. */
(function () {
  const T = (tr, en) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang === "en" ? en : tr))),
    esc = App.utils.esc;
  const C = window.KampusAppearanceConfig;
  const SYNC_ID = "appearance-settings:v1", FIRST_RUN_KEY = "kampusai:initial-appearance-configured:v1", FIRST_RUN_ID = "initial-appearance-configured:v1";
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)');
  let settings = C.read((k, fallback) => App.prefs.get(k, fallback));
  const palettes = C.atmospheres.map(p => [p.id, p.tr, p.en]);
  let atmosphere,
    restore,
    reading = false,
    returnFocus;
  function palette() { return settings.atmosphere; }
  function ensureAtmosphere() {
    if (!atmosphere || App.performance?.isLite() || palette() === "off" || document.documentElement.hasAttribute("data-a11y-contrast") || atmosphere.querySelector("svg")) return;
    // Build the decorative vector background only when the device/profile can display it.
    const ribbons = Array.from({ length: 20 }, (_, i) =>
      '<path d="M -120 ' + (850 - i * 12) + " C " + (200 + i * 8) + " " + (200 - i * 7) + ", " +
      (660 + i * 9) + " " + (940 - i * 5) + ", " + (860 + i * 5) + " " + (390 - i * 7) +
      " S 1280 " + (160 - i * 6) + ", 1520 " + (140 + i * 5) + '" opacity="' + (0.12 + (i % 5) * 0.045) + '"/>'
    ).join("");
    atmosphere.innerHTML = '<svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice" focusable="false"><g class="atmosphere-flow">' + ribbons +
      '</g><g class="atmosphere-flow atmosphere-flow--echo" transform="translate(80 -80)">' + ribbons + "</g></svg>";
  }
  // Tarayıcı sekmesindeki küçük simge de seçilen rengi kullanır (uygulama içi logo CSS ile boyanır).
  let markImage, tabIconKey = "";
  function paintTabIcon() {
    const link = /** @type {HTMLLinkElement} */ (document.querySelector('link[rel="icon"]')), css = getComputedStyle(document.documentElement);
    const tile = css.getPropertyValue("--custom-accent").trim(), ink = css.getPropertyValue("--custom-on-accent").trim();
    if (!link || !tile || tabIconKey === tile + ink) return;
    if (!markImage) { markImage = new Image(); markImage.onload = paintTabIcon; markImage.src = "assets/brand/mark.png"; return; }
    if (!markImage.complete || !markImage.naturalWidth) return;
    try {
      const size = 64, mark = document.createElement("canvas"), out = document.createElement("canvas");
      mark.width = mark.height = out.width = out.height = size;
      const m = mark.getContext("2d"), o = out.getContext("2d");
      m.drawImage(markImage, 6, 6, size - 12, size - 12);
      m.globalCompositeOperation = "source-in"; m.fillStyle = ink; m.fillRect(0, 0, size, size);
      o.fillStyle = tile; o.fillRect(0, 0, size, size); o.drawImage(mark, 0, 0);
      link.href = out.toDataURL("image/png");
      tabIconKey = tile + ink;
    } catch (_) { /* dosyadan açılışta tuval kilitlenebilir: hazır simge kalır */ }
  }
  function apply() {
    const name = App.router.current()?.name || "",
      active = ["", "bugun", "araclar"].includes(name), root = document.documentElement;
    C.apply(root, settings, App.theme.effective || App.theme.current);
    paintTabIcon();
    const enabled = active && palette() !== "off" && !root.hasAttribute("data-a11y-contrast") && !App.performance?.isLite();
    if (enabled) ensureAtmosphere();
    atmosphere.hidden = !enabled;
    root.toggleAttribute("data-ambient-running", !atmosphere.hidden && !document.hidden &&
      !App.motion.reduced() && !transparency.matches && !root.classList.contains('lite') && !root.classList.contains('nogpu') && settings.motion === "full" && settings.ambientMotion);
  }
  function update(patch) {
    settings = C.normalize({...settings, ...patch});
    App.prefs.set("appearanceOptions", settings);
    App.prefs.set("v159Theme", settings.palette);
    App.prefs.set("appearanceAtmosphere", settings.atmosphere);
    App.prefs.set("appearanceAmbientMotion", settings.ambientMotion);
    apply();
    persistSynced();
    window.dispatchEvent(new CustomEvent("da:appearance"));
  }
  function persistSynced() {
    if (!App.db?.put) return Promise.resolve();
    // Zaman damgası önce eşzamanlı olarak (localStorage) yazılır: IndexedDB yazması bitmeden uygulama
    // kapanırsa açılışta eski eşitleme kaydı daha yeni yerel seçimin üzerine yazılmaz.
    const at = Date.now();
    App.prefs.set("appearanceLocalAt", at);
    return App.db.put("meta", { id: SYNC_ID, theme: App.theme.current, settings: { ...settings }, updatedAt: at }).catch(() => {});
  }
  function reload() {
    settings = C.read((k, fallback) => App.prefs.get(k, fallback));
    apply();
    window.dispatchEvent(new CustomEvent("da:appearance"));
  }
  async function restoreSynced() {
    const row = await App.db?.get("meta", SYNC_ID).catch(() => null);
    if (!row || !row.settings) return false;
    if (Number(App.prefs.get("appearanceLocalAt", 0)) > Number(row.updatedAt || 0)) { persistSynced(); return false; }   // yerel seçim daha yeni
    settings = C.upgrade(row.settings);
    App.prefs.set("appearanceOptions", settings);
    App.prefs.set("v159Theme", settings.palette);
    App.prefs.set("appearanceAtmosphere", settings.atmosphere);
    App.prefs.set("appearanceAmbientMotion", settings.ambientMotion);
    if (["dark", "light", "system"].includes(row.theme) && row.theme !== App.theme.current) App.theme.set(row.theme);
    apply();
    return true;
  }

  async function markInitialConfigured() {
    try { localStorage.setItem(FIRST_RUN_KEY, "1"); } catch (_) { /* metadata remains available */ }
    await App.db.put("meta", { id: FIRST_RUN_ID, configuredAt: Date.now() }).catch(() => {});
  }

  function openFirstLaunch() {
    const P = App.i18n.pick;
    const themes = Object.entries(App.theme.list).map(([id, option]) => '<option value="' + id + '"' + (id === App.theme.current ? ' selected' : '') + '>' + esc(App.t(option.labelKey)) + '</option>').join("");
    const paletteButtons = C.palettes.map((palette) => '<button type="button" class="appearance-swatch" data-onboarding-palette="' + palette.id + '" aria-pressed="' + (palette.id === settings.palette) + '" aria-label="' + esc(P(palette.tr, palette.en)) + '" title="' + esc(P(palette.tr, palette.en)) + '" style="--swatch-a:' + palette.swatch[0] + ';--swatch-b:' + palette.swatch[1] + '"><span></span></button>').join("");
    const motion = settings.motion === "gentle" ? "reduced" : settings.motion;
    const m = App.ui.modal({
      title: P("İlk görünümünü ayarla", "Set up your appearance", "Richte dein Design ein"),
      body: '<div class="appearance-onboarding"><p class="hint">' + esc(P("Tema, vurgu rengini ve hareket düzeyini seç. Önizleme seçimlerinle birlikte güncellenir; bu ayarları daha sonra Ayarlar’dan değiştirebilirsin.", "Choose a theme, accent color and animation level. The preview updates as you make changes, and you can edit these settings later in Settings.", "Wähle Design, Akzentfarbe und Animation. Die Vorschau wird sofort aktualisiert; später kannst du alles in den Einstellungen ändern.")) + '</p>' +
        '<div class="form-row"><label class="field"><span class="field__label">' + esc(P("Tema", "Theme", "Design")) + '</span><select class="select" data-onboarding-theme>' + themes + '</select></label>' +
        '<label class="field"><span class="field__label">' + esc(P("Animasyon", "Animation", "Animation")) + '</span><select class="select" data-onboarding-motion>' +
        [['full',P('Tam','Full','Voll')],['reduced',P('Azaltılmış','Reduced','Reduziert')],['off',P('Kapalı','Off','Aus')]].map(([id,label]) => '<option value="' + id + '"' + (id === motion ? ' selected' : '') + '>' + esc(label) + '</option>').join("") + '</select></label></div>' +
        '<fieldset class="appearance-onboarding__palettes"><legend class="field__label">' + esc(P("Vurgu rengi", "Accent color", "Akzentfarbe")) + '</legend><div class="appearance-swatch-grid">' + paletteButtons + '</div></fieldset>' +
        '<div class="appearance-onboarding__preview card" data-onboarding-preview><strong>' + esc(P("Canlı önizleme", "Live preview", "Live-Vorschau")) + '</strong><p>' + esc(P("Konu çalışması ve günlük planın bu görünümde açılacak.", "Your lessons and daily plan will use this appearance.", "Deine Themen und dein Tagesplan verwenden dieses Design.")) + '</p><button type="button" class="btn btn--primary">' + esc(P("Örnek düğme", "Sample button", "Beispielschaltfläche")) + '</button></div></div>',
      actions: '<button class="btn btn--primary" type="button" data-onboarding-apply>' + esc(P("Görünümü kullan", "Use this appearance", "Design verwenden")) + '</button>',
      // İlk açılışta tanıtım turu, karşılama penceresi kapandıktan sonra başlar (app.js bu pencere açıkken turu başlatmaz).
      onClose: () => { if (App.router?.current()?.name !== "sinifa-katil") App.tour?.maybeStart?.(); }
    });
    m.el.classList.add("modal--appearance-onboarding");
    const refreshSwatches = () => m.el.querySelectorAll("[data-onboarding-palette]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.onboardingPalette === settings.palette)));
    const preview = () => {
      const mode = m.el.querySelector("[data-onboarding-motion]").value;
      update({ motion: mode === "reduced" ? "gentle" : mode });
      refreshSwatches();
    };
    m.el.querySelector("[data-onboarding-theme]").addEventListener("change", (event) => { App.theme.set(event.target.value); });
    m.el.querySelector("[data-onboarding-motion]").addEventListener("change", preview);
    m.el.addEventListener("click", (event) => {
      const button = event.target.closest("[data-onboarding-palette]");
      if (button) update({ palette: button.dataset.onboardingPalette });
      refreshSwatches();
    });
    m.el.querySelector("[data-onboarding-apply]").addEventListener("click", async () => {
      await persistSynced();
      await markInitialConfigured();
      m.el.classList.remove("modal--appearance-onboarding");
      if (!App.modules.aiSettings?.contributionStep?.(m)) m.close();
    });
    return m;
  }

  async function startOnboarding() {
    const [row, local] = await Promise.all([
      App.db.get("meta", FIRST_RUN_ID).catch(() => null),
      Promise.resolve((() => { try { return localStorage.getItem(FIRST_RUN_KEY); } catch (_) { return null; } })())
    ]);
    if (row || local) {
      if (!local) try { localStorage.setItem(FIRST_RUN_KEY, "1"); } catch (_) { /* ignore */ }
      if (!row) await markInitialConfigured();
      return null;
    }
    if (!App.firstRun) {
      await markInitialConfigured();
      return null;
    }
    return openFirstLaunch();
  }
  function setReading(on) {
    if (on && !document.querySelector("#view .lesson")) return;
    reading = !!on;
    document.documentElement.toggleAttribute("data-lesson-reading", reading);
    restore.hidden = !reading;
    if (reading) {
      returnFocus = document.activeElement;
      document.querySelector("#app").classList.remove("is-menu-open");
      document.getElementById("scrim").hidden = true;
      document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
      restore.focus();
    } else if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  }
  function lesson() {
    setReading(false);
    const view = document.getElementById("view");
    if (!view.querySelector(".lesson")) return;
    const actions = view.querySelector(".page-head__actions");
    if (!actions || actions.querySelector("[data-reading-mode]")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.dataset.readingMode = "";
    b.innerHTML = App.icon("book") + esc(T("Menüleri gizle", "Hide menus"));
    b.addEventListener("click", () => setReading(true));
    actions.prepend(b);
  }
  const groups = {
    style: [["book","Soru bankası","Question book"],["glass","Cam","Glass"],["clean","Minimal","Minimal"],["soft","Yumuşak","Soft"],["outline","Çizgisel","Outline"],["paper","Kâğıt","Paper"]],
    font: [["system","Sistem","System"],["humanist","Hümanist","Humanist"],["rounded","Yuvarlak","Rounded"],["serif","Serif","Serif"],["mono","Eş aralıklı","Monospace"]],
    readingFont: [["same","Arayüzle aynı","Same as interface"],["system","Sistem sans","System sans"],["serif","Kitap serif","Book serif"],["mono","Eş aralıklı","Monospace"]],
    readingSize: [["small","16 px","16 px"],["normal","17 px","17 px"],["large","19 px","19 px"],["extra","21 px","21 px"]],
    lineHeight: [["compact","Sık · 1,55","Compact · 1.55"],["normal","Dengeli · 1,8","Balanced · 1.8"],["wide","Geniş · 2","Wide · 2"]],
    readingWidth: [["narrow","Dar · 60 karakter","Narrow · 60 characters"],["balanced","Dengeli · 76 karakter","Balanced · 76 characters"],["wide","Geniş · 92 karakter","Wide · 92 characters"]],
    tracking: [["normal","Normal","Normal"],["wide","Geniş","Wide"]],
    corners: [["round","Yuvarlak","Round"],["soft","Daha yuvarlak","Extra round"],["sharp","Hafif köşeli","Slightly square"]],
    density: [["normal","Dengeli","Balanced"],["compact","Sıkı","Compact"],["roomy","Ferah","Roomy"]],
    motion: [["full","Akıcı","Fluid"],["gentle","Hafif","Gentle"],["off","Kapalı","Off"]],
    blur: [["normal","Standart","Standard"],["subtle","Hafif","Subtle"],["off","Kapalı","Off"]],
    background: [["subtle","Hafif","Subtle"],["balanced","Dengeli","Balanced"],["vivid","Belirgin","Vivid"]]
  };
  function select(key, tr, en) {
    return '<label class="field"><span class="field__label">'+esc(T(tr,en))+'</span><select class="select" data-appearance-option="'+key+'">'+
      groups[key].map(x=>'<option value="'+x[0]+'"'+(settings[key]===x[0]?' selected':'')+'>'+esc(T(x[1],x[2]))+'</option>').join('')+'</select></label>';
  }
  function toggle(key, tr, en, id) {
    return '<label class="appearance-toggle"><input type="checkbox" '+(id?'id="'+id+'" ':'')+'data-appearance-option="'+key+'" '+(settings[key]?'checked':'')+'><span>'+esc(T(tr,en))+'</span></label>';
  }
  function open(section = 'colours') {
    const P = App.i18n.pick;
    const presets = [
      { id: 'book', title: P('Soru bankası','Question book','Aufgabenbuch'), description: P('Fosforlu sarı, yumuşak üst bant, düz kartlar','Highlighter yellow, soft top bar, flat cards','Textmarkergelb, weiche Kopfleiste, flache Karten'), patch: {palette:'marker',atmosphere:'off',style:'book',density:'normal',corners:'round',blur:'normal',background:'subtle',shadows:true,motion:'full',ambientMotion:true} },
      { id: 'campus', title: P('Kampüs camı','Campus glass','Campus-Glas'), description: P('Turkuaz, saydam kartlar','Teal with translucent cards','Türkis mit transparenten Karten'), patch: {palette:'teal',atmosphere:'ice',style:'glass',density:'normal',corners:'round',blur:'normal',background:'subtle',shadows:true,motion:'full',ambientMotion:true} },
      { id: 'focus', title: P('Odak','Focus','Fokus'), description: P('Düz yüzeyler, kısa geçişler','Solid surfaces and short transitions','Feste Flächen und kurze Übergänge'), patch: {palette:'slate',atmosphere:'off',style:'clean',density:'normal',corners:'sharp',blur:'off',background:'subtle',shadows:false,motion:'gentle',ambientMotion:false} },
      { id: 'paper', title: P('Defter','Notebook','Notizbuch'), description: P('Bakır vurgular, ferah kartlar','Copper accents and spacious cards','Kupferakzente und großzügige Karten'), patch: {palette:'copper',atmosphere:'sunrise',style:'paper',density:'roomy',corners:'soft',blur:'off',background:'subtle',shadows:false,motion:'gentle',ambientMotion:false} },
      { id: 'studio', title: P('Stüdyo','Studio','Studio'), description: P('Kobalt vurgular, çizgisel kartlar','Cobalt accents and outlined cards','Kobaltakzente und umrandete Karten'), patch: {palette:'cobalt',atmosphere:'ocean',style:'outline',density:'compact',corners:'sharp',blur:'off',background:'balanced',shadows:false,motion:'full',ambientMotion:true} },
    ];
    const presetCards = '<div class="appearance-presets"><h3>'+esc(P('Hazır görünümler','Appearance presets','Designvorlagen'))+'</h3><div class="appearance-preset-grid">'+
      presets.map(p=>'<button class="appearance-preset" type="button" data-appearance-preset="'+p.id+'" aria-pressed="false"><strong>'+esc(p.title)+'</strong><small>'+esc(p.description)+'</small></button>').join('')+'</div></div>';
    const sections=[['colours','Renkler','Colours'],['layout','Arayüz','Interface'],['reading','Yazı ve okuma','Type & reading'],['effects','Hareket ve efekt','Motion & effects']];
    if(!sections.some(s=>s[0]===section))section='colours';
    const m=App.ui.modal({title:T('Görünümü özelleştir','Personalise appearance'),body:
      '<p class="hint">'+esc(T('Seçimler anında uygulanır ve bu cihazda saklanır. Depolama kapalıysa yalnız bu oturumda geçerlidir.','Changes apply instantly and are saved on this device. With storage blocked, they last for this session.'))+'</p>'+
      '<div class="appearance-preview"><span class="appearance-preview__tag">Aa</span><div><strong>'+esc(T('Senin çalışma alanın','Your workspace'))+'</strong><small data-appearance-summary></small></div></div>'+
      presetCards+
      '<nav class="appearance-tabs" aria-label="'+esc(T('Görünüm bölümleri','Appearance sections'))+'">'+sections.map(s=>'<button type="button" id="appearance-tab-'+s[0]+'" data-appearance-tab="'+s[0]+'" aria-controls="appearance-section-'+s[0]+'" aria-pressed="'+(s[0]===section)+'">'+esc(T(s[1],s[2]))+'</button>').join('')+'</nav>'+
      '<form id="appearanceForm">'+
      '<section class="appearance-section" id="appearance-section-colours" data-appearance-section="colours" aria-labelledby="appearance-tab-colours"'+(section==='colours'?'':' hidden')+'><h3>'+esc(T('Renk paletleri','Colour palettes'))+'</h3><div class="appearance-palette-grid">'+C.palettes.map(p=>'<button class="appearance-palette" data-ui-choice="'+p.id+'" type="button" aria-pressed="'+(settings.palette===p.id)+'"><span class="appearance-palette__swatch" style="--sw-a:'+p.swatch[0]+';--sw-b:'+p.swatch[1]+'" aria-hidden="true"></span><span>'+esc(T(p.tr,p.en))+'</span></button>').join('')+'</div><h3>'+esc(T('Arka plan atmosferi','Background atmosphere'))+'</h3><div class="atmosphere-options">'+palettes.map(p=>'<button class="btn atmosphere-option" type="button" data-atmosphere-choice="'+p[0]+'" aria-pressed="'+(palette()===p[0])+'"><span class="atmosphere-swatch" style="background:linear-gradient(135deg,'+C.atmospheres.find(a=>a.id===p[0]).a+','+C.atmospheres.find(a=>a.id===p[0]).b+')" aria-hidden="true"></span>'+esc(T(p[1],p[2]))+'</button>').join('')+'</div>'+select('background','Arka plan yoğunluğu','Background intensity')+toggle('ambientMotion','Arka plan ışıkları hareket etsin','Animate background lights','ambientMotion')+'</section>'+
      '<section class="appearance-section" id="appearance-section-layout" data-appearance-section="layout" aria-labelledby="appearance-tab-layout"'+(section==='layout'?'':' hidden')+'><h3>'+esc(T('Yüzeyler ve yerleşim','Surfaces & layout'))+'</h3><div class="appearance-fields">'+select('style','Arayüz stili','Interface style')+select('corners','Kart köşeleri','Card corners')+select('density','Kart aralıkları','Card spacing')+'</div><p class="hint">'+esc(T('Üst çubuk şeffaf kalır. Sıkı görünümde de dokunma hedefleri küçültülmez.','The header stays transparent. Compact cards keep their touch targets.'))+'</p></section>'+
      '<section class="appearance-section" id="appearance-section-reading" data-appearance-section="reading" aria-labelledby="appearance-tab-reading"'+(section==='reading'?'':' hidden')+'><h3>'+esc(T('Tipografi','Typography'))+'</h3><div class="appearance-fields">'+select('font','Arayüz yazı tipi','Interface font')+select('readingFont','Ders okuma yazı tipi','Lesson reading font')+select('readingSize','Ders metni boyutu','Lesson text size')+select('lineHeight','Ders satır aralığı','Lesson line height')+select('readingWidth','Ders metni genişliği','Lesson text width')+select('tracking','Ders harf aralığı','Lesson letter spacing')+'</div><p class="hint">'+esc(T('Yazı tipleri cihazdaki sistem fontlarını kullanır; görünüm cihaza göre değişebilir. Disleksi yazı tipi ve erişilebilirlik aralıkları önceliklidir. Formüller ve kodlar kendi fontunu korur.','Fonts use installed system families and may vary by device. Dyslexia and accessible spacing take priority. Formulae and code keep their own fonts.'))+'</p></section>'+
      '<section class="appearance-section" id="appearance-section-effects" data-appearance-section="effects" aria-labelledby="appearance-tab-effects"'+(section==='effects'?'':' hidden')+'><h3>'+esc(T('Hareket ve efektler','Motion & effects'))+'</h3><div class="appearance-fields">'+select('motion','Animasyon seviyesi','Animation level')+select('blur','Cam bulanıklığı','Glass blur')+'</div>'+toggle('shadows','Kart gölgeleri','Card shadows')+toggle('touchFeedback','Dokunma parıltısı','Touch glow')+toggle('intro','Başlangıç animasyonu','Launch animation')+'<p class="hint">'+esc(T('Hafif mod, sürekli arka plan hareketi ve dokunma parıltısı yerine kısa geçişler kullanır. Sistem hareket/saydamlık azaltma ve düşük GPU ayarları önceliklidir.','Gentle mode uses short transitions instead of continuous ambient motion or touch glow. System motion/transparency reduction and low-GPU settings take priority.'))+'</p></section></form>'+
      '<div class="appearance-footer"><button class="btn" type="button" data-appearance-reset>'+esc(T('Varsayılan görünüme dön','Restore default appearance'))+'</button><small class="hint" role="status" aria-live="polite" data-appearance-status></small></div>'});
    m.el.closest('.modal-backdrop').classList.add('appearance-backdrop');
    m.el.classList.add('modal--appearance');
    function refreshControls(){
      m.el.querySelectorAll('[data-appearance-preset]').forEach(b=>{
        const preset=presets.find(p=>p.id===b.dataset.appearancePreset);
        b.setAttribute('aria-pressed',String(Object.entries(preset.patch).every(([key,value])=>settings[key]===value)));
      });
      m.el.querySelectorAll('[data-ui-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.uiChoice===settings.palette)));
      m.el.querySelectorAll('[data-atmosphere-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atmosphereChoice===settings.atmosphere)));
      m.el.querySelectorAll('[data-appearance-option]').forEach(el=>{if(el.type==='checkbox')el.checked=settings[el.dataset.appearanceOption];else el.value=settings[el.dataset.appearanceOption];});
      const p=C.palettes.find(p=>p.id===settings.palette),style=groups.style.find(s=>s[0]===settings.style);
      m.el.querySelector('[data-appearance-summary]').textContent=T(p.tr,p.en)+' · '+T(style[1],style[2]);
    }
    function changed(patch){update(patch);refreshControls();m.el.querySelector('[data-appearance-status]').textContent=T('Görünüm uygulandı','Appearance applied');}
    m.el.addEventListener('click',e=>{
      const tab=e.target.closest('[data-appearance-tab]');
      if(tab){m.el.querySelectorAll('[data-appearance-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));m.el.querySelectorAll('[data-appearance-section]').forEach(s=>s.hidden=s.dataset.appearanceSection!==tab.dataset.appearanceTab);return;}
      const paletteButton=e.target.closest('[data-ui-choice]'),atmosphereButton=e.target.closest('[data-atmosphere-choice]');
      const preset=presets.find(p=>p.id===e.target.closest('[data-appearance-preset]')?.dataset.appearancePreset);
      if(preset)changed(preset.patch);
      else if(paletteButton)changed({palette:paletteButton.dataset.uiChoice});
      else if(atmosphereButton)changed({atmosphere:atmosphereButton.dataset.atmosphereChoice});
      else if(e.target.closest('[data-appearance-reset]'))changed({...C.defaults});
    });
    m.el.querySelector('#appearanceForm').addEventListener('submit',e=>e.preventDefault());
    m.el.querySelector('#appearanceForm').addEventListener('change',e=>{const el=e.target.closest('[data-appearance-option]');if(el)changed({[el.dataset.appearanceOption]:el.type==='checkbox'?el.checked:el.value});});
    refreshControls();
  }
  function init() {
    const main = document.getElementById("main");
    atmosphere = document.createElement("div");
    atmosphere.className = "motion-atmosphere";
    atmosphere.setAttribute("aria-hidden", "true");
    main.prepend(atmosphere);
    restore = document.createElement("button");
    restore.type = "button";
    restore.className = "reading-restore btn";
    restore.hidden = true;
    restore.innerHTML =
      App.icon("menu") + esc(T("Menüleri göster", "Show menus"));
    restore.addEventListener("click", () => setReading(false));
    document.body.appendChild(restore);
    const q = document.getElementById("quickSettings"),
      b = document.createElement("button");
    b.type = "button";
    b.className = "qs__item";
    b.id = "appearanceSettings";
    b.innerHTML =
      App.icon("sparkle") +
      '<span class="qs__text">' +
      esc(T("Görünümü özelleştir", "Personalise appearance")) +
      "</span>";
    q.before(b);
    b.addEventListener("click", () => {
      document.getElementById("quickPanel").hidden = true;
      document
        .getElementById("quickBtn")
        .setAttribute("aria-expanded", "false");
      open();
    });
    const close = document.createElement("button");
    close.type = "button";
    close.className = "icon-btn sidebar-close";
    close.setAttribute("aria-label", T("Menüyü kapat", "Close menu"));
    close.innerHTML = App.icon("close");
    document.querySelector(".sidebar__head").appendChild(close);
    close.addEventListener("click", () => {
      document.getElementById("app").classList.remove("is-menu-open");
      document.getElementById("scrim").hidden = true;
      document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
      document.getElementById("menuBtn").focus();
    });
    document.addEventListener("keydown", (e) => {
      if (reading && e.key === "Escape") {
        e.preventDefault();
        setReading(false);
      }
    });
    window.addEventListener("da:route", () => {
      lesson();
      apply();
    });
    window.addEventListener("da:performance", apply);
    window.addEventListener("hashchange", () => {
      if (reading) setReading(false);
    });
    document.addEventListener("visibilitychange", apply);
    new MutationObserver(apply).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-a11y-motion", "data-a11y-contrast", "class"],
    });
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (media.addEventListener) media.addEventListener("change", apply);
    else media.addListener(apply);
    if (transparency.addEventListener) transparency.addEventListener('change', apply);
    else transparency.addListener(apply);
    App.i18n.onChange(() => {
      b.querySelector(".qs__text").textContent = T(
        "Görünümü özelleştir",
        "Personalise appearance",
      );
      restore.innerHTML =
        App.icon("menu") + esc(T("Menüleri göster", "Show menus"));
      close.setAttribute("aria-label", T("Menüyü kapat", "Close menu"));
    });
    App.theme.onChange(() => { apply(); persistSynced(); });
    window.addEventListener("storage", e => { if(e.key===null || ["da:pref:appearanceOptions","da:pref:v159Theme","da:pref:appearanceAtmosphere","da:pref:appearanceAmbientMotion"].includes(e.key)) reload(); });
    apply();
  }
  if (App.db?.on) App.db.on("meta", (opts) => { if (opts?.fromSync) restoreSynced(); });
  App.appearance = { open, setReading, palette, update, reload, restoreSynced, startOnboarding, options: () => ({...settings}), palettes: C.palettes };
  init();
})();
