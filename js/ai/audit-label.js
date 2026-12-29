/* =========================================================
   audit-label.js — yapay zekâ cevabının altındaki denetim etiketi

   Karar vermez: scientific-audit.js sonucunu (App.ai.run → result.audit)
   dört durumdan birine çevirir ve gösterir.
     checked  Hesap denetlendi  açık sayısal ifadelerin hepsi geçti
     fixed    Düzeltildi        çelişki bulundu, tek düzeltmeden sonra kalmadı
     outside  Denetim dışı      denetlenebilir sayısal ifade yok
     hidden   Gizlendi          çelişki sürdü, taslak gösterilmedi
   compact() sohbetle birlikte saklanır; metin dilden bağımsız tutulur ve her
   çizimde seçili dile göre yazılır.
   Test: tools/audit-label-check.mjs, tools/audit-label-ui-check.mjs
   ========================================================= */
(function () {
  const P = (tr, en, de) => App.i18n.pick(tr, en, de);
  const MAX_ROWS = 20;
  const STATES = {
    checked: { icon: "checkCircle", name: () => P("Hesap denetlendi", "Calculation checked", "Rechnung geprüft") },
    fixed: { icon: "edit", name: () => P("Düzeltildi", "Corrected", "Korrigiert") },
    outside: { icon: "info", name: () => P("Denetim dışı", "Not checked", "Nicht geprüft") },
    hidden: { icon: "eyeOff", name: () => P("Gizlendi", "Withheld", "Zurückgehalten") }
  };
  const CHOICE_RULES = ["answer-choice", "logic-counterexample"];

  function rowsOf(report) {
    const rows = report.checks.map((c) => ({ rule: c.rule, ok: c.ok !== false, text: c.text, expected: c.expected, given: c.given, unit: c.unit }));
    // Tek bir ifadeye bağlı olmayan çelişkiler (ör. iki farklı şık) kendi satırını alır.
    report.issues.forEach((issue) => {
      if (["answer-choice", "size"].includes(issue.rule) && !rows.some((r) => !r.ok && r.rule === issue.rule)) rows.push({ rule: issue.rule, ok: false });
    });
    return rows;
  }
  const keep = (rows) => rows.filter((r, i) => !r.ok || i < MAX_ROWS).slice(0, MAX_ROWS * 2);

  /** Motorun sonucu → sohbetle saklanan küçük kayıt */
  function compact(audit) {
    if (!audit || !audit.before || !audit.after) return null;
    const first = rowsOf(audit.before), last = rowsOf(audit.after);
    const state = audit.blocked ? "hidden"
      : audit.repaired || (audit.resolvedBy && audit.before.issues.length) ? "fixed"
      : last.length ? "checked" : "outside";
    const two = state === "fixed" || (state === "hidden" && audit.repaired);
    return { state, repaired: !!audit.repaired, count: last.length, first: two ? keep(first) : [], last: keep(last) };
  }

  /* ---------------- Yazım ---------------- */
  const known = (v) => typeof v === "number" && Number.isFinite(v);
  function fmt(v) {
    const abs = Math.abs(v), tiny = v !== 0 && (abs < 1e-4 || abs >= 1e12);
    return new Intl.NumberFormat(App.i18n.locale || "tr-TR", { maximumSignificantDigits: 6, useGrouping: false, notation: tiny ? "scientific" : "standard" })
      .format(v).replace(/-/g, "−");
  }
  // Motorun sadeleştirdiği yazımı okunur hâle getirir: 3*10^8 → 3 × 10⁸
  function pretty(text) {
    const sup = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
    return String(text || "").replace(/\s+/g, " ").trim()
      .replace(/\^(?:\((-?\d{1,4})\)|(-?\d{1,4}))(?![\d.,])/g, (m, a, b) => (a || b).replace(/./g, (c) => sup[c]))
      .replace(/\((\d+(?:[.,]\d+)?)\)/g, "$1")
      .replace(/\s*\*\s*/g, " × ").replace(/-/g, "−");
  }

  /** Çelişkili satırın tek cümlelik nedeni */
  function why(row, socratic) {
    const text = pretty(row.text);
    switch (row.rule) {
      case "arithmetic":
        return known(row.expected)
          ? P(text + " ifadesinde sol taraf " + fmt(row.expected) + " bulundu", "In " + text + " the left side is " + fmt(row.expected), "In " + text + " ergibt die linke Seite " + fmt(row.expected))
          : P(text + " eşitliği sağlanmıyor", text + " does not hold", text + " stimmt nicht");
      case "unit-conversion": {
        const value = known(row.expected) ? fmt(row.expected) + " " + pretty(row.unit) : "";
        return value
          ? P(text + " ifadesinde sol taraf " + value + " bulundu", "In " + text + " the left side is " + value, "In " + text + " ergibt die linke Seite " + value)
          : P(text + " ifadesindeki birimler farklı büyüklükleri ölçüyor", "The units in " + text + " measure different quantities", "Die Einheiten in " + text + " messen verschiedene Größen");
      }
      case "physical-bound":
        return P(text + " yazılmış; bu büyüklük negatif olamaz", text + " is stated, but this quantity cannot be negative", text + " ist angegeben, aber diese Größe kann nicht negativ sein");
      case "mole-ratio":
        return known(row.expected) && row.expected > 0
          ? P("n = m/M bağıntısı " + fmt(row.expected) + " mol veriyor, cevapta " + fmt(row.given) + " mol yazıyor", "n = m/M gives " + fmt(row.expected) + " mol, the answer states " + fmt(row.given) + " mol", "n = m/M ergibt " + fmt(row.expected) + " mol, in der Antwort stehen " + fmt(row.given) + " mol")
          : P("Verilen değerler n = m/M bağıntısına uymuyor", "The stated values do not fit n = m/M", "Die Werte passen nicht zu n = m/M");
      case "speed-of-light":
        return P(text + " yazılmış; ışık hızı 299792458 m/s olmalı", text + " is stated; the speed of light is 299792458 m/s", text + " ist angegeben; die Lichtgeschwindigkeit beträgt 299792458 m/s");
      case "avogadro":
        return P(text + " yazılmış; Avogadro sabiti 6,022 × 10²³ mol⁻¹ olmalı", text + " is stated; the Avogadro constant is 6.022 × 10²³ mol⁻¹", text + " ist angegeben; die Avogadro-Konstante beträgt 6,022 × 10²³ mol⁻¹");
      case "size":
        return P("Cevap denetlenemeyecek kadar uzun", "The answer is too long to check", "Die Antwort ist zu lang für die Prüfung");
      default:
        // İpucu modunda doğru şık söylenmez.
        return !socratic && row.expected && row.given
          ? P("Çözüm " + row.expected + " şıkkına uyuyor, cevapta " + row.given + " seçilmiş", "The solution fits option " + row.expected + ", but the answer chose " + row.given, "Die Lösung passt zu Option " + row.expected + ", gewählt wurde " + row.given)
          : P("Seçilen şık çözümle uyuşmuyor", "The chosen option does not fit the solution", "Die gewählte Option passt nicht zur Lösung");
    }
  }
  const rowText = (row) => row.text ? pretty(row.text) : P("Seçilen şık", "Chosen option", "Gewählte Option");

  /** Etiketin yanındaki tek satır */
  function reason(tag, socratic) {
    const bad = (rows) => rows.find((r) => !r.ok);
    if (tag.state === "outside") return P("Bu cevabın sayısal kısmı denetlenemedi", "The numeric part of this answer could not be checked", "Der Zahlenteil dieser Antwort konnte nicht geprüft werden");
    if (tag.state === "checked") return P("Denetlenen " + tag.count + " ifadede çelişki bulunmadı", "No contradiction in " + tag.count + " checked statement(s)", "Kein Widerspruch in " + tag.count + " geprüften Aussage(n)");
    const row = tag.state === "fixed" ? bad(tag.first) : bad(tag.last) || bad(tag.first);
    const text = row ? why(row, socratic) : P("Cevaptaki çelişki giderilemedi", "A contradiction in the answer was not resolved", "Ein Widerspruch in der Antwort blieb bestehen");
    return tag.state === "fixed" && !tag.count ? text + P("; yeni cevapta denetlenecek ifade yok", "; the new answer has nothing to check", "; die neue Antwort enthält nichts Prüfbares") : text;
  }

  function explain(tag) {
    if (tag.state === "outside") return P("Bu etiket cevabın doğru ya da yanlış olduğunu göstermez. Kural motorunun okuyabileceği açık bir sayısal eşitlik ya da birim dönüşümü bulunamadı. Cevabı ders notunla ya da öğretmeninle karşılaştır.", "This label does not say whether the answer is right or wrong. The rule engine found no explicit numeric equality or unit conversion it can read. Compare the answer with your notes or teacher.", "Dieser Vermerk sagt nicht, ob die Antwort richtig oder falsch ist. Die Regelprüfung fand keine lesbare Gleichung oder Einheitenumrechnung. Vergleiche die Antwort mit deinen Notizen oder deiner Lehrkraft.");
    if (tag.state === "hidden") return tag.repaired
      ? P("Çelişki bir düzeltmeden sonra da sürdüğü için taslak gösterilmedi.", "The contradiction remained after one correction, so the draft was not shown.", "Der Widerspruch blieb nach einer Korrektur bestehen, daher wurde der Entwurf nicht gezeigt.")
      : P("Düzeltilmiş bir cevap alınamadığı için taslak gösterilmedi.", "No corrected answer was received, so the draft was not shown.", "Es kam keine korrigierte Antwort, daher wurde der Entwurf nicht gezeigt.");
    return P("Yalnız bu ifadeler denetlendi. Formül seçimi, yorum ve cevabın geri kalanı denetlenmez.", "Only these statements were checked. The choice of formula, reasoning and the rest of the answer are not.", "Nur diese Aussagen wurden geprüft. Formelwahl, Begründung und der Rest der Antwort nicht.");
  }

  function listHtml(title, rows, socratic, empty) {
    const { esc } = App.utils;
    const items = rows.map((r) => '<li class="' + (r.ok ? "is-ok" : "is-bad") + '">' + App.icon(r.ok ? "check" : "close") +
      "<span>" + (r.ok ? "<b>" + esc(rowText(r)) + "</b> <small>" + esc(P("geçti", "passed", "bestanden")) + "</small>"
        : "<small>" + esc(P("çelişki: ", "contradiction: ", "Widerspruch: ")) + "</small><b>" + esc(why(r, socratic)) + "</b>") + "</span></li>").join("");
    return (title ? "<h4>" + esc(title) + "</h4>" : "") + (items ? "<ul>" + items + "</ul>" : empty ? "<p>" + esc(empty) + "</p>" : "");
  }

  // Sohbetler yedekten ve eşitlemeden de gelebilir: tanınmayan kayıt çizilmez.
  function clean(tag) {
    if (!tag || !Object.prototype.hasOwnProperty.call(STATES, tag.state)) return null;
    const rows = (list) => (Array.isArray(list) ? list : []).filter((r) => r && typeof r === "object").slice(0, MAX_ROWS * 2);
    return { state: tag.state, repaired: !!tag.repaired, count: Math.max(0, Math.floor(Number(tag.count)) || 0), first: rows(tag.first), last: rows(tag.last) };
  }

  /** Kayıt → etiket; kayıt yoksa (eski sohbetler) boş metin */
  function html(saved, opts) {
    const tag = clean(saved);
    if (!tag) return "";
    const { esc } = App.utils, socratic = !!(opts && opts.socratic), state = STATES[tag.state];
    const two = tag.first.length > 0;
    const more = tag.count - tag.last.length;
    return '<details class="audit-tag audit-tag--' + tag.state + '" data-audit="' + tag.state + '"><summary>' +
      '<span class="audit-tag__name">' + App.icon(state.icon) + '<span class="sr-only">' + esc(P("Denetim etiketi:", "Check label:", "Prüfvermerk:")) + " </span><b>" + esc(state.name()) + "</b></span>" +
      '<span class="audit-tag__why">' + esc(reason(tag, socratic)) + "</span>" + App.icon("chevronD") + "</summary>" +
      '<div class="audit-tag__body">' +
        (two ? listHtml(P("İlk taslak (gösterilmedi)", "First draft (not shown)", "Erster Entwurf (nicht gezeigt)"), tag.first, socratic) : "") +
        listHtml(two ? (tag.state === "hidden" ? P("Düzeltme denemesi (gösterilmedi)", "Correction attempt (not shown)", "Korrekturversuch (nicht gezeigt)") : P("Gösterilen cevap", "Answer shown", "Gezeigte Antwort"))
          : tag.last.length ? P("Denetlenen ifadeler", "Checked statements", "Geprüfte Aussagen") : "", tag.last, socratic,
          two ? P("Denetlenebilir açık sayısal ifade yok.", "No explicit numeric statement to check.", "Keine prüfbare Zahlenaussage.") : "") +
        (more > 0 ? "<p>" + esc(P("ve " + more + " ifade daha", "and " + more + " more", "und " + more + " weitere")) + "</p>" : "") +
        "<p>" + esc(explain(tag)) + "</p></div></details>";
  }

  /** Etiketle aynı bilgiyi veren kapanış satırını yalnız ekranda kaldırır (kayıtlı metin değişmez) */
  const withoutNote = (text) => String(text || "").replace(/\n\n\*(?:Denetim|Audit): \d+ [^*\n]*\*(?=\n|$)/, "\n");

  App.auditLabel = { compact, html, reason, withoutNote };
})();
