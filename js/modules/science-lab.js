/* Unified shell delegates to existing engines and owns their route cleanup. */
(function () {
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr,en,de) : (App.i18n.lang === 'en' ? en : tr)), esc = App.utils.esc;
  const aliases = { kesif:'bilim-lab', ph:'bilim-lab/deneyler/ph', ekosistem:'bilim-lab/deneyler/ekosistem', 'ciz-calissin':'bilim-lab/deneyler', lab: 'bilim-lab/deneyler' };
  // Kaldırılan cihazla ölçüm ve keşif araçlarının eski adresleri laboratuvarın başlangıcını açar.
  ['sensor','telefon-fizik','sismograf','gokyuzu','dokunsal-grafik'].forEach(name => { aliases[name] = 'bilim-lab'; });
  ['olcum','sensor','fizik','titresim','kesfet','gokyuzu','grafik'].forEach(name => App.router.alias('bilim-lab/' + name, 'bilim-lab'));
  Object.entries(aliases).forEach(([from, to]) => App.router.alias(from, to));
  function migrateTools(raw) {
    return Array.isArray(raw) ? [...new Set(raw.filter(r => typeof r === 'string').map(r => /^vatandas(?:\/|$)/.test(r) ? 'bilim-lab' : Object.hasOwn(aliases, r.split('/')[0]) || r.startsWith('bilim-lab/') ? 'bilim-lab' : r))] : null;
  }
  for (const key of ['pinnedTools', 'recentTools', 'homeWidgets']) {
    const next = migrateTools(App.prefs.get(key, null)); if (next) App.prefs.set(key, next);
  }
  /** @type {{id: string, icon: string, label: string[], cards: [string, string, string[], string[]][]}[]} */
  const branches = [
    { id: 'sanal', icon: 'lightbulb', label: ['Sanal Deneyler', 'Virtual Experiments', 'Virtuelle Experimente'], cards: [
      ['bilim-lab/deneyler', 'lightbulb', ['Deney kataloğu', 'Experiment catalogue', 'Experimentkatalog'], ['Fizik, kimya ve biyoloji simülasyonları. Ders ve sınıfa göre seç.', 'Physics, chemistry and biology simulations by subject and grade.', 'Simulationen für Physik, Chemie und Biologie nach Fach und Klasse.']],
      ['bilim-lab/modeller', 'layers', ['Hesaplamalı modeller', 'Computational models', 'Berechnungsmodelle'], ['Değişkenleri değiştir ve sonuçları grafikle karşılaştır.', 'Change variables and compare results on a graph.', 'Variablen ändern und Ergebnisse im Diagramm vergleichen.']],
      ['modeller', 'cube', ['3B öğrenme modelleri', '3D learning models', '3D-Lernmodelle'], ['Atom, hücre, kalp ve diğer modelleri döndürerek incele.', 'Rotate and explore atoms, cells, the heart and more.', 'Atome, Zellen, das Herz und weitere Modelle drehen und erkunden.']]
    ] }
  ];
  const nested = new Map(branches.flatMap(branch => branch.cards
    .filter(([path]) => path.startsWith('bilim-lab/'))
    .map(card => [card[0].split('/')[1], { branch, card }])));
  const title = () => T('Deney Laboratuvarı', 'Experiment Laboratory');
  const experimentLabel = id => { const a = App.scienceLabModel.experiments[id].title; return T(a[0], a[1]); };
  function featured() {
    const visual = kind => '<svg viewBox="0 0 180 120" aria-hidden="true" focusable="false">'+(kind==='ph'
      ? '<path d="M52 14v34L25 94q-5 12 9 12h70q14 0 9-12L86 48V14M46 14h46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M41 72h56l13 24q3 6-6 6H34q-9 0-6-6Z" fill="currentColor" opacity=".4"/><circle cx="64" cy="81" r="5" fill="currentColor"/><circle cx="79" cy="63" r="3" fill="currentColor"/><path d="M130 29v67m0-55h17m-17 18h12m-12 18h17" stroke="currentColor" stroke-width="4"/>'
      : '<rect x="44" y="26" width="92" height="80" rx="16" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 83q45-26 92 0v7q0 16-16 16H60q-16 0-16-16Z" fill="currentColor" opacity=".3"/><path d="M90 91V53m0 17Q58 70 66 48q25-2 24 22m0 7q30-2 26-25-24 0-26 25M40 20h100" fill="none" stroke="currentColor" stroke-width="5"/>')+'</svg>';
    const cards=[['ph','Sanal pH Deneyi','Virtual pH Experiment','Çözelti ekle, seyrelt ve nötrleşmeyi gözlemle.','Pour, dilute and observe neutralisation.'],['ekosistem','Ekosistem Kavanozu','Ecosystem Jar','Canlıları ve mevsimleri değiştir, dengeyi keşfet.','Change populations and seasons; explore balance.']];
    return '<section class="science-virtual" aria-labelledby="scienceVirtualTitle"><header><span class="science-virtual-kicker">'+T('Kamera gerekmez','No camera needed','Keine Kamera nötig')+'</span><h2 id="scienceVirtualTitle">'+T('Sanal deneyler','Virtual experiments')+'</h2><p>'+T('Bir deney seç ve hemen başla. Bunlar gerçek ölçüm değil, etkileşimli modellerdir.','Choose an experiment and start. These are interactive models, not real measurements.')+'</p></header><div class="science-lab-featured">'+cards.map(c=>'<a class="card science-virtual-card science-virtual-card--'+c[0]+'" href="#/bilim-lab/deneyler/'+c[0]+'"><div class="science-virtual-art">'+visual(c[0])+'</div><div><span class="science-virtual-tag">'+T('SANAL DENEY','SIMULATION')+'</span><h3>'+T(c[1],c[2])+'</h3><p>'+T(c[3],c[4])+'</p><span class="science-virtual-cta">'+T('Deneyi başlat','Start experiment')+' <span aria-hidden="true">→</span></span></div></a>').join('')+'</div></section>';
  }

  function experiments(host, params) {
    if(params[0]==='katalog'){host.innerHTML='<div data-experiment-library></div>';return App.labs.render(host.firstElementChild,params.slice(1));}
    if(params[0]==='ph')return App.phMetre.render(host);
    if(params[0]==='ekosistem')return App.ekosistem.render(host);
    host.innerHTML='<div class="science-lab-experiments"><div data-experiment-library></div></div>';
    return App.labs.render(host.querySelector('[data-experiment-library]'),params);
  }
  function overview(host, branch) {
    // Katalog ve modeller yan menüde, laboratuvarın altındadır; kart yalnız başka sayfaya gidenler içindir.
    host.innerHTML = (branch.id === 'sanal' ? featured() : '') + '<div class="lab-branch-grid">' + branch.cards.filter(([href]) => !href.startsWith('bilim-lab/')).map(([href, icon, label, desc]) =>
      '<a class="card lab-branch" href="#/' + href + '">' + App.icon(icon) + '<h2>' + esc(T(...label)) +
      '</h2><p>' + esc(T(...desc)) + '</p></a>').join('') + '</div>';
  }
  function models(host, id) {
    const M = App.scienceLabModel, ids = Object.keys(M.experiments);
    if (!Object.hasOwn(M.experiments, id || '')) id = ids[0];
    const def = M.experiments[id];
    host.innerHTML = '<section class="card science-model"><h2>' + esc(experimentLabel(id)) + '</h2><nav class="science-model-tabs" aria-label="' + esc(T('Yeni deney seç', 'Choose a new experiment')) + '">' + ids.map(k => '<a class="btn' + (k === id ? ' btn--primary' : '') + '" href="#/bilim-lab/modeller/' + k + '"' + (k === id ? ' aria-current="page"' : '') + '>' + esc(experimentLabel(k)) + '</a>').join('') + '</nav><p class="notice">' + esc(T('SİMÜLASYON · Donanımdan alınmış ölçüm değildir.', 'SIMULATION · Not a hardware measurement.')) + '</p><p>' + esc(T(def.assumptions[0], def.assumptions[1])) + '</p><p class="science-formula">' + esc(def.formula) + '</p><p>' + esc(T(def.question[0], def.question[1])) + '</p><form id="scienceModelForm"><div class="science-model-fields">' + def.fields.map(([key, label, value, min, max]) => '<label class="field">' + esc(M.fieldLabel(label)) + '<input class="input" data-model-param="' + key + '" type="number" min="' + min + '" max="' + max + '" step="any" value="' + value + '" required></label>').join('') + '</div><button class="btn btn--primary" type="submit">' + esc(T('Modeli hesapla', 'Calculate model')) + '</button></form><p id="scienceModelStatus" role="status"></p><output id="scienceModelResult"></output><canvas id="scienceModelChart" height="260" aria-label="' + esc(T('Kuramsal deney grafiği', 'Theoretical experiment chart')) + '"></canvas><div class="science-model-actions"><button class="btn" id="scienceModelCSV">CSV</button><button class="btn" id="scienceModelJSON">JSON</button></div></section>';
    let data, comparing = false;
    const $ = s => host.querySelector(s), out = $('#scienceModelResult');
    const scenario = App.experimentQuestion.take(id);
    const initial = scenario && App.experimentQuestion.scenarios(M, scenario);
    if (initial) host.querySelectorAll('[data-model-param]').forEach(el => {
      if (Object.hasOwn(initial.accepted, el.dataset.modelParam)) el.value = initial.accepted[el.dataset.modelParam];
    });
    const tools = document.createElement('div');
    tools.className = 'sw-stack';
    tools.innerHTML = '<label class="field">' + esc(T('Tahminin', 'Your prediction')) + '<textarea id="sciencePrediction" class="input" rows="2" maxlength="500"></textarea></label><div class="sw-actions"><label class="field">' + esc(T('Karşılaştırılacak değişken', 'Comparison variable')) + '<select class="input" id="scienceVariable">' + def.fields.map(([key,label]) => '<option value="' + key + '">' + esc(M.fieldLabel(label)) + '</option>').join('') + '</select></label><button type="button" class="btn" id="scienceCompare">' + esc(T('Değişkeni değiştir ve karşılaştır', 'Change the variable and compare')) + '</button></div><p id="scienceLegend"></p><label class="field">' + esc(T('Gözlemin', 'Your observation')) + '<textarea id="scienceObservation" class="input" rows="2" maxlength="500"></textarea></label>';
    $('#scienceModelForm').before(tools);
    if (scenario) {
      $('#scienceVariable').value = scenario.variable;
      const note = document.createElement('p');
      note.className = 'hint';
      note.textContent = T('Sorudaki tanınan değerler yerleştirildi. Diğer alanlarda modelin başlangıç değerleri var.', 'Recognized values were prefilled. Other fields use model defaults.') +
        (initial.invalid.length ? ' ' + T('Aralık dışında kalanlar:', 'Outside model range:') + ' ' + initial.invalid.join(', ') : '');
      tools.prepend(note);
    }
    const transfer = () => ({ ...data, hypothesis: $('#sciencePrediction').value, observation: $('#scienceObservation').value });
    function calculate() {
      try {
        const p = {}; host.querySelectorAll('[data-model-param]').forEach(el => { p[el.dataset.modelParam] = el.value.trim() ? Number(el.value) : NaN; });
        data = { ...M.evaluate(id, p), name: experimentLabel(id) };
        const variable = $('#scienceVariable').value;
        if (comparing) {
          const field = def.fields.find(([key]) => key === variable);
          const value = p[variable], min = field[3], max = field[4];
          const changed = value * 2 <= max && value * 2 >= min && value !== 0 ? value * 2 : (value + (value === max ? min : max)) / 2;
          data.comparison = M.evaluate(id, { ...p, [variable]: changed }).samples;
          data.comparisonLabel = M.fieldLabel(field[1]) + ' · ' + value + ' → ' + changed;
        }
        $('#scienceModelChart').hidden = false;
        const series = [{ pts: data.samples.map(s => [s.t, s.y]), color: 'accent' }];
        if (data.comparison) series.push({ pts: data.comparison.map(s => [s.t, s.y]), color: 'warn', dash: [7, 4] });
        App.lineChart($('#scienceModelChart'), series, { xName: def.axis, yName: def.unit });
        $('#scienceLegend').textContent = data.comparison ? T('Düz çizgi: başlangıç · Kesikli: ', 'Solid line: baseline · Dashed: ') + data.comparisonLabel : '';
        const num = value => String(Number(value.toPrecision(5))).replace('.', T(',', '.'));
        out.textContent = T('İnceleme noktası: ', 'Probe: ') + num(data.probe.x) + (id === 'polarization' ? '°' : ' s') + ' → ' + num(data.probe.y) + ' ' + data.unit;
        $('#scienceModelStatus').textContent = T('201 kuramsal örnek hesaplandı.', '201 theoretical samples calculated.');
      } catch (e) { data = null; $('#scienceModelChart').hidden = true; out.textContent = ''; $('#scienceModelStatus').textContent = T('Geçerli aralıkta sonlu sayılar gir.', 'Enter finite numbers within the valid range.'); }
      host.querySelectorAll('.science-model-actions button').forEach(b => b.disabled = !data);
    }
    $('#scienceModelForm').onsubmit = e => { e.preventDefault(); comparing = false; calculate(); };
    $('#scienceCompare').onclick = () => { comparing = true; calculate(); };
    host.querySelectorAll('[data-model-param]').forEach(el => el.addEventListener('input', () => { data = null; $('#scienceModelChart').hidden = true; out.textContent = ''; host.querySelectorAll('.science-model-actions button').forEach(b => b.disabled = true); $('#scienceModelStatus').textContent = T('Değişiklikleri hesapla.', 'Calculate your changes.'); }));
    $('#scienceModelJSON').onclick = () => { if (data) App.utils.downloadText('kampusai-' + id + '.json', JSON.stringify(data, null, 2), 'application/json'); };
    $('#scienceModelCSV').onclick = () => { if (data) App.utils.downloadText('kampusai-' + id + '.csv', 'x,y,unit,source\n' + data.samples.map(s => [s.t, s.y, data.unit, data.source].join(',')).join('\n'), 'text/csv;charset=utf-8'); };
    calculate();
  }
  function accuracyInfo(mode) {
    const notes = {
      deneyler: ['Sanal deneyler basitleştirilmiş modellere dayanır; gerçek bir laboratuvarda ölçülmüş sonuçlar değildir. Deneyin varsayımlarını ve birimlerini kontrol et.', 'Virtual experiments use simplified models, not results measured in a real laboratory. Check the assumptions and units.'],
      modeller: ['Hesaplar ekranda belirtilen ideal modelin varsayımlarıyla geçerlidir. Gerçek deneyde sürtünme, kayıplar ve ölçüm belirsizliği farklı sonuçlar doğurabilir.', 'Calculations assume the stated ideal model. Friction, losses and measurement uncertainty can change real-world results.']
    };
    const note = notes[mode];
    return note ? '<details class="accuracy-info science-accuracy"><summary>' + App.icon('info') + esc(T('Modelin sınırları', 'Model limits', 'Grenzen des Modells')) + '</summary><p>' + esc(T(note[0], note[1])) + '</p></details>' : '';
  }
  function render(view, params = []) {
    const mode = params[0], detail = nested.get(mode);
    const branch = detail?.branch || branches.find(item => item.id === mode) || branches[0];
    view.innerHTML = '<div class="page science-lab"><header class="science-lab-head"><h1>' + esc(title()) +
      '</h1>' + (params[1] ? '' : '<p>' + esc(mode === 'deneyler' ? T('Deney Kataloğu', 'Experiment Catalogue', 'Experimentkatalog') : mode === 'modeller' ? T('Hesaplamalı Modeller', 'Computational Models', 'Berechnungsmodelle') : T(...branch.label)) + '</p>') + '</header>' + (detail ? (mode === 'deneyler' && params[1] ? '<a class="btn btn--sm science-lab-back" href="#/bilim-lab/deneyler">' + App.icon('arrowLeft') +
        esc(T('Bölüme dön', 'Back to section', 'Zurück zum Bereich')) + '</a>' : '') + accuracyInfo(mode) : '') +
      '<div class="science-lab-content"></div></div>';
    const host = view.querySelector('.science-lab-content');
    let cleanup;
    switch (mode) {
      case 'deneyler': cleanup = experiments(host, params.slice(1)); break;
      case 'modeller': cleanup = models(host, params[1]); break;
      default: overview(host, branch);
    }
    host.querySelectorAll('h1').forEach(el => { if (el.textContent.trim() === title()) return el.remove(); const h = document.createElement('h2'); h.className = el.className; h.textContent = el.textContent; el.replaceWith(h); });
    const isExperiment = detail && (mode !== 'deneyler' || !!host.querySelector('#labHost') || ['ph','ekosistem'].includes(params[1]));
    let guideCleanup;
    if (isExperiment) { const panel=document.createElement('section'); panel.className='card lab-inquiry'; host.after(panel); /* önce deney, altında rehber */ const resolved = mode==='modeller' ? (Object.hasOwn(App.scienceLabModel.experiments, params[1] || '') ? params[1] : Object.keys(App.scienceLabModel.experiments)[0]) : params.slice(1).join('/'); guideCleanup=App.labInquiry.mount(panel,host,mode+'/'+resolved); }
    App.setTitle(title()); App.hydrateIcons(view);
    return () => { if (guideCleanup) guideCleanup(); if (typeof cleanup === 'function') cleanup(); };
  }
  App.scienceLab = { render, migrateTools };
  App.router.register('bilim-lab', render);
})();
