/* =========================================================
   demo.js — Örnek öğrenci verisiyle demo modu

   Sunumda / jüri karşısında uygulamanın boş görünmemesi için tek tuşla
   kurgusal bir öğrencinin ~10 haftalık verisini yükler:
     • 6 TYT + 4 AYT (SAY) denemesi (netler giderek artar)
     • ~70 kazanımda konu sonu testi (güçlü / orta / zayıf karışık) → Öğrenme haritası dolu
     • yanlış defteri (gerçek kazanımlara bağlı özgün sorular; bir kısmının tekrar zamanı gelmiş, bir kısmı öğrenilmiş)
     • 10 günlük odak oturumu (örnek çalışma serisi), "Bana Öğret" anlatımları, "çalıştım" işaretleri
     • hedef bölüm, ders neti hedefleri ve hedef yol haritası
     • iki örnek sohbet: kaynak gösterilmiş cevap; denetim etiketi ve çapraz kontrol taşıyan çözüm
     • Turlama Koçu kaydı (6. TYT denemesiyle aynı sonuç), okul programı ve derse hazırlık tekrarı
     • yazılı sınav puanı, arkadaş düellosu, ilgi envanteri
     • hap kartı tekrarları, çözüm kontrolü geçmişi, cevap geri bildirimleri, bir "Videodan Çalış" kaydı, konu notları
   Öğrenme kanıtları, üstbiliş karnesi, hata haritası ve Çalışma yöntemim ölçüm sayfalarıdır: örnek kayıt saymaz.
   Bütün kayıtlar demo: true taşır; "Demo verisini sil"
   yalnızca demo: true işaretli kayıtları siler; kişisel kayıtlara dokunmaz.
   Kısayol: #/demo adresi veriyi yükleyip Bugün ekranını açar (QR ile jüriye gösterim).
   ========================================================= */
(function () {
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  const P = "demo_";
  const STORES = ["schedules", "exams", "quizzes", "mistakes", "sessions", "explains", "progress", "chats", "meta", "cards", "checks", "notes", "research"];
  const DAY = 86400000;

  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const iso = (daysAgo, hour) => { const d = new Date(Date.now() - daysAgo * DAY); d.setHours(hour == null ? 18 : hour, Math.floor(rnd() * 50), 0, 0); return d.toISOString(); };
  const dayStr = (daysAgo) => App.learnmap.dayKey(new Date(Date.now() - daysAgo * DAY));

  /* ---------- Denemeler ---------- */
  function exams() {
    const out = [];
    const topics = (rows) => rows.map(([subject, tr, en, wrong, blank]) => ({
      subject, topic: T(tr, en), wrong, blank
    }));
    const tyt = [ // [türkçe d,y] [sosyal] [matematik] [fen]
      [[26, 8], [11, 5], [17, 9], [7, 6]], [[28, 7], [12, 4], [19, 8], [8, 5]], [[29, 6], [12, 5], [21, 7], [9, 5]],
      [[31, 5], [13, 4], [23, 7], [10, 4]], [[32, 5], [14, 3], [25, 6], [11, 4]], [[33, 4], [14, 3], [27, 5], [12, 3]]
    ];
    tyt.forEach((r, i) => {
      const d = iso(70 - i * 13, 14);
      out.push({ id: P + "tyt" + i, type: "TYT", name: T("Örnek TYT Denemesi ", "Sample TYT ") + (i + 1), date: d.slice(0, 10),
        results: { turkce: { d: r[0][0], y: r[0][1] }, sosyal: { d: r[1][0], y: r[1][1] }, matematik: { d: r[2][0], y: r[2][1] }, fen: { d: r[3][0], y: r[3][1] } },
        topics: topics([["turkce", "Paragrafta ana düşünce", "Main idea", 2, 1],
          ["matematik", "Oran ve orantı", "Ratio and proportion", i < 3 ? 3 : 2, 1],
          ["fen", "Isı ve sıcaklık", "Heat and temperature", 1, 1]]),
        createdAt: d, updatedAt: d, demo: true });
    });
    const ayt = [ // matematik, fizik, kimya, biyoloji
      [[16, 9], [4, 4], [6, 3], [7, 3]], [[19, 8], [5, 4], [7, 3], [8, 2]], [[22, 7], [6, 3], [8, 2], [9, 2]], [[25, 6], [7, 3], [9, 2], [10, 1]]
    ];
    ayt.forEach((r, i) => {
      const d = iso(60 - i * 18, 15);
      out.push({ id: P + "ayt" + i, type: "AYT", name: T("Örnek AYT Denemesi ", "Sample AYT ") + (i + 1), date: d.slice(0, 10),
        results: { matematik: { d: r[0][0], y: r[0][1] }, fizik: { d: r[1][0], y: r[1][1] }, kimya: { d: r[2][0], y: r[2][1] }, biyoloji: { d: r[3][0], y: r[3][1] } },
        topics: topics([["matematik", "Türev", "Derivatives", 2, 2],
          ["fizik", "Elektrik alan", "Electric field", 2, 1],
          ["kimya", "Kimyasal denge", "Chemical equilibrium", 1, 1]]),
        createdAt: d, updatedAt: d, demo: true });
    });
    return out;
  }

  /* ---------- Konu testleri, yanlışlar, işaretler ---------- */
  // Derse göre başarı eğilimi: öğrencinin "hikâyesi" (fizik zayıf, biyoloji güçlü …)
  const LEVEL = { matematik: 0.72, fizik: 0.42, kimya: 0.58, biyoloji: 0.84, edebiyat: 0.62, tarih: 0.5, cografya: 0.66, ingilizce: 0.78, felsefe: 0.6 };

  function studyData() {
    const all = App.learnmap.allOutcomes().filter((it) => LEVEL[it.subject.id] != null && it.outcome.content);
    const bySubj = {};
    all.forEach((it) => (bySubj[it.subject.id] = bySubj[it.subject.id] || []).push(it));
    const quizzes = [], progress = [];
    let qi = 0;
    Object.entries(bySubj).forEach(([sid, list]) => {
      // Sample within each grade so a long 9th grade syllabus cannot hide later grades.
      const selected = App.data.curriculum.grades.flatMap(grade => {
        const rows = list.filter(item => item.grade.id === grade.id);
        const size = Math.min(5, rows.length);
        return Array.from({length: size}, (_, i) => rows[Math.floor(i * rows.length / size)]);
      });
      selected.forEach((it, j) => {
        const label = App.data.curriculum.gradeName(it.grade) + " · " + App.L(it.subject.name) + " · " + App.L(it.outcome.title);
        if (j % 5 === 4) { progress.push({ id: it.key, done: true, at: iso(3 + j), demo: true }); return; }
        const p = Math.max(0.15, Math.min(0.98, LEVEL[sid] + (rnd() - 0.5) * 0.45));
        const correct = Math.max(1, Math.min(10, Math.round(p * 10)));
        const wrong = Math.min(10 - correct, Math.round((10 - correct) * 0.7));
        const date = iso(2 + Math.floor(rnd() * 40));
        quizzes.push({ id: P + "quiz" + (qi++), key: it.key, label, date, total: 10, correct, wrong, empty: 10 - correct - wrong, model: "demo", questions: [], demo: true });
      });
    });
    return { quizzes, progress };
  }

  /* ---------- Yanlış defteri: gerçek kazanımlara bağlı, özgün örnek sorular ---------- */
  // [kazanım, [soru TR, EN, DE], seçenekler (ya da [TR, EN, DE] seçenek listesi), doğru, işaretlenen, [açıklama TR, EN, DE], hata türü]
  const MISTAKES = [
    ["12/matematik/u5/k2", ["f(x) = x³ − 3x olduğuna göre f′(2) kaçtır?", "If f(x) = x³ − 3x, what is f′(2)?", "Wie groß ist f′(2) für f(x) = x³ − 3x?"], ["2", "6", "9", "12", "15"], 2, 3,
      ["f′(x) = 3x² − 3 olduğundan f′(2) = 12 − 3 = 9.", "f′(x) = 3x² − 3, so f′(2) = 12 − 3 = 9.", "f′(x) = 3x² − 3, also f′(2) = 12 − 3 = 9."], "islem"],
    ["12/matematik/u1/k2", ["log₂ 8 + log₂ 4 işleminin sonucu kaçtır?", "What is log₂ 8 + log₂ 4?", "Wie groß ist log₂ 8 + log₂ 4?"], ["3", "5", "6", "12", "32"], 1, 2,
      ["log₂ 8 = 3 ve log₂ 4 = 2; toplam 5.", "log₂ 8 = 3 and log₂ 4 = 2; the sum is 5.", "log₂ 8 = 3 und log₂ 4 = 2; die Summe ist 5."], "dikkat"],
    ["10/matematik/t4/k3", ["x² − 7x + 10 = 0 denkleminin kökler toplamı kaçtır?", "What is the sum of the roots of x² − 7x + 10 = 0?", "Wie groß ist die Summe der Lösungen von x² − 7x + 10 = 0?"], ["−7", "3", "5", "7", "10"], 3, 0,
      ["Kökler toplamı −b/a = 7 olur (kökler 2 ve 5).", "The sum of the roots is −b/a = 7 (roots 2 and 5).", "Die Summe ist −b/a = 7 (Lösungen 2 und 5)."], "kavram"],
    ["11/fizik/u1/k3", ["2 kg kütleli cisme aynı doğrultuda zıt yönlü 14 N ve 4 N'luk iki kuvvet etki ediyor. İvme kaç m/s²'dir?", "Two opposite forces of 14 N and 4 N act on a 2 kg body. What is its acceleration in m/s²?", "Auf einen Körper von 2 kg wirken entgegengesetzt 14 N und 4 N. Wie groß ist die Beschleunigung in m/s²?"], ["2", "5", "7", "9", "10"], 1, 3,
      ["Net kuvvet 14 − 4 = 10 N; a = 10 / 2 = 5 m/s².", "Net force is 14 − 4 = 10 N; a = 10 / 2 = 5 m/s².", "Die resultierende Kraft ist 14 − 4 = 10 N; a = 10 / 2 = 5 m/s²."], "kavram"],
    ["11/fizik/u2/k2", ["3 kg kütleli cismin hızı 4 m/s'den 6 m/s'ye çıkıyor. Cisme uygulanan itme kaç N·s'dir?", "The speed of a 3 kg body rises from 4 m/s to 6 m/s. What impulse acts on it in N·s?", "Ein Körper von 3 kg wird von 4 m/s auf 6 m/s beschleunigt. Wie groß ist der Kraftstoß in N·s?"], ["2", "6", "12", "18", "30"], 1, 3,
      ["İtme momentum değişimine eşittir: 3 × (6 − 4) = 6 N·s.", "Impulse equals the change in momentum: 3 × (6 − 4) = 6 N·s.", "Der Kraftstoß ist die Impulsänderung: 3 × (6 − 4) = 6 N·s."], "bilgi"],
    ["12/fizik/u2/k1", ["Basit sarkacın ipi 4 katına çıkarılırsa periyodu nasıl değişir?", "How does a simple pendulum's period change if its length becomes 4 times larger?", "Wie ändert sich die Periode eines Fadenpendels bei vierfacher Länge?"],
      [["Değişmez", "2 katına çıkar", "4 katına çıkar", "Yarıya iner", "16 katına çıkar"], ["Stays the same", "Doubles", "Becomes 4 times larger", "Halves", "Becomes 16 times larger"], ["Bleibt gleich", "Verdoppelt sich", "Vervierfacht sich", "Halbiert sich", "Wird 16-mal so groß"]], 1, 2,
      ["T = 2π√(L/g) olduğundan periyot √4 = 2 katına çıkar.", "T = 2π√(L/g), so the period grows by √4 = 2.", "T = 2π√(L/g), also wächst die Periode um √4 = 2."], "bilgi"],
    ["10/fizik/u3/k1", ["6 Ω ve 3 Ω'luk iki direnç paralel bağlanıyor. Eşdeğer direnç kaç Ω'dur?", "Resistors of 6 Ω and 3 Ω are connected in parallel. What is the equivalent resistance in Ω?", "Zwei Widerstände mit 6 Ω und 3 Ω sind parallel geschaltet. Wie groß ist der Ersatzwiderstand in Ω?"], ["1", "2", "3", "4,5", "9"], 1, 4,
      ["Paralel bağlamada R = (6 × 3) / (6 + 3) = 2 Ω. Toplamak seri bağlama içindir.", "In parallel R = (6 × 3) / (6 + 3) = 2 Ω. Adding is for series circuits.", "Parallel gilt R = (6 × 3) / (6 + 3) = 2 Ω. Addiert wird bei Reihenschaltung."], "kavram"],
    ["10/kimya/u1/k3", ["36 g su kaç moldür? (H₂O = 18 g/mol)", "How many moles are 36 g of water? (H₂O = 18 g/mol)", "Wie viel Mol sind 36 g Wasser? (H₂O = 18 g/mol)"], ["0,5", "1", "2", "18", "36"], 2, 0,
      ["n = m / M = 36 / 18 = 2 mol.", "n = m / M = 36 / 18 = 2 mol.", "n = m / M = 36 / 18 = 2 mol."], "islem"],
    ["11/kimya/u2/k2", ["N₂ + 3H₂ ⇌ 2NH₃ (ısı veren) tepkimesinde sıcaklık artırılırsa ne olur?", "What happens if the temperature is raised in N₂ + 3H₂ ⇌ 2NH₃ (exothermic)?", "Was geschieht bei höherer Temperatur in N₂ + 3H₂ ⇌ 2NH₃ (exotherm)?"],
      [["Denge ürünlere kayar", "Denge girenlere kayar", "Denge değişmez", "Tepkime durur", "NH₃ miktarı iki katına çıkar"], ["It shifts to the products", "It shifts to the reactants", "It does not change", "The reaction stops", "The amount of NH₃ doubles"], ["Verschiebung zu den Produkten", "Verschiebung zu den Edukten", "Keine Änderung", "Die Reaktion stoppt", "Die Menge NH₃ verdoppelt sich"]], 1, 0,
      ["Isı veren tepkimede ısı ürün gibidir; sıcaklık artınca denge girenler yönüne kayar.", "Heat acts as a product in an exothermic reaction, so warming shifts it to the reactants.", "Bei exothermen Reaktionen wirkt Wärme wie ein Produkt; Erwärmen verschiebt zu den Edukten."], "kavram"],
    ["10/biyoloji/u3/k2", ["2n = 46 kromozomlu bir hücre mayoz geçirirse oluşan hücrelerde kaç kromozom bulunur?", "A cell with 2n = 46 undergoes meiosis. How many chromosomes do the new cells have?", "Eine Zelle mit 2n = 46 durchläuft die Meiose. Wie viele Chromosomen haben die neuen Zellen?"], ["12", "23", "44", "46", "92"], 1, 3,
      ["Mayozda kromozom sayısı yarıya iner: n = 23.", "Meiosis halves the chromosome number: n = 23.", "Die Meiose halbiert die Chromosomenzahl: n = 23."], "dikkat"],
    ["11/tarih/u2/k3", ["Tanzimat Fermanı hangi yıl ilan edilmiştir?", "In which year was the Tanzimat Edict proclaimed?", "In welchem Jahr wurde das Tanzimat-Edikt verkündet?"], ["1808", "1839", "1856", "1876", "1908"], 1, 2,
      ["Tanzimat Fermanı 1839'da, Islahat Fermanı 1856'da ilan edildi.", "The Tanzimat Edict dates from 1839, the Reform Edict from 1856.", "Das Tanzimat-Edikt stammt von 1839, das Reformedikt von 1856."], "bilgi"],
    ["9/matematik/t8/k3", ["400 TL'lik ürüne önce %10 zam, sonra %10 indirim yapılıyor. Son fiyat kaç TL'dir?", "A 400 TL item rises by 10% and is then reduced by 10%. What is the final price in TL?", "Ein Artikel für 400 TL wird um 10 % teurer und dann um 10 % reduziert. Wie hoch ist der Endpreis in TL?"], ["360", "396", "400", "404", "440"], 1, 2,
      ["400 × 1,1 = 440; 440 × 0,9 = 396 TL.", "400 × 1.1 = 440; 440 × 0.9 = 396 TL.", "400 × 1,1 = 440; 440 × 0,9 = 396 TL."], "sure"]
  ];
  const label = (key) => { const f = App.lessons.find(key); return f ? App.data.curriculum.gradeName(f.grade) + " · " + App.L(f.subject.name) + " · " + App.L(f.outcome.title) : ""; };
  function mistakes() {
    return MISTAKES.filter((m) => App.lessons.find(m[0])).map(([key, q, options, answer, chosen, explain, errType], i) => {
      const due = i % 3 === 0, mastered = i % 5 === 4, at = iso(4 + i * 3);
      return { id: P + "mis" + i, createdAt: at, source: "quiz", key, label: label(key), q: T(...q), options: Array.isArray(options[0]) ? T(...options) : options, answer, chosen, explain: T(...explain),
        reviews: mastered ? 4 : 1, nextAt: due ? iso(1) : new Date(Date.now() + 3 * DAY).toISOString(), mastered, lastReviewAt: iso(1 + (i % 4)), errType, errBy: "user", demo: true };
    });
  }

  /* ---------- Odak, Feynman, günlük görev, hedef ---------- */
  function sessions() {
    const out = [];
    for (let d = 0; d < 10; d++) {
      const n = d === 0 ? 1 : 2 + (d % 2);
      for (let k = 0; k < n; k++) {
        const end = iso(d, 16 + k * 2);
        out.push({ id: P + "ses" + d + "_" + k, start: new Date(Date.parse(end) - 25 * 60000).toISOString(), end, minutes: 25,
          subject: ["matematik", "fizik", "biyoloji", "kimya"][(d + k) % 4], demo: true });
      }
    }
    // Uzun soluklu: toplamı 10 saati geçsin (Odak rozeti)
    for (let d = 12; d < 56; d += 3) {
      const end = iso(d, 16);
      out.push({ id: P + "ses_old" + d, start: new Date(Date.parse(end) - 50 * 60000).toISOString(), end,
        minutes: 50, subject: ["matematik", "fizik", "edebiyat"][d % 9 / 3], demo: true });
    }
    return out;
  }

  function explains() {
    const pick = (key, score, ago) => {
      const f = App.lessons.find(key);
      if (!f) return null;
      return { id: P + "fey_" + key.replace(/\//g, "_"), key, label: App.data.curriculum.gradeName(f.grade) + " · " + App.L(f.subject.name) + " · " + App.L(f.outcome.title),
        date: iso(ago), text: T("Demo anlatımı.", "Demo explanation."), score, model: "demo",
        summary: T("Demo kaydı: ana fikirler doğru, birkaç kavram eksik.", "Demo record."), demo: true };
    };
    return [pick("12/biyoloji/u2/k1", 86, 4), pick("9/fizik/u1/k1", 58, 9)].filter(Boolean);
  }

  function metas() {
    const out = [];
    [2, 3, 5, 6, 8, 9].forEach((d) => out.push({ id: "daily:" + dayStr(d), date: dayStr(d), topics: [], marked: [], completed: true, demo: true }));
    return out;
  }

  /* ---------- Haftalık program ---------- */
  function schedule() {
    const B = [];
    const add = (day, start, end, kind, tr, en) => B.push({ id: P + "blk" + B.length, day, start, end, kind, subject: { tr, en }, note: "" });
    const plan = [["Matematik", "Math", "Fizik", "Physics"], ["Kimya", "Chemistry", "Matematik", "Math"], ["Biyoloji", "Biology", "Fizik", "Physics"],
      ["Matematik", "Math", "Edebiyat", "Literature"], ["Fizik", "Physics", "Kimya", "Chemistry"]];
    plan.forEach((p, d) => {
      add(d, "17:30", "18:20", "ders", p[0], p[1]);
      add(d, "18:30", "19:20", "soru", p[2] + " soru çözümü", p[3] + " practice");
      add(d, "19:20", "19:40", "mola", "Mola", "Break");
      add(d, "19:40", "20:20", "tekrar", "Yanlış defteri tekrarı", "Mistake review");
    });
    add(5, "10:00", "12:45", "deneme", "TYT denemesi", "TYT practice exam");
    add(5, "14:00", "15:00", "tekrar", "Deneme analizi", "Exam review");
    add(6, "10:00", "13:00", "deneme", "AYT denemesi", "AYT practice exam");
    return { id: "user", blocks: B, updatedAt: new Date().toISOString(), demo: true };
  }

  /* ---------- Kaynak gösterilmiş örnek sohbet ---------- */
  function sampleChat() {
    const keys = ["12/biyoloji/u2/k1", "12/biyoloji/u2/k4"];
    const hits = keys.map((k) => {
      const f = App.lessons.find(k);
      if (!f || !f.outcome.content) return null;
      return { label: App.data.curriculum.gradeName(f.grade) + " · " + App.L(f.subject.name) + " · " + App.L(f.outcome.title),
        link: "#/konular/" + k, kind: "lesson", text: f.outcome.content.anlatim || "" };
    }).filter(Boolean);
    if (!hits.length) return null;
    const answer = T(
      "Fotosentezde açığa çıkan oksijenin kaynağı **sudur**, karbondioksit değildir [K1].\n\n" +
      "1. Işığa bağımlı tepkimeler kloroplastın **tilakoit zarında** gerçekleşir; burada **suyun fotolizi** olur ve O₂ açığa çıkar [K1].\n" +
      "2. Suyun fotolizinden gelen elektronlar FS II'ye, hidrojenler NADP⁺'ye aktarılır [K2].\n" +
      "3. Karbondioksit ise stromadaki Calvin döngüsünde tutulur ve glikozun yapısına katılır [K1].\n\n" +
      "Bu, izotop deneyleriyle gösterilmiştir: işaretli oksijen içeren su verildiğinde açığa çıkan O₂ de işaretli çıkar.",
      "The oxygen released in photosynthesis comes from **water**, not carbon dioxide [R1].");
    const sources = { hits: hits.map((h, i) => ({ label: h.label, link: h.link, kind: h.kind, score: [0.86, 0.71][i] || 0.6, snippet: App.cite ? App.cite.snippet(h.text) : "" })), overview: true, method: "demo" };
    if (App.cite) sources.check = App.cite.analyze(answer, hits);
    const at = iso(1, 20);
    return { id: P + "chat1", title: T("Fotosentezde oksijen nereden gelir?", "Where does oxygen in photosynthesis come from?"), createdAt: at, updatedAt: at, demo: true,
      messages: [
        { id: P + "m1", role: "user", text: T("Fotosentezde açığa çıkan oksijen nereden gelir?", "Where does the oxygen in photosynthesis come from?"), at },
        { id: P + "m2", role: "assistant", text: answer, at, sources, models: [{ role: "memory", model: "demo" }, { role: "answer", model: "demo" }], engine: "demo" }
      ] };
  }

  /* ---------- 1.34: hap kartları, çözüm kontrolü, geri bildirim, video ---------- */
  /** Testi çözülmüş birkaç kazanımın kartları: bir kısmı öğrenilmiş, bir kısmı bugün tekrar zamanı gelmiş */
  function cardRows(quizzes) {
    if (!App.cards || !App.cards.buildFor) return [];
    const out = [];
    quizzes.slice(0, 8).forEach((q, i) => {
      App.cards.buildFor(q.key).slice(0, 5).forEach((c, j) => {
        const learned = (i + j) % 3 !== 0, reps = learned ? 3 + ((i + j) % 3) : 1;
        out.push({ id: c.id, key: q.key, h: c.h, box: learned ? 3 + (j % 2) : 1, reps, lapses: learned ? 0 : 1,
          due: learned ? new Date(Date.now() + (2 + j) * DAY).toISOString() : iso(0, 7), last: iso(1 + (j % 4)), lastOk: learned,
          firstAt: iso(12 + i), added: iso(14 + i), demo: true });
      });
    });
    return out;
  }

  /** Elle yazılmış çözüm görüntüsü (SVG): fotoğraf yerine geçer */
  const solutionImg = (lines) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="' + (60 + lines.length * 46) + '"><rect width="100%" height="100%" fill="#fbfaf4"/>' +
    lines.map((l, i) => '<line x1="20" x2="540" y1="' + (58 + i * 46) + '" y2="' + (58 + i * 46) + '" stroke="#c9d6ea"/>' +
      '<text x="30" y="' + (50 + i * 46) + '" font-family="Segoe Print, Comic Sans MS, cursive" font-size="24" fill="' + (l.bad ? "#b3261e" : "#1b2a55") + '">' +
      l.t.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</text>").join("") + "</svg>");

  function checks() {
    const lbl = (k) => { const f = App.lessons.find(k); return f ? App.data.curriculum.gradeName(f.grade) + " · " + App.L(f.subject.name) + " · " + App.L(f.outcome.title) : ""; };
    return [
      { id: P + "chk1", date: iso(2, 21), key: "11/fizik/u1/k1", label: lbl("11/fizik/u1/k1"), model: "demo", verdict: "wrong", qImage: null, given: "",
        qText: T("40 m yükseklikten serbest bırakılan cisim yere kaç saniyede düşer? (g = 10 m/s²)", "How long does an object dropped from 40 m take to fall? (g = 10 m/s²)"),
        image: solutionImg([{ t: "h = ½ g t²" }, { t: "40 = ½ · 10 · t²" }, { t: "40 = 10 t²   →  t² = 4", bad: true }, { t: "t = 2 s" }]),
        result: { readable: true, firstWrong: 3, finalOk: false, errType: "islem", errWhy: T("½ · 10 = 5 olmalıydı; 10 ile çarpılmış.", "½ · 10 should be 5."),
          hint: T("Sabitleri sadeleştirirken ½ çarpanını unutma.", "Don't drop the ½ factor."), fix: T("40 = 5 t² → t² = 8 → t = 2√2 ≈ 2,83 s", "40 = 5t² → t = 2√2 s"),
          answer: "t = 2√2 ≈ 2,83 s", question: "", steps: [
            { text: "h = ½ g t²", status: "ok", note: "" }, { text: "40 = ½ · 10 · t²", status: "ok", note: "" },
            { text: "40 = 10 t² → t² = 4", status: "wrong", note: "½ · 10 = 5" }, { text: "t = 2 s", status: "ok", note: T("önceki hatadan geliyor", "follows the earlier slip") }] }, demo: true },
      { id: P + "chk2", date: iso(5, 20), key: "10/matematik/t4/k3", label: lbl("10/matematik/t4/k3"), model: "demo", verdict: "correct", qImage: null, given: "",
        qText: T("x² − 5x + 6 = 0 denkleminin köklerini bulunuz.", "Solve x² − 5x + 6 = 0."),
        image: solutionImg([{ t: "x² − 5x + 6 = 0" }, { t: "(x − 2)(x − 3) = 0" }, { t: "x = 2  veya  x = 3" }]),
        result: { readable: true, firstWrong: null, finalOk: true, errType: null, errWhy: "", hint: "", fix: "", answer: "x = 2, x = 3", question: "", steps: [
          { text: "x² − 5x + 6 = 0", status: "ok", note: "" }, { text: "(x − 2)(x − 3) = 0", status: "ok", note: T("çarpanlara ayırma doğru", "correct factoring") },
          { text: "x = 2 veya x = 3", status: "ok", note: "" }] }, demo: true }
    ];
  }

  function feedbacks(chat) {
    const at = (d) => iso(d, 21);
    const out = [];
    if (chat) out.push({ id: "ai-fb:chat:" + chat.id + ":" + P + "m2", ref: "chat:" + chat.id + ":" + P + "m2", kind: "ai-fb", source: "chat", rating: "up", at: at(1), app: App.version || "",
      q: chat.messages[0].text, a: chat.messages[1].text.slice(0, 600), model: "demo", demo: true });
    out.push({ id: "ai-fb:quiz:" + P + "q1", ref: "quiz:" + P + "q1", kind: "ai-fb", source: "quiz", rating: "wrong", at: at(6), app: App.version || "", key: "11/fizik/u2/k1",
      label: T("11. Sınıf · Fizik · İş, enerji, güç ve enerjinin korunumu", "Grade 11 · Physics · Work, energy, power"), model: "demo", reason: "cevap",
      q: T("Sürtünmesiz eğik düzlemden kayan cismin mekanik enerjisi için hangisi doğrudur?", "Which is true for the mechanical energy of a block sliding down a frictionless incline?"),
      options: [T("Artar", "Increases"), T("Azalır", "Decreases"), T("Korunur", "Is conserved"), T("Önce artar sonra azalır", "Rises then falls")], answer: 1, chosen: 2,
      fix: T("Doğru cevap C: sürtünme yoksa mekanik enerji korunur.", "Correct answer is C: energy is conserved without friction."), demo: true });
    out.push({ id: "ai-fb:chat:" + P + "old", ref: "chat:" + P + "old", kind: "ai-fb", source: "chat", rating: "down", at: at(9), app: App.version || "", reason: "bilgi",
      q: T("Osmanlı'da ilk matbaayı kim kurdu?", "Who set up the first Ottoman printing press?"), a: T("İlk matbaa 1727'de Mimar Sinan tarafından kuruldu.", "Mimar Sinan in 1727."),
      fix: T("İbrahim Müteferrika ve Said Mehmed Efendi, 1727.", "İbrahim Müteferrika and Said Mehmed Efendi, 1727."), model: "demo", demo: true });
    return out;
  }

  function video() {
    const at = iso(3, 19);
    return { id: "video:" + P + "newton", kind: "video", vid: null, source: "text", model: "demo", createdAt: at, best: null, demo: true,
      title: T("Newton'un hareket yasaları — ders notu", "Newton's laws of motion — lesson notes"), subject: "fizik",
      summary: [T("Eylemsizlik: net kuvvet sıfırsa cisim hareket durumunu korur.", "Inertia: zero net force keeps the state of motion."),
        T("Temel yasa: F_net = m · a; ivme net kuvvetle aynı yönlüdür.", "Fundamental law: F_net = m · a."),
        T("Etki–tepki: kuvvetler eşit büyüklükte, zıt yönlü ve farklı cisimlere etki eder.", "Action–reaction forces are equal, opposite and act on different bodies."),
        T("Ağırlık G = m · g; kütle değişmez, ağırlık bulunulan yere göre değişir.", "Weight G = m · g; mass does not change, weight does."),
        T("Sürtünme kuvveti harekete zıt yönlüdür; f = k · N.", "Friction opposes motion; f = μN.")],
      chapters: [], topics: [{ name: T("Newton'ın hareket yasaları", "Newton's laws of motion"), key: "11/fizik/u1/k3" }],
      cards: [{ q: T("Eylemsizlik nedir?", "What is inertia?"), a: T("Cismin hareket durumunu koruma eğilimi.", "An object's tendency to keep its state of motion.") },
        { q: "F = m · a", a: T("Net kuvvet = kütle × ivme", "Net force = mass × acceleration") },
        { q: T("Etki–tepki kuvvetleri birbirini neden dengelemez?", "Why don't action–reaction forces cancel?"), a: T("Farklı cisimlere etki ederler.", "They act on different bodies.") }],
      quiz: [{ q: T("2 kg'lık cisme 10 N net kuvvet etki ediyor. İvme kaç m/s²'dir?", "A 10 N net force acts on 2 kg. What is the acceleration in m/s²?"), o: ["2", "5", "10", "20"], a: 1, why: "a = F/m = 10/2 = 5 m/s²" },
        { q: T("Duran otobüs aniden kalkınca yolcular geriye doğru savrulur. Bu hangi yasayla açıklanır?", "Passengers lurch back when a bus starts. Which law explains it?"),
          o: [T("Eylemsizlik", "Inertia"), T("Temel yasa", "Fundamental law"), T("Etki–tepki", "Action–reaction"), T("Kütle çekimi", "Gravitation")], a: 0, why: T("Yolcular durgun kalma eğilimindedir.", "Passengers tend to stay at rest.") }] };
  }

  /* Current demo fixtures: never call AI or request device permissions. */
  function currentData(sd) {
    const date=iso(1,19), f=App.learnmap.allOutcomes().find(x=>x.subject.id==='matematik');
    const key=f ? f.key : sd.quizzes[0]?.key;
    const specifications=[
      ['2x + 3 = 11 denkleminde x kaçtır?','What is x in 2x + 3 = 11?',['4','5','6','8'],'2x = 8, x = 4.'],
      ['80 sayısının %25’i kaçtır?','What is 25% of 80?',['20','25','40','60'],'80 × 0,25 = 20.'],
      ['3/4 + 1/4 kaçtır?','What is 3/4 + 1/4?',['1','1/2','3/8','2'],'3/4 + 1/4 = 4/4 = 1.'],
      ['Kenarları 3 cm ve 4 cm olan dikdörtgenin alanı?','Area of a 3 cm by 4 cm rectangle?',['12 cm²','7 cm²','14 cm²','24 cm²'],'A = 3 × 4 = 12 cm².']
    ];
    const chosen=[0,1,0,1], confidence=[100,100,25,25];
    const questions=specifications.map((x,i)=>({q:T(x[0],x[1]),options:x[2],answer:0,explain:x[3],difficulty:2,
      reasonOptions:[x[3],T('İşlem kuralını değiştirmek yeterlidir.','Changing the operation rule is sufficient.')],reasonAnswer:0,chosen:chosen[i],
      observation:{confidence:confidence[i],reasonChoice:chosen[i],reasonText:'',hintLevel:i===2?1:0,hintEvents:i===2?[{level:1,atMs:1200}]:[],beforeHint:i===2?{confidence:25,reasonChoice:0,reasonText:''}:null,elapsedMs:20000+i*5000}}));
    const quiz={id:P+'metacognition',key,label:T('Örnek gerekçe ve eminlik çalışması','Sample reasoning and confidence practice'),date,total:4,correct:2,wrong:2,empty:0,model:'demo',questions,demo:true};
    if(App.metacognition)quiz.metacognition=App.metacognition.summarize(questions,chosen,questions.map(q=>q.observation));
    if(App.adaptive)quiz.adaptive=App.adaptive.result(questions,chosen,2,questions.map(q=>q.observation));
    return {quiz,notes:lessonNotes(date),meta:[
      {id:P+'manifest',schema:6,app:App.version,createdAt:date,demo:true,fictional:true}
    ]};
  }

  /* ---------- 1.98–1.99: turlama koçu, derse hazırlık, hedefler, yazılı, düello, ilgi envanteri ---------- */
  /** 6. TYT denemesinin turlama kaydı: doğru ve yanlış sayıları deneme sonucuyla aynıdır */
  function coach(exam) {
    const S = App.data.exams.types.TYT.subjects, target = { turkce: 60, sosyal: 45, matematik: 90, fen: 75 }, L5 = ["A", "B", "C", "D", "E"];
    const q = {}, keys = {}; let total = 0;
    S.forEach((s) => {
      const { d, y } = exam.results[s.id], n = s.questions, kinds = [];
      for (let i = 0; i < n; i++) kinds.push(i < d ? "d" : i < d + y ? "y" : "b");
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
      const key = kinds.map(() => L5[Math.floor(rnd() * 5)]); let traps = s.id === "matematik" || s.id === "fen" ? 2 : 1, skips = 2;
      q[s.id] = kinds.map((k, i) => {
        const trap = k !== "d" && traps > 0; if (trap) traps--;
        const skip = k === "d" && i > 4 && skips > 0; if (skip) skips--;
        const t = Math.round(target[s.id] * (trap ? 2.7 + rnd() * 0.4 : k === "b" ? 0.4 : 0.6 + rnd() * 0.4)); total += t;
        return { t, a: k === "d" ? key[i] : k === "y" ? L5[(L5.indexOf(key[i]) + 1 + Math.floor(rnd() * 4)) % 5] : null, visits: skip ? 2 : 1, firstSkip: skip };
      });
      keys[s.id] = key.join("");
    });
    const start = Date.parse(exam.createdAt), id = P + "coach", last = S[S.length - 1];
    return { id: "coach:s:" + id, kind: "coach", demo: true, session: { id, v: 1, type: "TYT", subjects: S.map((s) => s.id), q, name: exam.name, date: exam.date, startedAt: exam.createdAt,
      durationSec: 165 * 60, elapsed: Math.min(total, 165 * 60), cur: { sid: last.id, i: last.questions - 1 }, finishedAt: new Date(start + total * 1000).toISOString(), keys, counts: {}, examId: exam.id } };
  }

  /** Okul ders programı (12. sınıf) ve bugün tekrara düşen işlenmiş konu */
  const school = () => ({ id: "school", grade: "12", days: [["matematik", "matematik", "fizik", "edebiyat"], ["kimya", "kimya", "biyoloji", "matematik"], ["fizik", "fizik", "edebiyat", "inkilap"],
    ["matematik", "biyoloji", "biyoloji", "kimya"], ["edebiyat", "fizik", "matematik", "ingilizce"], [], []],
    at: { matematik: "u5/k2", fizik: "u2/k1", kimya: "u2/k1", biyoloji: "u2/k1", edebiyat: "u2/k1" }, prepared: {}, covered: {}, updatedAt: new Date().toISOString(), demo: true });
  const classReview = () => ["12/matematik/u1/k2", "12/fizik/u1/k1"].filter((k) => App.lessons.find(k))
    .map((key, i) => ({ id: "prep:rev:" + key, kind: "class-review", key, box: 0, due: iso(i, 7), done: false, at: iso(1 + i, 17), first: iso(1 + i, 17), demo: true }));

  const TARGETS = { TYT: { turkce: 35, sosyal: 15, matematik: 32, fen: 14 }, AYT: { matematik: 32, fizik: 10, kimya: 10, biyoloji: 11 } };
  const goals = () => ({ id: "goals", examDate: App.yearInfo.current().yks.date, estimated: !App.yearInfo.current().yks.official, auto: true, demo: true,
    targets: { TYT: { total: null, per: TARGETS.TYT }, AYT: { total: null, per: TARGETS.AYT } } });
  const roadmap = () => ({ id: "target-roadmap:v1", university: T("Örnek Üniversite", "Sample University", "Beispiel-Universität"), program: T("Bilgisayar Mühendisliği", "Computer Engineering", "Informatik"), track: "SAY", demo: true,
    targets: Object.fromEntries(Object.entries(TARGETS).flatMap(([type, per]) => Object.entries(per).map(([id, net]) => [type + ":" + id, net]))) });
  const written = () => { const scores = { 0: 14, 1: 12, 2: 10, 3: 14, 4: 9, 5: 12, 6: 7 }, score = Object.values(scores).reduce((a, b) => a + b, 0);
    return { id: "yazili-res:12/matematik/d1", kind: "yazili-res", ref: "12/matematik/d1", score, max: 100, pct: score, scores, at: iso(8, 17), demo: true }; };

  function duel() {
    const key = "10/matematik/t4/k3", sec = 30;
    const q = [["x² − 9 = 0", ["±3", "±9", "3", "0"]], ["x² − 5x + 6 = 0", ["2 ; 3", "−2 ; −3", "1 ; 6", "−1 ; 6"]], ["x² + 2x − 8 = 0", ["2 ; −4", "−2 ; 4", "2 ; 4", "1 ; −8"]],
      ["x² − 4x + 4 = 0", ["2", "−2", "±2", "4"]], ["2x² − 8 = 0", ["±2", "±4", "2", "4"]]].map(([eq, o]) => ({ k: 0, q: eq + T(" denkleminin gerçek kökleri hangisidir?", " — which are the real roots?", " – welche reellen Lösungen gibt es?"), o, a: 0, d: 2 }));
    const at = iso(5, 20), mine = { r: [0, 0, 0, 0, 2], ms: [6200, 9100, 14800, 8000, 21000] }, rival = { r: [0, 0, 1, 0, 2], ms: [7900, 8400, 19000, 12500, 17000] };
    // duello.js ile aynı puan: doğru 100 + hız payı (en çok 50)
    const points = (p) => q.reduce((sum, x, i) => sum + (p.r[i] === x.a ? 100 + Math.round(50 * Math.max(0, 1 - p.ms[i] / (sec * 1000))) : 0), 0);
    return { id: "duel:" + P + "duel", kind: "duel", role: "host", at, name: T("Örnek öğrenci", "Sample student", "Beispielschüler"), done: true, won: true, mine, demo: true,
      duel: { v: 1, t: "d", id: P + "duel", ti: App.L(App.lessons.find(key).outcome.title).slice(0, 100), ks: [key], q, sec, hn: T("Örnek öğrenci", "Sample student", "Beispielschüler"), st: Date.parse(at) },
      final: { me: points(mine), op: points(rival), opName: T("Örnek arkadaş", "Sample friend", "Beispielfreund"), winner: "me", bothMissed: [4] } };
  }

  /** Denetim etiketi ve çapraz kontrolü gösteren sohbet. İkisi de uygulamanın kendi hesap ve karşılaştırma kurallarıyla üretilir; model çağrılmaz. */
  function checkedChat() {
    const question = T("45 m yükseklikten serbest bırakılan taş kaç saniyede yere düşer? (g = 10 m/s²)", "How many seconds does a stone dropped from 45 m take to reach the ground? (g = 10 m/s²)", "Wie viele Sekunden fällt ein Stein aus 45 m Höhe bis zum Boden? (g = 10 m/s²)");
    const steps = "\n\n1. 0,5 × 10 = 5\n2. 45 / 5 = 9 → $t^2 = 9$\n3. $t = 3$ s\n\n";
    const answer = T("Serbest düşmede $h = \\tfrac12 g t^2$ bağıntısı kullanılır." + steps + "**Sonuç: 3 s**", "In free fall we use $h = \\tfrac12 g t^2$." + steps + "**Result: 3 s**", "Beim freien Fall gilt $h = \\tfrac12 g t^2$." + steps + "**Ergebnis: 3 s**");
    const at = iso(2, 19), report = App.scientificAudit?.inspect(answer, { question });
    return { id: P + "chat2", title: T("Serbest düşme sorusu: denetlenmiş çözüm", "Free-fall question: checked solution", "Freier Fall: geprüfte Lösung"), createdAt: at, updatedAt: at, demo: true, messages: [
      { id: P + "m3", role: "user", text: question, at },
      { id: P + "m4", role: "assistant", text: answer, at, models: [{ role: "answer", model: "demo" }], engine: "demo",
        audit: report ? App.auditLabel?.compact({ before: report, after: report }) : null, cross: App.crossCheck?.compare(answer, "ŞIK: YOK\nSONUÇ: 3 s", question) } ] };
  }

  /** Kendi konu sayfasında görünen kısa ders notları (kimlik = kazanım) */
  function lessonNotes(date) {
    return [
      ["12/biyoloji/u2/k1", "Açığa çıkan O₂ sudan gelir. Işığa bağımlı tepkimeler tilakoitte, Calvin döngüsü stromada.", "The released O₂ comes from water. Light reactions: thylakoid; Calvin cycle: stroma.", "Das freigesetzte O₂ stammt aus Wasser. Lichtreaktion: Thylakoid; Calvin-Zyklus: Stroma."],
      ["12/matematik/u5/k2", "Türev = anlık değişim oranı. Önce fonksiyonu ve tanım aralığını yaz, sonra kuralı uygula.", "Derivative = instantaneous rate of change. Write the function and domain first, then apply the rule.", "Ableitung = momentane Änderungsrate. Zuerst Funktion und Definitionsbereich notieren, dann die Regel anwenden."],
      ["11/fizik/u1/k1", "h = ½ g t²: ½ çarpanını unutma! Birimleri baştan kontrol et.", "h = ½ g t²: do not forget the ½! Check the units first.", "h = ½ g t²: das ½ nicht vergessen! Zuerst die Einheiten prüfen."]
    ].map(([id, ...text]) => ({ id, text: T(...text), updatedAt: date, demo: true }));
  }

  /** Tercihlerde duran geçmişler: örnek satırlar demo: true taşır, kişisel satırlar aynen kalır */
  const phRows = () => [{ id: P + "ph_dilution", volume: 1, ph: 3, source: "simulation", temperature: 25, at: iso(1), modelVersion: 1, demo: true }, { id: P + "ph_neutral", volume: .2, ph: 7, source: "simulation", temperature: 25, at: iso(2), modelVersion: 1, demo: true }];
  const isDemo = (row) => row?.demo === true;
  // Paragraf Antrenmanı kaldırıldı: öğrencinin eski kayıtları korunur, yalnız eski örnek satırlar temizlenir.
  const ownParagraph = () => { const log = App.prefs.get("paraLog", null) || {}; return { reads: (Array.isArray(log.reads) ? log.reads : []).filter((r) => !isDemo(r)), qs: (Array.isArray(log.qs) ? log.qs : []).filter((r) => !isDemo(r)) }; };
  /** İlgi envanteri yalnız öğrenci hiç başlamadıysa doldurulur */
  async function interests() {
    const saved = App.prefs.get("kariyer", null);
    if (saved && !isDemo(saved)) return;
    await App.lazy.load("kariyer");
    const like = { I: 2, R: 2, C: 1, A: 1, S: 0, E: 0 };
    App.prefs.set("kariyer", { ans: App.data.kariyerMadde.map(([type], i) => i % 5 === 4 ? 1 : like[type]), done: true, at: iso(6), demo: true });
  }

  function diagnostic() {
    const model = App.diagnosticModel;
    let state = model.create("force", {right: 12, left: 4}, {id: P + "diagnostic", demo: true});
    state = model.respond(state, "16");
    state = model.respond(state, "12");
    state = model.respond(state, "+");
    return {...state, kind: "diagnostic", measurementConsent: false, at: iso(1, 15)};
  }

  async function load() {
    await App.content?.ensureAll();
    seed = 7;
    const sd = studyData();
    const batches = { exams: exams(), quizzes: sd.quizzes, mistakes: mistakes(), progress: sd.progress, sessions: sessions(), explains: explains(), meta: metas() };
    const chat = sampleChat();
    batches.chats = [chat, checkedChat()].filter(Boolean);
    batches.cards = cardRows(sd.quizzes);
    batches.checks = checks();
    batches.meta.push(...feedbacks(chat), video());
    const current=currentData(sd);batches.quizzes.push(current.quiz);batches.notes=current.notes;batches.meta.push(...current.meta);
    batches.research = [diagnostic()];
    batches.meta.push(coach(batches.exams.find((e) => e.id === P + "tyt5")), ...classReview(), goals(), roadmap(), written(), duel());
    const own = await App.db.get("schedules", "user").catch(() => null);
    if (!own || !(own.blocks || []).length || own.demo) batches.schedules = [schedule()];
    batches.schedules = (batches.schedules || []).concat(school());
    // Hedef bölüm: öğrencinin kendi hedefi varsa ona dokunma
    const st = await App.db.get("meta", "scoreTarget").catch(() => null);
    if (!st || !st.base || st.demo) batches.meta.push({ id: "scoreTarget", name: T("Bilgisayar Mühendisliği (örnek)", "Computer Engineering (sample)"), type: "SAY", base: "455", obp: "86", prevPlaced: false, last: 3, demo: true, updatedAt: new Date().toISOString() });
    // Kendi ilerlemesi işaretli kazanımların üzerine yazma
    const ownProgress = new Set((await App.db.getAll("progress").catch(() => [])).filter((p) => !p.demo).map((p) => p.id));
    batches.progress = batches.progress.filter((p) => !ownProgress.has(p.id));
    for (const store of STORES) {
      // One read and write transaction per store, rather than two per sample row.
      // Card hashes, daily IDs and even demo_ IDs can belong to personal data.
      const rows = batches[store] || [], saved = await App.db.getAll(store);
      const existing = new Map(saved.map(row => [row.id, row])), wanted = new Set(rows.map(row => row.id));
      const safe = rows.filter(row => !existing.has(row.id) || isDemo(existing.get(row.id)));
      if (safe.length) await App.db.putMany(store, safe);
      // Eski sürümün artık kullanılmayan örnek kayıtları
      const stale = saved.filter(row => isDemo(row) && !wanted.has(row.id)).map(row => row.id);
      if (stale.length) await App.db.removeMany(store, stale);
    }
    const phLog=App.prefs.get('ph:simulation-log',[]);
    const ownPH=(Array.isArray(phLog)?phLog:[]).filter(r=>!isDemo(r));
    // Do not displace any real history when its 50-record limit is reached.
    App.prefs.set('ph:simulation-log',[...ownPH,...phRows()].slice(0,Math.max(50,ownPH.length)));
    await interests().catch((e) => console.warn("demo", e));
    await App.goals?.load();
    App.prefs.set("demoMode", true);
    App.ui.toast(T("Örnek öğrenci hazır. Bugün ekranını, denemeleri, Turlama Koçu'nu ve örnek sohbetleri inceleyebilirsin.", "The sample student is ready. Explore Today, the exams, the round coach and the sample chats.", "Das Beispielprofil ist bereit. Sieh dir Heute, die Prüfungen, den Rundencoach und die Beispielchats an."));
    // Demo statistics must not award permanent real-user badges.
  }

  async function clear() {
    for (const store of STORES) {
      const rows = await App.db.getAll(store).catch(() => []);
      const ids = rows.filter((r) => r.demo === true).map((r) => r.id);
      if (ids.length) await App.db.removeMany(store, ids);
    }
    const phLog=App.prefs.get('ph:simulation-log',[]);
    if(Array.isArray(phLog))App.prefs.set('ph:simulation-log',phLog.filter(r=>!isDemo(r)));
    const para = ownParagraph();
    if (para.reads.length || para.qs.length) App.prefs.set("paraLog", para); else App.prefs.remove("paraLog");
    if (isDemo(App.prefs.get("kariyer", null))) App.prefs.remove("kariyer");
    await App.goals?.load();
    App.prefs.remove("demoMode");
    App.ui.toast(T("Demo verisi silindi. Kendi kayıtların duruyor.", "Demo data removed. Your own records are kept."));
  }

  App.demoFixtures = { load, clear };
})();
