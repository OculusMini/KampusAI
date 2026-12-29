/* =========================================================
   soru-asistani-model.js — Soru Asistanı'nın saf mantığı (v1.75)
   Ağ, DOM ve OCR motoru yok; tools/soru-asistani-check.mjs sınar.
     clean(text)            OCR çıktısını düzeltir: satır sonu tireleri, fazla boşluk, sık karışan işaretler
     options(text)          A) … E) şıklarını ayırır → { stem, choices: [{ harf, metin }] }
     tokens(text)           Türkçe küçük harf + kök yaklaşığı (ilk 5 harf), dolgu sözcükleri atılır
     buildIndex(outcomes)   kazanım listesinden arama dizini (IDF ağırlıklı)
     matchTopics(text, idx) en olası 3 kazanım: başlık > ünite > ders adı eşleşmesi
   ========================================================= */
(function () {
  const FOLD = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  // Kesme işaretiyle ayrılan ek kelimeye bağlanır (Savaşı'nda → savasinda), "nda" gibi parçalar oluşmaz
  const fold = (s) => String(s || "").toLocaleLowerCase("tr").replace(/['’`´]/g, "").replace(/[çğıöşüâîû]/g, (c) => FOLD[c] || c).replace(/[^a-z0-9]+/g, " ").trim();
  // Soru köklerinde her derste geçen, konu söylemeyen sözcükler
  const STOP = new Set(fold(
    "ve veya ile ama fakat ancak bir iki uc bu su o bunlar da de ki mi mu icin gibi kadar en daha cok az olan olarak oldugu olur " +
    "hangisi hangileri hangisidir asagidakilerden yukaridaki verilen verilenlere buna gore ise ne kac nedir degildir dogrudur yanlistir " +
    "ifadelerinden ifadesi ifade bilgi bilgiler yargi yargilar soru sorular sekilde sekildeki grafik grafikte tablo tablodaki " +
    "durum durumda islem islemi sonuc sonucu deger degeri esittir esit olur olabilir olmaz kesinlikle yalniz yalnizca hem ayni " +
    "her biri diger baska ilk son sonra once arasinda icinde uzerinde altinda ust alt sag sol buna gore boyle bunun sunlardan " +
    "dir dur tir tur dan den tan ten nin nun"
  ).split(" "));
  const stem = (w) => (w.length > 5 ? w.slice(0, 5) : w);
  /** Türkçe ekler için kaba kök eşleşmesi: kısa olanın ilk (en çok 5) harfi ortaksa aynı kök sayılır
   *  (ivme ↔ ivmesi, olasılık ↔ olasılığı). Üç harfli kök yalnız başlıktaki tam kelimeyse geçer
   *  (hız ↔ hızı, mol ↔ molar); sorudaki üç harfli parça ("dır") uzun başlık kelimesine bağlanmaz. */
  const same = (q, d) => {
    const n = Math.min(5, q.length, d.length);
    if (n >= 4) return q.slice(0, n) === d.slice(0, n);
    return n === 3 && d.length === 3 && q.slice(0, 3) === d;
  };

  /** Sorudaki anlamlı sözcükler (küçük harf, Türkçe harfler sadeleşmiş) */
  function tokens(text) {
    return fold(text).split(" ").filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w) && /[a-z]/.test(w));
  }

  /** OCR çıktısını okunur hale getirir (anlamı değiştirmeden) */
  function clean(text) {
    return String(text || "")
      .replace(/\r/g, "")
      .replace(/[­]/g, "")
      .replace(/([a-zçğıöşü])-\n([a-zçğıöşü])/gi, "$1$2")        // satır sonunda bölünmüş sözcük
      .replace(/[“”„]/g, '"').replace(/[‘’]/g, "'")
      .replace(/(\d)\s*[xX×]\s*(\d)/g, "$1·$2")                  // 3 x 4 → 3·4 (x değişkeniyle karışmasın)
      .replace(/(^|[^a-zA-ZçğıöşüÇĞİÖŞÜ])[oO](?=,\d)/g, "$10")   // OCR'ın "o,5" okuduğu ondalık sayı → 0,5
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  /** Şıkları ayırır: satır başında ya da satır içinde "A)", "B)" … ("A.", "A-" de olur) */
  function options(text) {
    const s = clean(text);
    const re = /(?:^|\n|\s)([A-E])\s*[).\-]\s*(?=\S)/g;          // OCR ")" sonrası boşluğu yutabilir: "A)0,1"
    const marks = [];
    let m;
    while ((m = re.exec(s))) marks.push({ harf: m[1], at: m.index + m[0].indexOf(m[1]), body: re.lastIndex });
    // Sıralı A, B, C … dizisi olmalı (sözcük içindeki rastgele "E)" şık sayılmaz)
    const seq = [];
    for (const k of marks) if (k.harf.charCodeAt(0) - 65 === seq.length) seq.push(k);
    if (seq.length < 3) return { stem: s, choices: [] };
    const choices = seq.map((k, i) => ({ harf: k.harf, metin: s.slice(k.body, i + 1 < seq.length ? seq[i + 1].at : s.length).replace(/\s+/g, " ").trim() }));
    return { stem: s.slice(0, seq[0].at).trim(), choices };
  }

  /** outcomes: [{ key, title, official (resmî kazanım metni, isteğe bağlı), unit, subject, subjectId, grade }] */
  function buildIndex(outcomes) {
    const uniq = (a) => [...new Set(a)];
    const docs = (outcomes || []).map((o) => ({ o, title: uniq(tokens(o.title + " " + (o.official || ""))), unit: uniq(tokens(o.unit)), subject: uniq(tokens(o.subject)) }));
    // Ayırt edicilik yalnız kazanım başlıklarından: ünite adı o ünitedeki her kazanımda tekrar ettiği için sayılmaz
    const df = new Map();
    docs.forEach((d) => new Set(d.title.map(stem)).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
    const N = docs.length || 1;
    const idf = (w) => Math.log(1 + N / (df.get(stem(w)) || N));
    return { docs, idf };
  }

  const NUMERIC = new Set(["matematik", "fizik", "kimya"]);
  const VERBAL = new Set(["edebiyat", "turkce", "tarih", "inkilap", "cografya", "felsefe", "din", "ingilizce", "almanca", "saglik"]);
  /** Sayı ve işlem işaretleri çoksa soru büyük olasılıkla sayısal bir dersten */
  const numeric = (text) => (String(text).match(/\d/g) || []).length >= 3 || /[=+−×÷^²³√∫π∑]|\bf\s*\(\s*x\s*\)/.test(String(text));

  function matchTopics(text, index, limit) {
    const q = [...new Set(tokens(text))];
    if (!q.length || !index || !index.docs.length) return [];
    const num = numeric(text);
    const scored = [];
    for (const d of index.docs) {
      const hits = [], words = [];
      let extra = 0;
      q.forEach((w) => {
        const t = d.title.find((x) => same(w, x));
        if (t) { if (!words.includes(t)) { hits.push(index.idf(t)); words.push(t); } return; }
        const u = d.unit.find((x) => same(w, x));
        if (u) { extra += 0.25 * index.idf(u); return; }
        const c = d.subject.find((x) => same(w, x));
        if (c) extra += 0.15 * index.idf(c);
      });
      if (!hits.length) continue;                                // en az bir sözcük kazanım başlığında geçmeli
      // En ayırt edici kelime belirler; sık geçen kelimeler (Osmanlı, devlet) yığılıp nadir olanı (Tanzimat) geçemesin
      hits.sort((a, b) => b - a);
      let s = hits[0] + 0.5 * hits.slice(1).reduce((a, b) => a + b, 0) + Math.min(extra, hits[0] * 0.5);
      s = s / Math.sqrt(1 + d.title.length * 0.1);
      if (num) s *= NUMERIC.has(d.o.subjectId) ? 1.2 : VERBAL.has(d.o.subjectId) ? 0.7 : 1;
      scored.push({ key: d.o.key, score: Math.round(s * 100) / 100, title: d.o.title, unit: d.o.unit, subject: d.o.subject, subjectId: d.o.subjectId, grade: d.o.grade, words });
    }
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (!best || best.score < 1.2) return [];
    return scored.filter((x) => x.score >= best.score * 0.45).slice(0, limit || 3);
  }

  App.soruModel = { clean, options, tokens, buildIndex, matchTopics, fold, numeric };
})();
