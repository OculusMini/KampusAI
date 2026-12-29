(function (root) {
  const text = (tr, en, de) => [tr, en, de];
  const q = (prompt, options, answer) => ({ prompt, options, answer });
  const number = (prompt, values, answer) => q(prompt, values.map(x => text(x, x, x)), answer);
  const skills = {
    graph: { name: text("Grafik eksenlerini okuma", "Reading graph axes", "Diagrammachsen lesen"), terms: /grafi[kg].{0,55}(eksen|olcek|yatay|dikey|dusey)|eksen.{0,35}(grafi[kg]|oku)|\b(x|y) eksen/,
      items: [
        number(text("Konum-zaman grafiğinde yatay eksen zamanı gösteriyor. (3, 12) noktasında 3 hangi değerdir?", "Time is on the horizontal axis of a position–time graph. What is the time at (3, 12)?", "Auf der waagerechten Achse steht die Zeit. Wie groß ist sie am Punkt (3, 12)?"), ["3", "12", "15"], 0),
        number(text("İklim grafiğinde yatay eksende ay, dikey eksende yağış (mm) var. (7, 20) noktası kaç mm yağış gösterir?", "The horizontal axis is month and the vertical axis is rainfall (mm). What rainfall does (7, 20) show?", "Die waagerechte Achse zeigt den Monat, die senkrechte den Niederschlag (mm). Wie viel zeigt (7, 20)?"), ["7 mm", "20 mm", "27 mm"], 1)
      ] },
    units: { name: text("Birim ve ölçek dönüşümü", "Converting units and scales", "Einheiten und Maßstäbe umrechnen"), terms: /birim.{0,30}(cevir|donus)|\b(km|cm|mm|kg|mmol|ml).{0,20}(kac|cinsinden)|olcek.{0,20}(mesafe|uzaklik)/,
      items: [
        number(text("250 m kaç kilometredir?", "How many kilometres are 250 m?", "Wie viele Kilometer sind 250 m?"), ["2,5 km", "0,025 km", "0,25 km"], 2),
        number(text("0,4 L çözelti kaç mililitredir?", "How many millilitres are 0.4 L of solution?", "Wie viele Milliliter sind 0,4 L Lösung?"), ["40 mL", "400 mL", "4 mL"], 1)
      ] },
    ratio: { name: text("Oran ve yüzdeyi yorumlama", "Interpreting ratios and percentages", "Verhältnisse und Prozente deuten"), terms: /yuzde.{0,35}(azal|art|verim|oran)|oranti|orani.{0,25}(kac|hesap)|yuzde verim/,
      items: [
        number(text("80 kişilik bir grubun %25’i kaç kişidir?", "What is 25% of a group of 80?", "Wie viele Personen sind 25 % von 80?"), ["15", "20", "25"], 1),
        number(text("Kuramsal ürün 50 g ve elde edilen ürün 40 g. Yüzde verim kaçtır?", "Expected product is 50 g and actual product is 40 g. What is the percentage yield?", "Erwartet sind 50 g, erhalten wurden 40 g. Wie hoch ist die prozentuale Ausbeute?"), ["80%", "125%", "10%"], 0)
      ] },
    signs: { name: text("İşaret ve yön kullanımı", "Using signs and directions", "Vorzeichen und Richtungen anwenden"), terms: /negatif.{0,30}yon|pozitif.{0,30}yon|zit yon|isaret.{0,20}(hata|degis)/,
      items: [
        number(text("Sağ pozitifken sağa 9 N ve sola 12 N etki ederse net kuvvet nedir?", "Right is positive. What is the net force of 9 N right and 12 N left?", "Rechts ist positiv. Wie groß ist die Nettokraft bei 9 N rechts und 12 N links?"), ["−3 N", "+3 N", "+21 N"], 0),
        number(text("Sayı doğrusunda −2’den sola 4 birim gidersen nereye ulaşırsın?", "Where are you after moving four units left from −2?", "Wo landest du, wenn du von −2 vier Einheiten nach links gehst?"), ["+2", "−2", "−6"], 2)
      ] }
  };

  const pairs = {
    powers: { lesson: "9/matematik/t1/k1", review: text("Aynı tabanlı kuvvetler çarpılırken üsler toplanır. Negatif üs, pozitif kuvvetin tersini ifade eder.", "When multiplying powers with the same base, add the exponents. A negative exponent gives the reciprocal.", "Bei gleicher Basis werden beim Multiplizieren die Exponenten addiert. Ein negativer Exponent bezeichnet den Kehrwert."), items: [
      number(text("2³ × 2² işleminin sonucu hangisidir?", "What is 2³ × 2²?", "Was ergibt 2³ × 2²?"), ["2⁶", "2⁵", "4⁵"], 1),
      number(text("3⁻² kaçtır?", "What is 3⁻²?", "Was ergibt 3⁻²?"), ["1/9", "−9", "1/6"], 0)
    ] },
    quadratic: { lesson: "10/matematik/t4/k3", review: text("Bir çarpım sıfırsa çarpanlardan en az biri sıfırdır. Fonksiyonun kökleri, grafiğin yatay ekseni kestiği noktalardaki x değerleridir.", "A product is zero when at least one factor is zero. Roots are the x-values where the graph meets the horizontal axis.", "Ein Produkt ist null, wenn mindestens ein Faktor null ist. Nullstellen sind die x-Werte der Schnittpunkte mit der waagerechten Achse."), items: [
      number(text("(x−2)(x+3)=0 denkleminin kökleri hangileridir?", "What are the roots of (x−2)(x+3)=0?", "Was sind die Nullstellen von (x−2)(x+3)=0?"), ["−2, 3", "2, 3", "2, −3"], 2),
      number(text("x²−9=0 denkleminin kaç gerçek kökü vardır?", "How many real roots does x²−9=0 have?", "Wie viele reelle Lösungen hat x²−9=0?"), ["1", "2", "0"], 1)
    ] },
    derivatives: { lesson: "12/matematik/u5/k2", review: text("xⁿ ifadesinin türevi nxⁿ⁻¹ olur. Bir noktadaki türev, o noktadaki teğetin eğimidir.", "The derivative of xⁿ is nxⁿ⁻¹. The derivative at a point is the slope of its tangent.", "Die Ableitung von xⁿ lautet nxⁿ⁻¹. Die Ableitung an einem Punkt ist die Tangentensteigung."), items: [
      number(text("f(x)=x³ için f′(x) nedir?", "For f(x)=x³, what is f′(x)?", "Was ist f′(x) für f(x)=x³?"), ["x²", "3x²", "3x"], 1),
      number(text("f(x)=x² grafiğinin x=2’deki teğet eğimi kaçtır?", "What is the slope of the tangent to f(x)=x² at x=2?", "Wie groß ist die Steigung der Tangente an f(x)=x² bei x=2?"), ["2", "8", "4"], 2)
    ] },
    mole: { lesson: "10/kimya/u1/k3", review: text("Madde miktarını bulmak için kütleyi molar kütleye böl. Kütle gram ve molar kütle g/mol ise sonuç mol çıkar.", "Divide mass by molar mass. Grams divided by g/mol gives moles.", "Teile die Masse durch die molare Masse. Gramm geteilt durch g/mol ergibt Mol."), items: [
      number(text("Molar kütlesi 18 g/mol olan maddeden 36 g kaç moldür?", "How many moles are 36 g of a substance with molar mass 18 g/mol?", "Wie viele Mol sind 36 g bei 18 g/mol?"), ["2 mol", "0,5 mol", "18 mol"], 0),
      number(text("Molar kütlesi 20 g/mol olan 0,5 mol madde kaç gramdır?", "What is the mass of 0.5 mol at 20 g/mol?", "Welche Masse haben 0,5 mol bei 20 g/mol?"), ["40 g", "1 g", "10 g"], 2)
    ] },
    force: { lesson: "11/fizik/u1/k3", review: text("Aynı doğrultudaki kuvvetleri işaretleriyle topla. Kütle sabitken net kuvvet kütle ile ivmenin çarpımıdır.", "Add collinear forces with their signs. With constant mass, net force equals mass times acceleration.", "Addiere Kräfte entlang einer Achse mit ihren Vorzeichen. Bei konstanter Masse gilt Nettokraft gleich Masse mal Beschleunigung."), items: [
      number(text("Sağ pozitifken sağa 11 N ve sola 7 N etki ederse net kuvvet nedir?", "Right is positive. What is the net force of 11 N right and 7 N left?", "Rechts ist positiv. Wie groß ist die Nettokraft bei 11 N rechts und 7 N links?"), ["−4 N", "+4 N", "+18 N"], 1),
      number(text("2 kg cisim üzerindeki net kuvvet 6 N ise ivme kaçtır?", "What is the acceleration of a 2 kg object under a net force of 6 N?", "Wie groß ist die Beschleunigung von 2 kg bei 6 N Nettokraft?"), ["3 m/s²", "12 m/s²", "8 m/s²"], 0)
    ] }
  };
  const targets = {
    "11/fizik/u2/k1": "force",
    "12/matematik/u5/k3": "derivatives", "12/matematik/u5/k4": "derivatives", "12/matematik/u5/ek164-016": "derivatives",
    "12/matematik/u6/k1": "derivatives",
    "10/matematik/t3/k3": "powers", "11/matematik/meb-ustel-log/k2": "powers",
    "12/matematik/u1/k2": "powers", "12/matematik/u1/k3": "powers", "12/matematik/u1/ek164-013": "powers",
    "11/matematik/u5/k1": "quadratic", "11/matematik/u5/k4": "quadratic",
    "10/kimya/u1/k5": "mole", "10/kimya/u3/k5": "mole", "12/kimya/u1/ek164-027": "mole"
  };
  const normalize = value => String(value || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  function assess(items, answers) {
    return items.map((item, index) => item.answer === answers[index]);
  }
  function subjectOf(row) {
    return String(row.key || "").match(/^\d+\/([a-z0-9-]+)\//)?.[1] || "";
  }
  function observations(rows, overrides = {}) {
    return rows.flatMap(row => {
      if (row.demo || !row.id || !subjectOf(row) || row.sourceRefOnly || !normalize(row.q) ||
        (Number.isInteger(row.chosen) && (row.chosen < 0 || row.chosen === row.answer))) return [];
      const manual = overrides[row.id];
      if (manual === "none") return [];
      if (Object.hasOwn(skills, manual)) return [{ row, subject: subjectOf(row), skill: manual, manual: true }];
      const fingerprint = normalize(row.errReason + " " + row.q);
      return Object.entries(skills).filter(([, spec]) => spec.terms.test(fingerprint)).map(([skill]) => ({ row, subject: subjectOf(row), skill, manual: false }));
    });
  }
  function crossSubject(rows, overrides) {
    const seen = new Set();
    const bySkill = new Map();
    for (const item of observations(rows, overrides)) {
      const identity = [item.skill, item.subject, normalize(item.row.q)].join("\n");
      if (seen.has(identity)) continue;
      seen.add(identity);
      if (!bySkill.has(item.skill)) bySkill.set(item.skill, []);
      bySkill.get(item.skill).push(item);
    }
    return [...bySkill].map(([skill, evidence]) => ({ skill, evidence, subjects: [...new Set(evidence.map(x => x.subject))] }))
      .filter(group => group.subjects.length >= 2 && new Set(group.evidence.map(x => normalize(x.row.q))).size >= 2)
      .sort((a, b) => b.subjects.length - a.subjects.length || b.evidence.length - a.evidence.length);
  }

  const api = { skills, pairs, targets, assess, subjectOf, observations, crossSubject };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.App.learningDiagnostics = api;
})(typeof window === "object" ? window : globalThis);
