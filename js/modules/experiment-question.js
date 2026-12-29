(function () {
  const T = (...args) => App.i18n.pick(...args);
  const number = '(^|[^\\p{L}\\p{N}.,+\\-])([+-]?\\d+(?:[.,]\\d+)?(?:e[+-]?\\d+)?)\\s*';
  const patterns = {
    rc: [
      ['voltage', 'v(?:olt)?', { v: 1, volt: 1 }],
      ['resistance', 'kω|k\\s*ohm|ω|ohm', { 'kω': 1, kohm: 1, 'ω': .001, ohm: .001 }],
      ['capacitance', '[μµu]f|nf|mf|f', { 'μf': 1, 'µf': 1, uf: 1, nf: .001, mf: 1000, f: 1e6 }],
    ],
    cooling: [
      ['initial', '°?\\s*c', 1, /(?:başlangıç|initial|anfang)/g],
      ['ambient', '°?\\s*c', 1, /(?:ortam|ambient|room|umgebung)/g],
      ['rate', 's\\^?-1|\\/s|1\\/s|s⁻¹', 1],
    ],
    drag: [
      ['mass', 'kg|gram|g', { kg: 1, gram: .001, g: .001 }],
      ['drag', 'kg\\s*\\/\\s*s|n\\s*[·*]?\\s*s\\s*\\/\\s*m', 1],
    ],
  };
  function match(question) {
    const q = String(question || '').slice(0, 2400).toLowerCase().replace(/\u0307/g, '');
    const types = [
      ['rc', /(?:\brc\b|kondansat[oö]r|capacitor|kondensator)/, 'resistance'],
      ['cooling', /(?:so[ğg]uma|cooling|abk[uü]hlung)/, 'rate'],
      ['drag', /(?:hava direnci|air resistance|linear drag|luftwiderstand|terminal velocity|limit h[ıi]z)/, 'drag'],
    ].filter(([, pattern]) => pattern.test(q));
    if (types.length !== 1) return null;
    const [id, , varied] = types[0], values = {};
    const numberOf = m => Number(m[2].replace(',', '.'));
    const c = [];
    for (const [key, unit, scale, context] of patterns[id]) {
      const rx = new RegExp(number + '(' + unit + ')(?![\\p{L}/]|\\s*/)', 'gu');
      const matches = Array.from(q.matchAll(rx)).filter(m => key !== 'mass' || !/^\s*\//.test(q.slice(m.index + m[0].length)));
      if (key === 'initial' || key === 'ambient') {
        if (key === 'initial') c.push(...matches);
      } else {
        const m = matches[0];
        if (m) values[key] = numberOf(m) * (typeof scale === 'number' ? scale : scale[m[3].replace(/\s/g, '')]);
      }
      if (context) {
        const hint = Array.from(q.matchAll(context))[0];
        if (hint) {
          const m = matches.map(match => ({ match, distance: Math.abs(match.index + match[1].length - hint.index) })).sort((a, b) => a.distance - b.distance)[0];
          if (m?.distance <= 32) values[key] = numberOf(m.match);
        }
      }
    }
    if (id === 'cooling' && c.length === 2) {
      const pair = c.map(numberOf);
      if (!Object.hasOwn(values, 'initial')) values.initial = Object.hasOwn(values, 'ambient') && values.ambient === pair[0] ? pair[1] : pair[0];
      if (!Object.hasOwn(values, 'ambient') || (pair[0] !== pair[1] && values.ambient === values.initial))
        values.ambient = values.initial === pair[0] ? pair[1] : pair[0];
    }
    const variable = id === 'rc' && /kapasitans|capacitance|kapazit[aä]t/.test(q) && /(?:iki kat|doubl|verdoppel)/.test(q.split(/(?:kapasitans|capacitance|kapazit[aä]t)/).at(-1))
      ? 'capacitance' : id === 'drag' && /(?:k[uü]tle|mass|masse).{0,26}(?:iki kat|doubl|verdoppel)/.test(q) ? 'mass' : varied;
    return { id, values, variable };
  }
  function scenarios(model, result) {
    const definition = model.experiments[result.id];
    const accepted = {}, invalid = [];
    for (const [key, label, , min, max] of definition.fields) {
      if (!Object.hasOwn(result.values, key)) continue;
      const value = result.values[key];
      if (Number.isFinite(value) && value >= min && value <= max) accepted[key] = value;
      else invalid.push(model.fieldLabel ? model.fieldLabel(label) : label);
    }
    return { accepted, invalid };
  }
  let pending;
  function go(result) {
    pending = result;
    App.router.go('bilim-lab/modeller/' + result.id + '/sorudan');
  }
  function take(id) {
    const result = pending;
    pending = null;
    return result?.id === id ? result : null;
  }
  function action(question) {
    const result = match(question);
    if (!result) return null;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--sm experiment-question-action';
    button.textContent = T('Bu soruyu deneyle incele', 'Explore this question in a lab', 'Diese Frage im Labor untersuchen');
    button.onclick = () => go(result);
    return button;
  }
  App.experimentQuestion = { match, scenarios, go, take, action };
})();
