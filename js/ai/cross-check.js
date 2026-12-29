/* =========================================================
   cross-check.js — isteğe bağlı çapraz kontrol

   Yerel modelin cevabı gösterildikten sonra aynı soru, Ayarlar → Yapay zekâ'da
   seçili internet modeline (App.engine.cloud()) bir kez daha sorulur ve iki son
   sonuç karşılaştırılır. Hangisinin doğru olduğuna karar VERMEZ.

     • Varsayılan kapalıdır. Kapalıyken ya da internet yokken hiçbir istek gitmez.
     • Yalnız kimlik bilgileri maskelenmiş soru metni gider; sohbet geçmişi, kayıtlar,
       yerel cevap ve ad gitmez. Fotoğraf ayrı izne bağlıdır ve o da maskelenir.
     • Yerel cevapta karşılaştırılacak bir sonuç yoksa soru hiç gönderilmez.
     • 20 saniyede yanıt gelmezse ya da servis hata verirse sessizce vazgeçilir.
     • İnternet modelinin tam cevabı saklanmaz; yalnız iki kısa sonuç sohbetle
       birlikte cihazda tutulur (sync.js bunları eşitlemeye katmaz).
   Test: tools/cross-check-check.mjs, tools/cross-check-ui-check.mjs
   ========================================================= */
(function () {
  const P = (tr, en, de) => App.i18n.pick(tr, en, de);
  const PREF = "aiCapraz", PREF_PHOTO = "aiCaprazFoto";
  const LIMIT_MS = 20000, PHOTO_MS = 30000;

  /* ---------------- Metni sadeleştirme ---------------- */
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "" };
  const AUDIT_NOTE = /\n\n\*(?:Denetim|Audit): \d+ [\s\S]*$/;

  function plain(text) {
    let s = String(text || "").replace(AUDIT_NOTE, "").replace(/<think>[\s\S]*?<\/think>/gi, "")
      .replace(/\\(?:left|right|displaystyle|quad|qquad)(?![a-zA-Z])/g, "").replace(/\\[,;:! ]/g, " ").replace(/~/g, " ")
      .replace(/\\(?:text|mathrm|mathbf|textbf|operatorname|boxed|fbox)\s*(?=\{)/g, (m) => (/box/.test(m) ? "§" : ""))
      .replace(/\\(?:times|cdot|ast)(?![a-zA-Z])/g, "*").replace(/\\pi(?![a-zA-Z])/g, "π").replace(/\\Omega(?![a-zA-Z])/g, "Ω").replace(/\\mu(?![a-zA-Z])/g, "µ")
      .replace(/\\(?:approx|simeq)(?![a-zA-Z])/g, "≈").replace(/\\(?:to|rightarrow|Rightarrow)(?![a-zA-Z])/g, "→").replace(/\\%/g, "%")
      .replace(/\^\s*\{?\s*\\circ\s*\}?/g, "°").replace(/\\degree/g, "°");
    for (let i = 0; i < 4; i++) {
      s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b) => (/^[\p{L}°µΩ]+$/u.test(a.trim()) ? a.trim() + "/" + b.trim() : "((" + a + ")/(" + b + "))"))
        .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)").replace(/\^\s*\{([^{}]*)\}/g, "^($1)").replace(/§\{([^{}]*)\}/g, "§$1§").replace(/(^|[^\\^_§])\{([^{}]*)\}/g, "$1$2");
    }
    return s.replace(/\\[()[\]]/g, "").replace(/\$|\*\*|__|`/g, "").replace(/^[ \t]*[#>]+[ \t]*/gm, "")
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => "^(" + m.replace(/./gu, (c) => SUP[c]) + ")")
      .replace(/[×·∙⋅]/g, "*").replace(/[−–]/g, "-").replace(/÷/g, "/").replace(/μ/g, "µ").replace(/Ω/g, "Ω").replace(/º/g, "°").replace(/℃/g, "°C")
      .replace(/[\u00a0\u202f\u2009]/g, " ");
  }

  /* ---------------- Birimler: SI çarpanı + boyut ---------------- */
  // Boyut: m kg s A K mol rad üsleri
  const D = (m, kg, s, A, K, mol, rad) => [m || 0, kg || 0, s || 0, A || 0, K || 0, mol || 0, rad || 0];
  const BASE = {
    m: [1, D(1)], g: [1e-3, D(0, 1)], s: [1, D(0, 0, 1)], A: [1, D(0, 0, 0, 1)], K: [1, D(0, 0, 0, 0, 1)], mol: [1, D(0, 0, 0, 0, 0, 1)],
    N: [1, D(1, 1, -2)], J: [1, D(2, 1, -2)], W: [1, D(2, 1, -3)], Pa: [1, D(-1, 1, -2)], Hz: [1, D(0, 0, -1)], V: [1, D(2, 1, -3, -1)],
    C: [1, D(0, 0, 1, 1)], F: [1, D(-2, -1, 4, 2)], T: [1, D(0, 1, -2, -1)], Wb: [1, D(2, 1, -2, -1)], H: [1, D(2, 1, -2, -2)], "Ω": [1, D(2, 1, -3, -2)],
    L: [1e-3, D(3)], l: [1e-3, D(3)], M: [1e3, D(-3, 0, 0, 0, 0, 1)], eV: [1.602176634e-19, D(2, 1, -2)], cal: [4.184, D(2, 1, -2)], bar: [1e5, D(-1, 1, -2)]
  };
  const PREFIX = { G: 1e9, M: 1e6, k: 1e3, d: .1, c: .01, m: 1e-3, "µ": 1e-6, n: 1e-9, p: 1e-12 };
  const EXTRA = {
    min: [60, D(0, 0, 1)], dk: [60, D(0, 0, 1)], h: [3600, D(0, 0, 1)], sa: [3600, D(0, 0, 1)], sn: [1, D(0, 0, 1)], "gün": [86400, D(0, 0, 1)],
    atm: [101325, D(-1, 1, -2)], mmHg: [133.322, D(-1, 1, -2)], cmHg: [1333.22, D(-1, 1, -2)], hPa: [100, D(-1, 1, -2)], ton: [1000, D(0, 1)],
    lt: [1e-3, D(3)], rad: [1, D(0, 0, 0, 0, 0, 0, 1)], "°": [Math.PI / 180, D(0, 0, 0, 0, 0, 0, 1)], "°C": [1, D(0, 0, 0, 0, 1)], ohm: [1, D(2, 1, -3, -2)]
  };
  const WORDS = {
    metre: "m", meter: "m", kilometre: "km", kilometer: "km", santimetre: "cm", centimeter: "cm", zentimeter: "cm", milimetre: "mm", millimeter: "mm",
    metrekare: "m^2", "metreküp": "m^3", saniye: "s", second: "s", seconds: "s", sekunden: "s", dakika: "min", minute: "min", minutes: "min", minuten: "min",
    saat: "h", hour: "h", hours: "h", stunden: "h", gram: "g", gramm: "g", grams: "g", kilogram: "kg", kilogramm: "kg", newton: "N", joule: "J", jul: "J", kilojoule: "kJ",
    watt: "W", volt: "V", amper: "A", ampere: "A", kelvin: "K", pascal: "Pa", paskal: "Pa", hertz: "Hz", coulomb: "C", kulon: "C", tesla: "T", farad: "F", litre: "L", liter: "L",
    mililitre: "mL", milliliter: "mL", mol: "mol", molar: "M", derece: "°", degrees: "°", grad: "°", radyan: "rad", kalori: "cal", kilokalori: "kcal", atmosfer: "atm", santigrat: "°C"
  };
  const SUFFIX = /(?:d[ıiuü]r|t[ıiuü]r)$/;

  function symbol(name) {
    if (Object.prototype.hasOwnProperty.call(EXTRA, name)) return EXTRA[name];
    if (Object.prototype.hasOwnProperty.call(BASE, name)) return BASE[name];
    const base = name.slice(1), k = PREFIX[name[0]];
    if (k && Object.prototype.hasOwnProperty.call(BASE, base) && base !== "M" && (base !== "l" || /[mcdµ]/.test(name[0]))) return [k * BASE[base][0], BASE[base][1]];
    if (/^mM$/.test(name)) return [1, BASE.M[1]];
    const low = name.toLocaleLowerCase("tr"), word = WORDS[low] || WORDS[low.replace(SUFFIX, "")];
    if (!word) return null;
    const [w, pow] = word.split("^"), found = symbol(w);
    return pow ? [found[0] ** pow, found[1].map((x) => x * pow)] : found;
  }

  /** Metnin başındaki birim → { text, factor, dim, end }; bilinmeyen bileşik birimde dim = "?…" */
  function unitAt(s) {
    let at = /^\s*/.exec(s)[0].length, factor = 1, dim = D(), text = "", sign = 1, group = 0, count = 0;
    const start = at;
    if (s[at] === "%") return { text: "%", factor: .01, dim: D().join(), end: at + 1 };
    for (;;) {
      const m = /^(°C|°|[\p{L}Ωµ]+)(?:\^\(?([+-]?\d+)\)?|([23])(?![\d.,]))?/u.exec(s.slice(at));
      const found = m && symbol(m[1]);
      if (!found) {
        if (!count) return { text: "", factor: 1, dim: D().join(), end: 0 };
        return { text: s.slice(start, at) + (m ? m[1] : ""), factor: 1, dim: "?" + s.slice(start, at + (m ? m[0].length : 0)).replace(/\s/g, ""), end: at + (m ? m[0].length : 0) };
      }
      const pow = Number(m[2] || m[3] || 1) * sign;
      factor *= found[0] ** pow; dim = dim.map((x, i) => x + found[1][i] * pow);
      at += m[0].length; count++;
      if (group && s[at] === ")") { at++; group = 0; sign = 1; }
      const next = /^\s*([*/])\s*(\(?)(?=[\p{L}°Ωµ])/u.exec(s.slice(at));
      if (!next) break;
      sign = next[1] === "/" ? -1 : group ? -1 : 1;
      if (next[2]) group = 1;
      at += next[0].length;
    }
    text = s.slice(start, at).trim();
    return { text, factor, dim: dim.join(), end: at };
  }

  /* ---------------- Sayılar ---------------- */
  // "1.500" Türkçede bin beş yüz, İngilizcede bir buçuk olabilir: iki okuma da denenir
  const GROUPED = /^\d{1,3}([.,])\d{3}$/;
  function literal(token, thousands) {
    let s = token.replace(/ /g, "");
    if (GROUPED.test(s)) return Number(thousands ? s.replace(/[.,]/, "") : s.replace(",", "."));
    const marks = s.match(/[.,]/g) || [];
    if (marks.length > 1) {
      const last = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
      s = new Set(marks).size === 1 ? s.replace(/[.,]/g, "") : s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1);
    }
    return Number(s.replace(",", "."));
  }
  const TOKEN = /^(?:\d{1,3}(?: \d{3})+(?![\d.,])|\d+(?:[.,]\d+)*)/;

  /** Metnin başındaki sayısal ifade: 3*10^(8), 2√3, 5π, 4/3, ((1)/(2)) */
  function expressionAt(s, thousands) {
    let at = 0, depth = 0;
    /** @type {{grouped: boolean, simple: boolean, decimals: number, alone?: boolean}} */
    const info = { grouped: false, simple: true, decimals: 0 };
    const skip = () => { while (s[at] === " ") at++; };
    const fail = () => { throw new Error("sayı değil"); };
    function atom() {
      if (++depth > 12) fail();
      let v;
      if (s[at] === "(") { at++; info.simple = false; v = sum(); skip(); if (s[at++] !== ")") fail(); }
      else if (s[at] === "√") { at++; info.simple = false; v = Math.sqrt(atom()); }
      else if (s[at] === "π") { at++; info.simple = false; v = Math.PI; }
      else {
        const m = TOKEN.exec(s.slice(at));
        if (!m) fail();
        at += m[0].length; v = literal(m[0], thousands);
        const parts = m[0].match(/[.,]/g) || [];
        if (parts.length > 1 && new Set(parts).size === 1 && !/^\d{1,3}(?:[.,]\d{3})+$/.test(m[0])) info.alone = false;   // "2,3,5" bir liste
        if (GROUPED.test(m[0])) info.grouped = true;
        else if (/[.,]\d+$/.test(m[0]) && (m[0].match(/[.,]/g) || []).length === 1) info.decimals = m[0].length - m[0].search(/[.,]/) - 1;
        const e = /^[eE]([+-]?\d{1,3})(?![\p{L}\d])/u.exec(s.slice(at));
        if (e) { at += e[0].length; v *= 10 ** Number(e[1]); info.simple = false; }
      }
      const p = /^\^(?:\(([+-]?\d{1,3})\)|([+-]?\d{1,3}))/.exec(s.slice(at));
      if (p) { at += p[0].length; v **= Number(p[1] || p[2]); info.simple = false; }
      depth--; return v;
    }
    function product() {
      let v = atom();
      for (;;) {
        if (/^ ?[√π]/.test(s.slice(at))) { skip(); v *= atom(); continue; }
        const m = /^\s*([*/x])\s*(?=[\d(√π])/.exec(s.slice(at));
        if (!m) return v;
        at += m[0].length; const b = atom(); info.simple = false; v = m[1] === "/" ? v / b : v * b;
      }
    }
    function sum() {
      skip(); let sign = 1; if (/[+-]/.test(s[at] || "")) { sign = s[at] === "-" ? -1 : 1; at++; skip(); }
      let v = sign * product();
      for (;;) {
        const m = /^\s*([+-])\s*(?=[\d(√π])/.exec(s.slice(at));
        if (!m) return v;
        at += m[0].length; info.simple = false; v += (m[1] === "-" ? -1 : 1) * product();
      }
    }
    try { const v = sum(); return Number.isFinite(v) ? { ...info, v, end: at } : null; } catch (e) { return null; }
  }

  // Bu okuyucunun hesaplamadığı yazımlar (log 2, 5!, 3 < x < 5, 1 1/2, 5 ± 1): "aynı" ya da "farklı" denmez
  const UNREAD_BEFORE = /[<>≤≥±]|\\(?:l|g|n)eq?(?![a-z])|\\pm|(?:^|[^\p{L}])(?:log|ln|a?r?c?(?:sin|cos|tan|cot|sec|csc))(?!\p{L})/iu;
  const UNREAD_AFTER = /^(?:!|\s*[*/^])|^\s*[+\-]\s*[\p{L}(√]|[<>≤≥±]|\\(?:l|g|n)eq?(?![a-z])|\\pm|(?:^|[^\p{L}\p{N}_^(.,])\d/u;

  /** İfadedeki ilk büyüklük: { alts:[{raw,si}], unit, dim, factor, whole, decimals, text } */
  function quantity(source) {
    const s = String(source);
    for (const m of s.matchAll(/[+-]?\s*%?\s*(?:[\d√π]|\((?=[\s(+-]*[\d√π]))/g)) {
      const before = s.slice(0, m.index);
      if (/\^\($/.test(before)) continue;                      // üs, sonuç değil
      if (/[\p{L}\d_^.,]$/u.test(before) && !/^\s/.test(m[0]) && !/[.,]\s*$/.test(before)) continue;   // v2, x^2 gibi yerler sayı değil
      const inside = /\p{L}\($/u.test(before);                 // C(5,2), f(3): işlev içi
      const percent = /%/.test(m[0]), from = s.slice(m.index).replace("%", " ");
      const lead = /^\s*/.exec(from)[0].length, body = from.slice(lead).replace(/^([+-])\s+/, "$1");
      const a = expressionAt(body, false);
      if (!a) continue;
      const rest = body.slice(a.end);
      if (/^\.\s*\p{Ll}/u.test(rest) || /^['’]?(?:inci|nci|üncü|ncı|ıncı|uncu|th|st|nd|rd)(?!\p{L})/u.test(rest)) continue;      // "2. yasa"
      if (/^\s?[a-zA-Z](?=\s*[+\-*/^=])/.test(rest) && !symbol(rest.trim()[0])) return null;                                      // "2x + 1" bir sayı değil
      const u = percent ? { text: "%", factor: .01, dim: D().join(), end: 0 } : unitAt(rest);
      const values = [a.v];
      if (a.grouped) values.push(expressionAt(body, true).v);
      const kelvin = u.text === "°C" || /^santigrat/i.test(u.text) ? 273.15 : 0;
      const out = {
        alts: values.map((v) => ({ raw: v, si: v * u.factor + kelvin })), unit: u.text, dim: u.dim, factor: u.factor, kelvin,
        unsure: inside || UNREAD_BEFORE.test(before) || a.alone === false,
        whole: a.simple && Number.isInteger(a.v), decimals: a.simple && !a.grouped ? a.decimals : 0,
        text: ((percent ? "%" : "") + body.slice(0, a.end).trim() + (u.text && !percent ? (u.text === "°" ? "" : " ") + u.text : ""))
      };
      // "1 saat 30 dakika" tek bir süredir
      const more = /^\s+(?=\d)/.exec(rest.slice(u.end));
      if (more && u.text) {
        const q = quantity(rest.slice(u.end + more[0].length));
        if (q && q.dim === out.dim && q.unit && q.factor < out.factor) {
          out.alts = [{ raw: NaN, si: out.alts[0].si + q.alts[0].si }]; out.unit += "+" + q.unit; out.whole = false; out.decimals = 0; out.text += " " + q.text;
        }
      }
      const tail = (more && out.unit.includes("+") ? "" : rest.slice(u.end)).replace(/\([^()]*\)/g, " ");     // "10 m/s (36 km/sa)": ayraç içi açıklamadır
      if (UNREAD_AFTER.test(tail) || (!u.text && /^\s?[a-zA-Z](?![\p{L}\p{N}])/u.test(tail))) out.unsure = true;
      return out;
    }
    return null;
  }

  /* ---------------- Son sonucu okuma ---------------- */
  const END = "(?![\\p{L}\\p{N}'’])";
  const LETTER_SAID = new RegExp("(?:^|[^\\p{L}])(?:cevap|yanıt|YANIT|seçenek|şık|ŞIK|answer|option|antwort|lösung)(?:\\s+(?:şıkkı|seçeneği|is|ist))?\\s*(?:[:：=]\\s*|\\s+)[(\\[]?([A-E])" + END + "(?=\\s*(?:$|[).,;:\\]\\-]|\\n|şıkkı|seçeneği))", "giu");
  const LETTER_NAMED = new RegExp("(?:^|[^\\p{L}\\p{N}])([A-E])\\)?\\s+(?:şıkkı|seçeneği)", "gu");
  const LETTER_ALONE = /^[(\[]?([A-E])(?:[)\].]+(?:\s|$)|$)/;
  const RESULT = /(?:^|[^\p{L}])(?:sonuç|sonucu|cevap|cevabı|CEVABI|yanıt|YANIT|değer|result|answer|value|ergebnis|antwort)(?:\s+(?:olarak|ise|şudur|is|ist))?\s*[:：=]\s*(.*)$/iu;
  const VERB = /(?:bulunur|buluruz|olur|eder|çıkar|elde edilir|elde ederiz|hesaplanır|['’ ]?(?:d[ıiuü]r|t[ıiuü]r))\s*[.!]?\s*$/iu;

  function letterIn(s) {
    const said = [...s.matchAll(LETTER_SAID)].pop();
    if (said) return said[1].toUpperCase();
    const named = [...new Set([...s.slice(-400).matchAll(LETTER_NAMED)].map((m) => m[1]))];
    if (named.length === 1) return named[0];
    const last = s.split(/\n+/).map((x) => x.trim()).filter(Boolean).pop() || "";
    return (LETTER_ALONE.exec(last) || [])[1] || "";
  }

  /** "36 km/sa = 10 m/s" → 10 m/s;  "x = 2 veya x = 3" → iki değer */
  function valuesIn(payload) {
    const out = [];
    const body = payload.replace(/^\s*[(\[]?[A-E][)\].]\s*/, "");
    const pair = /\([^()]*(?:,|;)[^()]*\)/.test(body);          // (3, 5): sıra önemlidir; (3,5) ondalık mı ikili mi belli değil
    for (const part of body.split(/\s+(?:ve|veya|ya da|and|or|und|oder)\s+|;|,\s+|,(?=\p{L})/iu)) {
      const sides = part.split(/[=≈→]/).map((x) => x.trim()).filter(Boolean);
      for (let i = sides.length - 1; i >= 0; i--) { const q = quantity(sides[i]); if (q) { if (pair) { q.ordered = true; if (/\(\s*[+-]?\d+,\d+\s*\)/.test(part)) q.unsure = true; } out.push(q); break; } }
    }
    return out.slice(0, 6);
  }

  function read(text) {
    const s = plain(text), letter = letterIn(s.replace(/§/g, ""));
    const lines = s.split("\n").map((x) => x.trim()).filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = RESULT.exec(lines[i].replace(/§/g, ""));
      if (!m) continue;
      const payload = (m[1].replace(/^[\s*]+$/, "") || lines[i + 1] || "").replace(/§/g, "");
      if (/^(?:yok|none|n\/a|keine?s?)[.\s]*$/i.test(payload)) return { letter, values: [] };
      const values = valuesIn(payload);
      if (values.length) return { letter, values };
    }
    const box = [...s.matchAll(/§([^§\n]+)§/g)].pop();
    if (box) { const values = valuesIn(box[1]); if (values.length) return { letter: letter || (LETTER_ALONE.exec(box[1].trim()) || [])[1] || "", values }; }
    const last = (lines.pop() || "").replace(/§/g, "");
    if (/[=≈]\s*[^=≈]*\d/.test(last) || (VERB.test(last) && /\d/.test(last))) return { letter, values: valuesIn(last.replace(/([^\d][.!?])\s+(?=\S)/g, "$1\n").split("\n").pop()) };
    return { letter, values: [] };
  }

  /** Sorudaki A-E seçenekleri (satır satır ya da yan yana) */
  function choicesOf(question) {
    const s = plain(question).replace(/§/g, ""), marks = [];
    for (const m of s.matchAll(/(^|[\s(])([A-E])\s*[).]\s*/g)) {
      const want = "ABCDE"[marks.length];
      if (m[2] === want) marks.push({ letter: want, start: m.index, from: m.index + m[0].length });
      else if (m[2] === "A") { marks.length = 0; marks.push({ letter: "A", start: m.index, from: m.index + m[0].length }); }
    }
    if (marks.length < 4) return [];
    return marks.map((x, i) => ({ letter: x.letter, text: s.slice(x.from, marks[i + 1] ? marks[i + 1].start : undefined).split("\n")[0].trim() }));
  }

  /* ---------------- Karşılaştırma ---------------- */
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b)) + 1e-12 * (a === 0 || b === 0 ? 1 : 0);
  const any = (a, b, test) => a.alts.some((x) => b.alts.some((y) => test(x, y)));

  /** true | false | null (birimleri karşılaştırılamıyor) */
  function sameQuantity(a, b) {
    if (a.unsure || b.unsure) return null;
    if (a.unit === b.unit || (a.dim === b.dim && a.factor === b.factor && !a.unit.includes("+") && !b.unit.includes("+") && a.kelvin === b.kelvin && !!a.unit === !!b.unit)) {
      if (a.unit.includes("+")) return any(a, b, (x, y) => near(x.si, y.si, .005));
      if (a.whole && b.whole) return any(a, b, (x, y) => near(x.raw, y.raw, 1e-9));
      const d = Math.min(a.decimals, b.decimals);
      return any(a, b, (x, y) => near(x.raw, y.raw, .01) || (d > 0 && Math.abs(x.raw - y.raw) <= .5 * 10 ** -d + 1e-9));
    }
    if (!a.unit || !b.unit) {
      // Modellerden biri birimi yazmamış: sayı aynıysa aynı; yalnız birim çevirisi kadar farklıysa karar verilmez
      const bare = a.unit ? b : a, full = a.unit ? a : b;
      if (any(bare, full, (x, y) => near(x.raw, y.raw, .01) || ((full.unit === "%" || full.dim === String(EXTRA.rad[1])) && near(x.raw, y.si, .01)))) return true;
      if (full.dim[0] === "?") return null;
      const factors = [...Object.keys(PREFIX), "min", "h"].map((k) => PREFIX[k] || EXTRA[k][0]).concat(3.6, 1000 / 60);
      return any(bare, full, (x, y) => factors.some((f) => near(x.raw, y.raw * f, .01) || near(x.raw, y.raw / f, .01))) ? null : false;
    }
    if (a.dim[0] === "?" || b.dim[0] === "?") return null;
    if (a.dim !== b.dim) return false;
    return any(a, b, (x, y) => near(x.si, y.si, a.kelvin !== b.kelvin ? .002 : .01));
  }

  function sameValues(a, b) {
    if (a.length === b.length && a.length > 1 && [...a, ...b].some((q) => q.ordered)) {
      const each = a.map((x, i) => sameQuantity(x, b[i]));
      return each.includes(false) ? false : each.includes(null) ? null : true;
    }
    const left = b.slice(); let unknown = false, hit = 0;
    for (const x of a) {
      const results = left.map((y) => sameQuantity(x, y)), i = results.indexOf(true);
      if (i >= 0) { left.splice(i, 1); hit++; } else if (results.includes(null)) unknown = true;
    }
    if (hit === a.length && hit === b.length) return true;
    return unknown || (hit && a.length !== b.length) ? null : false;
  }

  const show = (r) => {
    const value = r.values.map((q) => q.text.replace(/\^\(?([+-]?\d+)\)?/g, (m, n) => n.replace(/./g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c] || (c === "-" ? "⁻" : "")))
      .replace(/\(\(([^()]*)\)\/\(([^()]*)\)\)/g, "$1/$2").replace(/√\((\d+(?:[.,]\d+)?)\)/g, "√$1").replace(/(\d)\s*\*\s*(\d)/g, "$1 × $2").replace(/\*/g, "·").replace(/-/g, "−")).join("; ");
    return ((r.letter ? r.letter + (value ? ") " : "") : "") + value).slice(0, 80);
  };

  const usable = (r) => !!r.letter || (r.values.length > 0 && !r.values.some((q) => q.unsure));

  /** İki cevap metni → { state: "same" | "different" | "none", local, cloud, why } */
  function compare(localText, cloudText, question) {
    const a = read(localText), b = read(cloudText), options = choicesOf(question);
    [a, b].forEach((r) => { const c = r.letter && !r.values.length && options.find((o) => o.letter === r.letter); if (c) { r.values = valuesIn(c.text); } });
    const out = { local: show(a), cloud: show(b) };
    if (!usable(a)) return { state: "none", why: "local" };
    if (!out.cloud) return { state: "none", why: "cloud" };
    const same = a.letter && b.letter ? a.letter === b.letter : a.values.length && b.values.length ? sameValues(a.values, b.values) : null;
    return same === null ? { state: "none", why: "units", ...(b.values.some((q) => q.unsure) ? {} : out) } : { state: same ? "same" : "different", ...out };
  }
  const comparable = (text) => usable(read(text));

  /* ---------------- İzin ve kişisel bilgi ---------------- */
  const enabled = () => App.prefs.get(PREF, false) === true;
  const photos = () => enabled() && App.prefs.get(PREF_PHOTO, false) === true;
  function ready() {
    if (!enabled() || navigator.onLine === false) return null;
    const engine = App.engine.cloud();
    return engine && engine.kind === "cloud" && engine.configured() && engine.config().chatModel ? engine : null;
  }

  /** Kayıtlı adlar ve kodlar + eğitim katkılarındaki kimlik maskesi. null: gönderilemez */
  function scrub(text) {
    let s = App.trainingPrivacy.text(String(text || ""));
    if (s === null) return null;
    s = s.replace(/[0-9a-f]{32,}/gi, "*****").replace(/\b[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b/g, "*****");   // sınıf ve eşitleme kodları
    const known = Object.entries(App.prefs.all()).filter(([k, v]) => /(?:Name|Alias|Code)$/.test(k) && typeof v === "string").map(([, v]) => v.trim());
    const parts = new Set();
    known.filter((v) => v.length > 1).forEach((v) => { parts.add(v); v.split(/\s+/).filter((x) => x.length > 1).forEach((x) => parts.add(x)); });
    [...parts].sort((x, y) => y.length - x.length).forEach((v) => {
      const cap = v[0].toLocaleUpperCase("tr") + v.slice(1), forms = [v, cap, v.toLocaleUpperCase("tr")].map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      s = s.replace(new RegExp("(^|[^\\p{L}\\p{N}])(?:" + forms.join("|") + ")(?![\\p{L}\\p{N}])", "gu"), "$1*****");
    });
    return s;
  }

  const SYSTEM = "You solve one high-school exam question on your own. Work carefully but keep the working short. " +
    "Finish with exactly these two lines:\nŞIK: <the letter A-E of the correct option, or YOK if the question has no options>\n" +
    "SONUÇ: <only the final numerical result with its unit, or YOK if there is none; separate several values with ;>\n" +
    "If the question is incomplete, depends on an earlier conversation, or is not a question with one definite result, write YOK on both lines. ***** marks removed personal details.";

  /**
   * Soruyu internet modeline sorar ve karşılaştırır.
   * o: { question, image (data URL), answer, hidden }  →  kayıt ya da null (gösterilecek bir şey yok)
   */
  async function run(o) {
    if (!ready()) return null;
    if (o.hidden) return { state: "none", why: "hidden" };
    if (!comparable(o.answer)) return { state: "none", why: "local" };
    if (o.image && !photos()) return { state: "none", why: "photo" };
    const text = scrub(o.question);
    if (text === null || (!text && !o.image)) return null;
    try {
      let image;
      if (o.image) {
        const guard = App.aiRequest.scope(null, { connectMs: PHOTO_MS, totalMs: PHOTO_MS });
        try { image = await guard.wait(App.trainingPrivacy.photo(o.image)); } finally { guard.close(); }
        if (!image) return { state: "none", why: "unsafe" };
      }
      const engine = ready();                               // fotoğraf hazırlanırken ayar ya da bağlantı değişmiş olabilir
      if (!engine || (image && !photos())) return null;
      const cfg = engine.config();
      const message = { role: "user", content: text || "Fotoğraftaki soruyu çöz." };
      if (image) message.images = [image.split(",")[1]];
      const limit = App.aiRequest.scope(null, { connectMs: LIMIT_MS, totalMs: LIMIT_MS });
      let reply;
      try {
        reply = await limit.wait(engine.chat({
          model: image ? cfg.visionModel || cfg.chatModel : cfg.chatModel, sessionModel: true,
          messages: [{ role: "system", content: SYSTEM }, message],
          profile: App.aiSmart ? App.aiSmart.classify(text) : "default",
          options: { temperature: .1 }, signal: limit.signal, onDelta: () => {}
        }));
      } finally { limit.close(); }
      return enabled() ? compare(o.answer, reply.text, o.question) : null;
    } catch (e) {
      return null;                                          // süre doldu, kota bitti, bağlantı koptu: sessizce vazgeç
    }
  }

  /* ---------------- Görünüm ---------------- */
  const WHY = {
    local: () => P("Bu cevapta karşılaştırılacak sayısal sonuç ya da şık yok; soru gönderilmedi.", "This answer has no numerical result or option to compare; the question was not sent.", "Diese Antwort enthält kein Zahlenergebnis und keine Option zum Vergleichen; die Frage wurde nicht gesendet."),
    hidden: () => P("Cevap gizlendiği için soru gönderilmedi.", "The answer was withheld, so the question was not sent.", "Die Antwort wurde zurückgehalten, daher wurde die Frage nicht gesendet."),
    photo: () => P("Soru fotoğrafını göndermeye izin vermedin; hiçbir şey gönderilmedi.", "You have not allowed sending question photos; nothing was sent.", "Du hast das Senden von Fragefotos nicht erlaubt; es wurde nichts gesendet."),
    unsafe: () => P("Fotoğraftaki yazılar kişisel bilgi için denetlenemedi; fotoğraf gönderilmedi.", "The text in the photo could not be checked for personal details; the photo was not sent.", "Der Text im Foto konnte nicht auf persönliche Angaben geprüft werden; das Foto wurde nicht gesendet."),
    cloud: () => P("İnternet modeli sayısal bir sonuç ya da şık vermedi.", "The online model gave no numerical result or option.", "Das Online-Modell lieferte kein Zahlenergebnis und keine Option."),
    units: () => P("İki sonucun türü ya da birimi farklı yazılmış.", "The two results are written in different forms or units.", "Die beiden Ergebnisse sind in unterschiedlicher Form oder Einheit angegeben.")
  };
  const LOOK = {
    same: { icon: "checkCircle", name: () => P("İki model aynı sonucu buldu", "Both models found the same result", "Beide Modelle fanden dasselbe Ergebnis"),
      note: () => P("Bu, cevabın doğru olduğunu kanıtlamaz.", "This does not prove the answer is correct.", "Das beweist nicht, dass die Antwort richtig ist.") },
    different: { icon: "flag", name: () => P("Modeller farklı sonuç buldu: dikkatli ol", "The models found different results: be careful", "Die Modelle fanden unterschiedliche Ergebnisse: Vorsicht"),
      note: () => P("Hangisinin doğru olduğu bilinmiyor. Çözümü adım adım kontrol et.", "It is not known which one is correct. Check the solution step by step.", "Es ist nicht bekannt, welches stimmt. Prüfe die Lösung Schritt für Schritt.") },
    none: { icon: "info", name: () => P("Karşılaştırılamadı", "Could not be compared", "Nicht vergleichbar") }
  };

  function html(record, busy) {
    const { esc } = App.utils;
    if (busy) return '<div class="cross-check cross-check--busy" data-cross="busy" role="status">' + App.icon("refresh") + "<p>" +
      esc(P("Çapraz kontrol: soru internet modeline soruluyor…", "Cross-check: asking the online model…", "Gegenprüfung: Das Online-Modell wird gefragt…")) + "</p></div>";
    const look = record && Object.prototype.hasOwnProperty.call(LOOK, record.state) ? LOOK[record.state] : null;
    if (!look) return "";
    const cell = (name, value) => "<div><dt>" + esc(name) + "</dt><dd>" + esc(value) + "</dd></div>";
    return '<div class="cross-check cross-check--' + record.state + '" data-cross="' + record.state + '" role="status">' + App.icon(look.icon) + "<div><b>" + esc(look.name()) + "</b>" +
      (record.local && record.cloud ? "<dl>" + cell(P("Yerel model", "Local model", "Lokales Modell"), record.local) + cell(P("İnternet modeli", "Online model", "Online-Modell"), record.cloud) + "</dl>" : "") +
      "<p>" + esc(look.note ? look.note() : (WHY[record.why] || WHY.units)()) + "</p></div></div>";
  }

  function settingsHtml() {
    const { esc } = App.utils;
    return '<fieldset class="cross-setting"><legend class="ais-h">' + esc(P("Çapraz kontrol", "Cross-check", "Gegenprüfung")) + "</legend>" +
      '<label class="check-row"><input type="checkbox" id="aisCross" aria-describedby="aisCrossHint"' + (enabled() ? " checked" : "") + "> <span>" + esc(P("Çapraz kontrol (internet gerekir)", "Cross-check (needs internet)", "Gegenprüfung (Internet erforderlich)")) + "</span></label>" +
      '<p class="hint" id="aisCrossHint">' + esc(P("Açarsan yerel modelin cevapladığı sorunun yalnız metni seçili internet modeline de gönderilir; soru fotoğrafı ancak aşağıda ayrıca izin verirsen gider.",
        "If enabled, only the text of a question answered by the local model is also sent to your selected online model; the question photo is sent only if you allow it separately below.",
        "Wenn aktiviert, wird nur der Text einer vom lokalen Modell beantworteten Frage auch an das gewählte Online-Modell gesendet; das Fragefoto nur, wenn du es unten gesondert erlaubst.")) + "</p>" +
      '<label class="check-row"><input type="checkbox" id="aisCrossPhoto"' + (photos() ? " checked" : "") + (enabled() ? "" : " disabled") + "> <span>" + esc(P("Soru fotoğrafını da gönder", "Also send the question photo", "Auch das Fragefoto senden")) + "</span></label>" +
      '<p class="hint">' + esc(P("Her kontrol günlük internet sorusu hakkından düşebilir.", "Each check may count towards your daily online questions.", "Jede Prüfung kann auf deine täglichen Online-Fragen angerechnet werden.")) + "</p></fieldset>";
  }
  function bindSettings(root) {
    const main = root.querySelector("#aisCross"), photo = root.querySelector("#aisCrossPhoto");
    main.addEventListener("change", () => { photo.disabled = !main.checked; if (!main.checked) photo.checked = false; });
  }
  function applySettings(root) {
    const main = root.querySelector("#aisCross");
    App.prefs.set(PREF, main.checked ? true : null);
    App.prefs.set(PREF_PHOTO, main.checked && root.querySelector("#aisCrossPhoto").checked ? true : null);
  }

  App.crossCheck = { run, compare, read, scrub, enabled, ready, html, settingsHtml, bindSettings, applySettings, KEYS: [PREF, PREF_PHOTO], LIMIT_MS };
})();
