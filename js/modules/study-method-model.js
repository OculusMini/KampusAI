/* Personal study comparison with parallel, offline question sets. */
(function () {
  const WEEK = 7 * 24 * 60 * 60 * 1000;
  const route = "calisma-yontemim";
  const prefix = "personal-study-method:v1:";
  const conditions = ["example-first", "problem-first"];
  const labels = {
    "example-first": ["Önce örnek", "Example first", "Beispiel zuerst"],
    "problem-first": ["Önce soru", "Problem first", "Aufgabe zuerst"],
  };
  const topics = {
    equations: ["Denklemler", "Equations", "Gleichungen"],
    proportion: ["Doğru orantı", "Direct proportion", "Direkte Proportionalität"],
    percentage: ["Yüzde", "Percentages", "Prozentrechnung"],
  };
  const taskTypes = (method) => method === conditions[0] ? ["example", "practice"] : ["practice", "example"];
  const opposite = (method) => conditions[1 - conditions.indexOf(method)];
  const validTime = (value) => Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15 - WEEK;

  function steps({ topic, seed }) {
    const first = conditions[Object.keys(topics).indexOf(topic) % 2];
    const methods = [first, opposite(first)];
    const arms = seed % 2 ? [1, 0] : [0, 1];
    return methods.flatMap((method, index) => taskTypes(method).map((type) => ({ method, arm: arms[index], type, slot: type === "example" ? 0 : 1 })))
      .concat(methods.slice().reverse().flatMap((method) => {
        const arm = arms[methods.indexOf(method)];
        return [2, 3].map((slot) => ({ method, arm, type: "check", slot }));
      }));
  }

  function question({ topic, seed }, { arm, slot }) {
    const number = 4 + Math.floor(seed / 2) % 12 + 4 * arm + slot;
    if (topic === "equations") {
      const a = 3 + seed % 3;
      const b = 4 + (Math.floor(seed / 6) % 6);
      const right = a * number + b;
      return { text: [`${a}x + ${b} = ${right}. x kaçtır?`, `${a}x + ${b} = ${right}. Find x.`, `${a}x + ${b} = ${right}. Bestimme x.`],
        answer: number, solution: `${a}x = ${right} − ${b} = ${a * number}. x = ${a * number} ÷ ${a} = ${number}.` };
    }
    if (topic === "proportion") {
      const base = 3 + seed % 3;
      const cost = base * number;
      const target = base + 2 + slot;
      return { text: [`${base} kg pirinç ${cost} TL. Birim fiyat sabitken ${target} kg kaç TL olur?`,
        `${base} kg of rice costs ${cost} TL. At the same unit price, what does ${target} kg cost in TL?`,
        `${base} kg Reis kosten ${cost} TL. Wie viel kosten ${target} kg bei gleichem Kilopreis?`],
        answer: target * number, solution: `${cost} ÷ ${base} = ${number} TL/kg. ${number} × ${target} = ${target * number} TL.` };
    }
    const price = number * 10;
    const discount = price / 5;
    return { text: [`${price} TL’lik ürüne %20 indirim yapılıyor. Yeni fiyat kaç TL olur?`,
      `An item costs ${price} TL before a 20% discount. What is its new price in TL?`,
      `Ein Artikel für ${price} TL wird um 20 % reduziert. Wie hoch ist der neue Preis in TL?`],
      answer: price - discount, solution: `${price} ÷ 5 = ${discount} TL. ${price} − ${discount} = ${price - discount} TL.` };
  }

  function create(topic, seed) {
    if (!Object.hasOwn(topics, topic) || !Number.isSafeInteger(seed) || seed < 0) throw new Error("Invalid study pair");
    return { id: prefix + topic, kind: "personal-study-method", topic, seed, responses: [] };
  }

  function valid(row) {
    if (!row || row.demo || row.kind !== "personal-study-method" || !Object.hasOwn(topics, row.topic) ||
        row.id !== prefix + row.topic || !Number.isSafeInteger(row.seed) || row.seed < 0 ||
        !Array.isArray(row.responses) || row.responses.length > 8) return false;
    const schedule = steps(row);
    return row.responses.every((r, i) => r && validTime(r.at) && validTime(r.elapsedMs) && r.elapsedMs <= 3600000 &&
      (i === 0 || row.responses[i - 1].at <= r.at) && (schedule[i].type === "example" ? r.value === null :
        Number.isSafeInteger(r.value) && Math.abs(r.value) <= 1000000) &&
      (i < 4 || r.at - row.responses[3].at >= WEEK));
  }

  function state(row, now = Date.now()) {
    if (!valid(row)) return null;
    const index = row.responses.length;
    const due = index >= 4 ? row.responses[3].at + WEEK : null;
    if (index === 8) return { phase: "done", due };
    if (due != null && now < due) return { phase: "waiting", due };
    const step = steps(row)[index];
    return { phase: step.type, index, due, step, item: question(row, step) };
  }

  function answer(row, value, elapsedMs, now = Date.now()) {
    const current = state(row, now);
    if (!current?.step || !validTime(now) || now < (row.responses.at(-1)?.at ?? 0)) throw new Error("Study activity is unavailable");
    const input = String(value).trim();
    const integer = /^[+-]?\d{1,7}$/.test(input) ? Number(input) : NaN;
    if (current.phase !== "example" && (Number.isNaN(integer) || Math.abs(integer) > 1000000)) throw new Error("Enter a whole number");
    const response = { value: current.phase === "example" ? null : integer, at: now, elapsedMs: Math.max(0, Math.min(3600000, Math.round(elapsedMs) || 0)) };
    return { ...row, responses: [...row.responses, response] };
  }

  function report(rows) {
    const results = Object.fromEntries(conditions.map((id) => [id, { correct: 0, total: 0, studyMs: 0, checkMs: 0 }]));
    const seen = new Set(), completed = rows.filter((row) => {
      if (!valid(row) || row.responses.length !== 8 || seen.has(row.topic)) return false;
      seen.add(row.topic);
      return true;
    });
    for (const row of completed) {
      steps(row).forEach((step, index) => {
        const result = results[step.method], response = row.responses[index];
        if (step.type === "check") {
          result.total++;
          if (response.value === question(row, step).answer) result.correct++;
          result.checkMs += response.elapsedMs;
        } else result.studyMs += response.elapsedMs;
      });
    }
    const difference = results[conditions[0]].correct - results[conditions[1]].correct;
    return { results, pairs: completed.length, preferred: completed.length >= 3 && Math.abs(difference) >= 2 ?
      conditions[difference > 0 ? 0 : 1] : null };
  }

  function nextCheck(rows, now = Date.now()) {
    return rows.find(row => state(row, now)?.phase === "check")?.topic ?? null;
  }

  App.studyMethodModel = { route, prefix, topics, conditions, labels, create, valid, state, answer, report, nextCheck, WEEK };
})();
