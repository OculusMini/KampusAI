/* Deterministic counterexample checks for explicitly specified propositional questions. */
(function (root) {
  const RULE = "logic-counterexample";
  const VARIABLES = /^[pqr]$/;
  const FORMULA = "[pqr¬∧∨→↔() \\t]{1,96}";
  const COUNTEREXAMPLE = "(?:geçişi çürüten|geçişe karşı örnek olan|geçiş için karşı örnek olan)";
  const ASSIGNMENT = "([pqr](?:(?:[ \\t]*,[ \\t]*|[ \\t]+ve[ \\t]+)[pqr]){0,2})[ \\t]+(?:değer[ \\t]+)?ataması[ \\t]+hangisidir\\??";
  const INLINE_QUESTION = new RegExp(
    "(?:^|\\n|[.!?][ \\t]+)(" + FORMULA + "(?:," + FORMULA + "){0,5})" +
    "[ \\t]+öncüllerinden[ \\t]+(" + FORMULA + ")[ \\t]+sonucuna[ \\t]+" +
    COUNTEREXAMPLE + "[ \\t]+" + ASSIGNMENT + "$"
  );
  const BLOCK_QUESTION = new RegExp(
    "(?:^|\\n)[ \\t]*öncüller[ \\t]*:[ \\t]*(" + FORMULA + "(?:," + FORMULA + "){0,5})" +
    "[ \\t]*\\n[ \\t]*sonuç[ \\t]*:[ \\t]*(" + FORMULA + ")[ \\t]*\\n" +
    "[ \\t]*(?:bu çıkarımı çürüten|bu çıkarıma karşı örnek olan)[ \\t]+" + ASSIGNMENT + "$"
  );
  const BLOCK_NATURAL = new RegExp(
    "(?:^|\\n)[ \\t]*öncül(?:ler)?[ \\t]*:[ \\t]*(" + FORMULA + "(?:," + FORMULA + "){0,5})" +
    "[ \\t]*\\n[ \\t]*sonuç[ \\t]*:[ \\t]*(" + FORMULA + ")[ \\t]*\\n" +
    "[ \\t]*aşağıdaki doğruluk atamalarından hangisi bu çıkarımın geçersizliğini gösteren karşı örnektir\\??$"
  );
  const INTRO = /^(?:[\p{L}]{1,32} (?:üç|iki|bir) önerme ile çalışıyor\.\s*)?(?:[pqr]\s*:\s*[^.!?\n]{1,100}\.\s*){0,3}(?:d\s*[:=]?\s*doğru,\s*y\s*[:=]?\s*yanlış(?:\s+anlamındadır)?\.?)?$/u;
  const OPTION = /^\s*(?:[-*]\s+)?(?:\(([A-E])\)|([A-E])[).:])\s*(\S.*?)\s*$/i;
  const BINARY = [
    { symbol: "↔", apply: (a, b) => a === b, single: true },
    { symbol: "→", apply: (a, b) => !a || b, single: true },
    { symbol: "∨", apply: (a, b) => a || b },
    { symbol: "∧", apply: (a, b) => a && b },
  ];

  function parseFormula(formula) {
    const tokens = formula.replace(/[ \t]/g, "");
    if (!tokens.length || !/^[pqr¬∧∨→↔()]+$/.test(tokens)) throw new Error("formula");

    let at = 0;
    function term() {
      const token = tokens[at++];
      if (token === "¬") {
        const operand = term();
        return values => !operand(values);
      }
      if (token === "(") {
        const inner = expression(0);
        if (tokens[at++] !== ")") throw new Error("parenthesis");
        return inner;
      }
      if (!VARIABLES.test(token || "")) throw new Error("variable");
      return values => values[token];
    }

    function expression(level) {
      const operator = BINARY[level];
      if (!operator) return term();

      let left = expression(level + 1);
      let used = false;
      while (tokens[at] === operator.symbol) {
        if (used && operator.single) throw new Error("ambiguous chain");
        used = true;
        at += 1;
        const before = left;
        const right = expression(level + 1);
        left = values => operator.apply(before(values), right(values));
      }
      return left;
    }

    const evaluate = expression(0);
    if (at !== tokens.length) throw new Error("unexpected token");
    return evaluate;
  }

  function truthValue(value) {
    if (value === "d" || value === "doğru") return true;
    if (value === "y" || value === "yanlış") return false;
    return undefined;
  }

  function readAssignment(value, variables) {
    const text = value.trim().toLocaleLowerCase("tr-TR").replace(/^\((.*)\)$/, "$1").trim();
    if (/[:=]/.test(text)) {
      const values = new Map();
      for (const part of text.split(/\s*[,;]\s*/)) {
        const match = /^([pqr])\s*[:=]\s*(d|y|doğru|yanlış)$/.exec(part);
        if (!match || !variables.includes(match[1]) || values.has(match[1])) return null;
        values.set(match[1], truthValue(match[2]));
      }
      return values.size === variables.length ? variables.map(name => values.get(name)) : null;
    }
    const parts = text.split(/\s*[,;]\s*|\s+/);
    const values = parts.map(truthValue);
    return values.length === variables.length && values.every(value => value !== undefined) ? values : null;
  }

  function readOptions(question) {
    const stem = [];
    const options = [];
    for (const line of question.normalize("NFKC").trim().split(/\r?\n/)) {
      if (!line.trim()) continue;
      const match = OPTION.exec(line);
      if (match) {
        const label = (match[1] || match[2]).toUpperCase();
        if (label !== "ABCDE"[options.length]) return null;
        options.push({ label, value: match[3] });
      } else {
        if (options.length) return null;
        stem.push(line);
      }
    }
    return options.length >= 2 ? { stem: stem.join("\n"), options } : null;
  }

  function readChoice(answerText) {
    const answer = answerText.normalize("NFKC").trim();
    const explicit = /(?:^|\n)[ \t]*(?:[-*][ \t]+)?(?:\*\*)?(?:doğru[ \t]+)?(?:cevap|yanıt|seçenek|şık|sonuç)(?:\*\*)?(?:[ \t]*:[ \t]*|[ \t]+)(?:\*\*)?([A-E])(?:[ \t]+(?:seçeneği|şıkkı|doğru))?[ \t]*(?:[.)!])?(?:\*\*)?[ \t]*(?=$|\r?\n)/gi;
    const matches = new Set(Array.from(answer.matchAll(explicit), match => match[1].toUpperCase()));
    const lastLine = answer.slice(answer.lastIndexOf("\n") + 1).trim();
    const lastChoice = /^(?:\*\*)?([A-E])(?:[ \t]+(?:seçeneği|şıkkı|doğru))?[.)!]?(?:\*\*)?$/i.exec(lastLine);
    if (lastChoice) matches.add(lastChoice[1].toUpperCase());
    return matches.size === 1 ? matches.values().next().value : null;
  }

  function solveCounterexample(question) {
    if (typeof question !== "string" || question.length > 12000) return null;
    const parsed = readOptions(question);
    if (!parsed) return null;

    const stem = parsed.stem.trim().toLocaleLowerCase("tr-TR");
    const match = INLINE_QUESTION.exec(stem) || BLOCK_QUESTION.exec(stem) || BLOCK_NATURAL.exec(stem);
    if (!match) return null;
    const intro = stem.slice(0, match.index).trim();
    if (!INTRO.test(intro) && !INTRO.test(intro + ".")) return null;

    const formulas = [...match[1].split(","), match[2]];
    const variables = match[3] ? match[3].match(/[pqr]/g) : [...new Set(formulas.join("").match(/[pqr]/g))].sort();
    if (!variables.length || new Set(variables).size !== variables.length) return null;
    if (formulas.some(formula => [...formula.matchAll(/[pqr]/g)].some(([symbol]) => !variables.includes(symbol)))) return null;

    const options = parsed.options.map(option => ({
      label: option.label,
      values: readAssignment(option.value, variables),
      none: /^(?:hiçbiri|hiçbir atama)[.!]?$/iu.test(option.value.trim()),
    }));
    const none = options.filter(option => option.none);
    if (none.length>1 || options.some(option => !option.values && !option.none)) return null;

    let evaluators;
    try {
      evaluators = formulas.map(parseFormula);
    } catch {
      return null;
    }
    const conclusion = evaluators.pop();

    const counterexamples = new Set();
    for (let mask = 0; mask < (1 << variables.length); mask += 1) {
      const values = variables.map((_, index) => !!(mask & (1 << index)));
      const assignment = Object.fromEntries(variables.map((name, index) => [name, values[index]]));
      if (evaluators.every(evaluate => evaluate(assignment)) && !conclusion(assignment)) {
        counterexamples.add(values.map(value => value ? "D" : "Y").join(""));
      }
    }
    const matching = options.filter(option => option.values && counterexamples.has(option.values.map(value => value ? "D" : "Y").join("")));
    if (matching.length === 0 && none.length === 1) {
      const explanation = counterexamples.size ?
        "Verilen atamaların hiçbiri bütün öncülleri doğru ve sonucu yanlış yapmıyor." :
        "Bütün öncülleri doğru ve sonucu yanlış yapan bir doğruluk ataması yok.";
      return { expected: none[0].label, assignment: null, values: "Hiçbiri", explanation, options: parsed.options };
    }
    if (matching.length !== 1) return null;

    const expected = matching[0].label;
    const assignment = Object.fromEntries(variables.map((name, index) => [name, matching[0].values[index] ? "D" : "Y"]));
    const values = variables.map(name => name + "=" + assignment[name]).join(", ");
    const explanation = expected + " seçeneğindeki " + values + " atamasında bütün öncüller doğru, sonuç yanlıştır.";
    return { expected, assignment, values, explanation, options: parsed.options };
  }

  function inspectLogicQuestion(question, answerText, option) {
    if (typeof answerText !== "string" || answerText.length > 100000) return null;
    const given = option || readChoice(answerText);
    if (!given) return null;
    const solution = solveCounterexample(question);
    if (!solution || !solution.options.some(item => item.label === given)) return null;
    const { expected, assignment, explanation } = solution;
    return {
      check: { rule: RULE, expected, given, assignment },
      issue: expected === given ? null : { rule: RULE, detail: explanation },
    };
  }

  const api = { inspectLogicQuestion, solveCounterexample };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (root.App || root).logicAudit = api;
})(typeof window === "object" ? window : globalThis);