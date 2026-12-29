/* =========================================================
   section-visuals.js — Konu anlatımında bölüm başına etiketli görsel

   Anlatımdaki her bölüm başlığı (ve kuram tablolarının satırları) bilimsel kavram
   kütüphanesiyle eşleştirilir; eşleşen bölüm geniş ekranda "metin | görsel",
   dar ekranda alt alta gösterilir. Kuram tablolarında (ör. Thomson → Rutherford →
   Bohr → Kuantum) her satırın modeli tablonun hemen altında sırayla çizilir.

   Tüm çizimler satır içi, ölçeklenebilir SVG'dir: internet ve dış görsel gerekmez,
   her ekran yoğunluğunda keskin kalır. Etiketler TR/EN/DE.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr);
  const SUBJECTS = new Set(["fizik", "kimya", "biyoloji"]);
  let uid = 0;

  /* ---------- küçük SVG yardımcıları ---------- */
  const txt = (x, y, s, cls, anchor, size) => '<text x="' + x + '" y="' + y + '" class="' + (cls || "lsv-t") + '"' +
    (anchor ? ' text-anchor="' + anchor + '"' : "") + (size ? ' font-size="' + size + '"' : "") + ">" + esc(s) + "</text>";
  const line = (x1, y1, x2, y2, cls, arrow) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + (cls || "lsv-l") + '"' + (arrow ? ' marker-end="url(#' + arrow + ')"' : "") + "/>";
  const path = (d, cls, arrow) => '<path d="' + d + '" class="' + (cls || "lsv-l") + '"' + (arrow ? ' marker-end="url(#' + arrow + ')"' : "") + "/>";
  const circ = (x, y, r, cls, fill) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + (cls || "lsv-l") + '"' + (fill ? ' fill="' + fill + '"' : "") + "/>";
  const rect = (x, y, w, h, cls, rx) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" class="' + (cls || "lsv-l") + '"/>';
  const elec = (x, y) => circ(x, y, 5, "lsv-e") + txt(x, y + 3, "−", "lsv-on", "middle", 9);
  const prot = (x, y, r) => circ(x, y, r || 7, "lsv-p") + txt(x, y + 3.5, "+", "lsv-on", "middle", 10);
  const neut = (x, y, r) => circ(x, y, r || 7, "lsv-n");
  /** Bir SVG: ok ucu ve degrade kimlikleri her çizimde benzersizdir (aynı sayfada birden fazla çizim olabilir). */
  function svg(w, h, label, body) {
    const id = "lsv" + (++uid), A = id + "a";
    const defs = '<defs><marker id="' + A + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="lsv-arrowhead"/></marker>' +
      '<radialGradient id="' + id + 's" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#9db4cc"/><stop offset="1" stop-color="#4a5d74"/></radialGradient>' +
      '<radialGradient id="' + id + 'c" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#5b8cff" stop-opacity=".85"/><stop offset=".55" stop-color="#5b8cff" stop-opacity=".35"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'r" x1="0" x2="1"><stop offset="0" stop-color="#7b2ff7"/><stop offset=".17" stop-color="#2f5bff"/><stop offset=".34" stop-color="#00b7ff"/><stop offset=".5" stop-color="#22c55e"/><stop offset=".67" stop-color="#facc15"/><stop offset=".83" stop-color="#f97316"/><stop offset="1" stop-color="#ef4444"/></linearGradient></defs>';
    const k = { A, S: "url(#" + id + "s)", C: "url(#" + id + "c)", R: "url(#" + id + "r)" };
    return '<svg class="lsv-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + "</title>" + defs + body(k) + "</svg>";
  }

  /* ---------- çizimler ---------- */
  const D = [];
  const add = (o) => D.push(o);

  add({ id: "dalton", subj: ["kimya", "fizik"], row: /dalton/,
    title: ["Dalton atom modeli", "Dalton's atomic model", "Daltons Atommodell"],
    note: ["Atom, bölünemeyen içi dolu bir küre gibi düşünülür; aynı elementin atomları özdeştir.", "The atom is pictured as an indivisible solid sphere; atoms of one element are identical.", "Das Atom gilt als unteilbare, massive Kugel; Atome eines Elements sind identisch."],
    draw: () => svg(240, 170, T("Dalton modeli: içi dolu küreler", "Dalton model: solid spheres", "Dalton-Modell: massive Kugeln"), (k) =>
      circ(80, 78, 46, "lsv-solid", k.S) + circ(176, 60, 22, "lsv-solid", k.S) + circ(176, 112, 22, "lsv-solid", k.S) +
      txt(80, 150, T("içi dolu küre", "solid sphere", "massive Kugel"), "lsv-t", "middle") +
      txt(176, 150, T("özdeş atomlar", "identical atoms", "gleiche Atome"), "lsv-t", "middle")) });

  add({ id: "thomson", subj: ["kimya", "fizik"], row: /thomson|üzümlü kek|plum/,
    title: ["Thomson modeli (üzümlü kek)", "Thomson's plum-pudding model", "Thomsons Rosinenkuchenmodell"],
    note: ["Pozitif yüklü bir küre içinde negatif elektronlar gömülüdür; çekirdek yoktur.", "Negative electrons are embedded in a positively charged sphere; there is no nucleus.", "Negative Elektronen stecken in einer positiv geladenen Kugel; es gibt keinen Kern."],
    draw: () => svg(240, 170, T("Thomson modeli", "Thomson model", "Thomson-Modell"), () => {
      let b = circ(95, 80, 62, "lsv-pos");
      [[70, 52], [112, 46], [130, 84], [92, 112], [58, 94], [100, 78]].forEach(([x, y]) => { b += elec(x, y); });
      [[85, 40], [126, 62], [62, 70], [118, 106], [76, 116], [140, 100], [50, 110]].forEach(([x, y]) => { b += txt(x, y + 4, "+", "lsv-plus", "middle", 13); });
      return b + line(150, 50, 188, 36, "lsv-thin") + txt(190, 34, T("+ küre", "+ sphere", "+ Kugel"), "lsv-t") +
        line(132, 86, 188, 96, "lsv-thin") + txt(190, 100, "e⁻", "lsv-t") + txt(95, 162, T("çekirdek yok", "no nucleus", "kein Kern"), "lsv-sub", "middle");
    }) });

  add({ id: "rutherford", subj: ["kimya", "fizik"], row: /rutherford/, head: /rutherford|alfa saçılma|altın levha|gold foil|alpha scattering/,
    title: ["Rutherford alfa saçılma deneyi", "Rutherford's alpha-scattering experiment", "Rutherfords Streuversuch"],
    note: ["Alfa parçacıklarının çoğu altın levhadan sapmadan geçer: atomun büyük kısmı boşluktur. Az sayıda parçacık küçük, pozitif ve yoğun çekirdekten geri saçılır.", "Most alpha particles pass straight through the gold foil: the atom is mostly empty space. A few bounce off a tiny, dense, positive nucleus.", "Die meisten Alphateilchen durchdringen die Goldfolie: Das Atom ist größtenteils leer. Wenige prallen an einem winzigen, dichten, positiven Kern ab."],
    draw: () => svg(260, 170, T("Rutherford deneyi", "Rutherford experiment", "Rutherford-Versuch"), (k) => {
      let b = rect(128, 14, 14, 134, "lsv-foil", 3);
      [30, 66, 102, 138].forEach((y) => { b += circ(135, y, 4.5, "lsv-p"); });
      b += line(12, 48, 250, 48, "lsv-ray", k.A) + line(12, 84, 250, 84, "lsv-ray", k.A) + line(12, 120, 250, 120, "lsv-ray", k.A);
      b += path("M12 63 L128 63 Q140 64 250 40", "lsv-ray2", k.A) + path("M12 102 L126 102 Q133 102 40 146", "lsv-ray2", k.A);
      return b + txt(12, 22, T("α parçacıkları", "α particles", "α-Teilchen"), "lsv-t") + txt(104, 164, T("altın levha", "gold foil", "Goldfolie"), "lsv-sub", "middle") +
        txt(256, 164, T("çoğu düz geçer", "most pass", "meist gerade"), "lsv-sub", "end") + txt(150, 30, T("çekirdek (+)", "nucleus (+)", "Kern (+)"), "lsv-t");
    }) });

  add({ id: "bohr", subj: ["kimya", "fizik"], row: /\bbohr\b/, head: /\bbohr\b|enerji düzey|enerji seviye|energy level|uyarılmış/,
    title: ["Bohr atom modeli", "Bohr's atomic model", "Bohrsches Atommodell"],
    note: ["Elektronlar yalnızca belirli enerji düzeylerinde (n = 1, 2, 3…) bulunur. Üst düzeyden alt düzeye inerken aradaki enerji farkı kadar foton yayar (emisyon); soğurunca üst düzeye çıkar (absorpsiyon).", "Electrons occupy only certain energy levels (n = 1, 2, 3…). Dropping to a lower level emits a photon equal to the energy gap (emission); absorbing one lifts it up (absorption).", "Elektronen besetzen nur bestimmte Energieniveaus (n = 1, 2, 3 …). Beim Übergang nach unten wird ein Photon mit der Energiedifferenz abgegeben (Emission); Absorption hebt es an."],
    draw: () => svg(280, 230, T("Bohr modeli: enerji düzeyleri ve foton", "Bohr model: energy levels and a photon", "Bohr-Modell: Energieniveaus und Photon"), (k) => {
      let b = circ(105, 100, 28, "lsv-orbit") + circ(105, 100, 54, "lsv-orbit") + circ(105, 100, 82, "lsv-orbit");
      b += prot(105, 100, 10) + elec(105, 72) + elec(159, 100) + elec(48, 160 - 2);
      b += txt(105, 66 - 2, "n=1", "lsv-sub", "middle") + txt(105, 41, "n=2", "lsv-sub", "middle") + txt(105, 14, "n=3", "lsv-sub", "middle");
      // 3 → 2 geçişi ve foton
      b += path("M163 44 Q160 40 150 52", "lsv-jump", k.A) + elec(168, 40);
      b += path("M176 54 q6 -8 12 0 t12 0 t12 0 t12 0", "lsv-photon", k.A);
      return b + txt(232, 50, T("foton", "photon", "Photon"), "lsv-t") + txt(196, 82, "E = E₃ − E₂", "lsv-t") +
        txt(8, 208, T("↓ emisyon: alt düzeye iner, ışık yayar", "↓ emission: drops a level, gives out light", "↓ Emission: Elektron fällt, Licht wird frei"), "lsv-sub") +
        txt(8, 224, T("↑ absorpsiyon: enerji alıp üst düzeye çıkar", "↑ absorption: takes in energy, moves up", "↑ Absorption: Energie aufnehmen, aufsteigen"), "lsv-sub");
    }) });

  add({ id: "quantum", subj: ["kimya", "fizik"], row: /modern|kuantum|quantum|bulut/, head: /orbital|modern atom|kuantum (atom|model|sayı)|elektron bulutu|quantum (model|number)|electron cloud|belirsizlik ilkesi/,
    title: ["Modern (kuantum) atom modeli: orbitaller", "Modern (quantum) model: orbitals", "Modernes (Quanten-)Modell: Orbitale"],
    note: ["Elektronun yeri kesin bilinemez; orbital, elektronun bulunma olasılığının yüksek olduğu bölgedir. Renk koyulaştıkça olasılık artar. s orbitali küresel, p orbitali halter biçimlidir.", "An electron's position cannot be known exactly; an orbital is where it is most likely to be found. Darker means more probable. s orbitals are spherical, p orbitals are dumbbell-shaped.", "Der Ort eines Elektrons ist nicht genau bestimmbar; ein Orbital ist der Bereich höchster Aufenthaltswahrscheinlichkeit. s-Orbitale sind kugelförmig, p-Orbitale hantelförmig."],
    draw: () => svg(300, 180, T("s ve p orbitalleri, elektron bulutu", "s and p orbitals as electron clouds", "s- und p-Orbitale als Elektronenwolken"), (k) => {
      let b = line(20, 90, 130, 90, "lsv-axis") + line(75, 30, 75, 150, "lsv-axis") + circ(75, 90, 46, "lsv-none", k.C) + circ(75, 90, 3, "lsv-p");
      b += line(160, 90, 290, 90, "lsv-axis") + line(225, 30, 225, 150, "lsv-axis");
      b += '<ellipse cx="190" cy="90" rx="34" ry="21" fill="' + k.C + '"/><ellipse cx="260" cy="90" rx="34" ry="21" fill="' + k.C + '"/>' + circ(225, 90, 3, "lsv-p");
      return b + txt(75, 170, T("s: küresel", "s: spherical", "s: kugelförmig"), "lsv-t", "middle") + txt(225, 170, T("pₓ: halter biçimli", "pₓ: dumbbell", "pₓ: Hantel"), "lsv-t", "middle") +
        txt(132, 86, "x", "lsv-sub", "end") + txt(80, 34, "y", "lsv-sub") + txt(290, 86, "x", "lsv-sub", "end") +
        txt(150, 18, T("koyu = olasılık yüksek", "darker = more likely", "dunkler = wahrscheinlicher"), "lsv-sub", "middle");
    }) });

  add({ id: "subatomic", subj: ["kimya", "fizik"], head: /atom altı (parçacık|tanecik)|subatomic|temel parçacık/,
    title: ["Atomun yapısı", "Structure of the atom", "Aufbau des Atoms"],
    note: ["Proton (+1) ve nötron (0) çekirdekte, elektron (−1) çekirdeğin çevresindeki bulutta bulunur. Nötr atomda proton sayısı elektron sayısına eşittir.", "Protons (+1) and neutrons (0) sit in the nucleus; electrons (−1) occupy the cloud around it. In a neutral atom protons equal electrons.", "Protonen (+1) und Neutronen (0) bilden den Kern; Elektronen (−1) die Hülle. Im neutralen Atom gilt: Protonen = Elektronen."],
    draw: () => svg(280, 180, T("Proton, nötron ve elektron", "Proton, neutron and electron", "Proton, Neutron und Elektron"), (k) => {
      let b = '<ellipse cx="100" cy="90" rx="84" ry="70" fill="' + k.C + '" opacity=".55"/>';
      [[92, 84, 1], [106, 82, 0], [99, 96, 1], [86, 97, 0], [112, 95, 1], [100, 70, 0]].forEach(([x, y, p]) => { b += p ? prot(x, y, 8) : neut(x, y, 8); });
      b += elec(40, 60) + elec(166, 110) + elec(120, 30) + elec(60, 148);
      return b + prot(206, 40, 7) + txt(220, 44, T("proton +1", "proton +1", "Proton +1"), "lsv-t") + neut(206, 70, 7) + txt(220, 74, T("nötron 0", "neutron 0", "Neutron 0"), "lsv-t") +
        elec(206, 100) + txt(220, 104, T("elektron −1", "electron −1", "Elektron −1"), "lsv-t") + txt(140, 176, T("çekirdek küçük, atom büyük ölçüde boşluk", "tiny nucleus, mostly empty space", "winziger Kern, viel leerer Raum"), "lsv-sub", "middle");
    }) });

  add({ id: "ionic", subj: ["kimya"], head: /iyonik bağ|iyonik bileşik|ionic bond|ionic compound/,
    title: ["İyonik bağ: elektron aktarımı", "Ionic bond: electron transfer", "Ionenbindung: Elektronenübertragung"],
    note: ["Metal atomu (Na) değerlik elektronunu ametale (Cl) verir; oluşan Na⁺ ve Cl⁻ iyonları elektrostatik çekimle bir arada durur.", "The metal (Na) gives its valence electron to the non-metal (Cl); the resulting Na⁺ and Cl⁻ ions are held by electrostatic attraction.", "Das Metall (Na) gibt sein Valenzelektron an das Nichtmetall (Cl) ab; Na⁺ und Cl⁻ ziehen sich elektrostatisch an."],
    draw: () => svg(300, 170, T("Na'dan Cl'ye elektron aktarımı", "Electron transfer from Na to Cl", "Elektronenübertragung von Na zu Cl"), (k) => {
      let b = circ(55, 60, 22, "lsv-atomA") + txt(55, 65, "Na", "lsv-t", "middle") + circ(55, 60, 36, "lsv-orbit") + elec(91, 60);
      b += circ(165, 60, 24, "lsv-atomB") + txt(165, 65, "Cl", "lsv-t", "middle") + circ(165, 60, 38, "lsv-orbit");
      [[165, 22], [141, 34], [189, 34], [127, 60], [141, 88], [189, 88], [165, 98]].forEach(([x, y]) => { b += elec(x, y); });
      b += path("M96 52 Q110 30 124 48", "lsv-jump", k.A) + txt(110, 22, T("e⁻ aktarılır", "e⁻ moves", "e⁻ wandert"), "lsv-sub", "middle");
      b += line(214, 60, 240, 60, "lsv-l", k.A);
      b += circ(262, 40, 16, "lsv-atomA") + txt(262, 45, "Na⁺", "lsv-t", "middle") + circ(262, 112, 20, "lsv-atomB") + txt(262, 117, "Cl⁻", "lsv-t", "middle");
      return b + txt(150, 140, T("zıt yüklü iyonlar birbirini çeker", "oppositely charged ions attract", "entgegengesetzte Ladungen ziehen sich an"), "lsv-sub", "middle") +
        txt(150, 160, "Na + Cl → Na⁺Cl⁻", "lsv-t", "middle");
    }) });

  add({ id: "covalent", subj: ["kimya"], head: /kovalent bağ|covalent bond|ortak elektron/,
    title: ["Kovalent bağ: ortak elektron çifti", "Covalent bond: a shared electron pair", "Atombindung: gemeinsames Elektronenpaar"],
    note: ["İki ametal atomu elektronlarını ortaklaşa kullanır. H₂ molekülünde iki hidrojen atomu bir elektron çiftini paylaşır (H–H tek bağ).", "Two non-metal atoms share electrons. In H₂ the two hydrogen atoms share one electron pair (H–H single bond).", "Zwei Nichtmetallatome teilen Elektronen. Im H₂ teilen sich zwei H-Atome ein Elektronenpaar (H–H-Einfachbindung)."],
    draw: () => svg(280, 160, T("H₂ molekülünde ortak elektron çifti", "Shared pair in H₂", "Gemeinsames Paar in H₂"), (k) => {
      let b = circ(110, 72, 46, "lsv-shell") + circ(170, 72, 46, "lsv-shell") + prot(96, 72, 9) + prot(184, 72, 9);
      b += elec(140, 60) + elec(140, 84);
      return b + txt(96, 136, "H", "lsv-t", "middle") + txt(184, 136, "H", "lsv-t", "middle") + line(140, 46, 140, 20, "lsv-thin") +
        txt(140, 14, T("ortak elektron çifti", "shared electron pair", "gemeinsames Elektronenpaar"), "lsv-t", "middle") + txt(140, 154, "H–H", "lsv-sub", "middle");
    }) });

  add({ id: "states", subj: ["kimya", "fizik"], head: /maddenin (hâl|hal)leri|fiziksel (hâl|hal)|hâl değişimi|hal değişimi|states of matter|phase change|madde ve ortak özellik/,
    title: ["Maddenin hâlleri: tanecik modeli", "States of matter: particle model", "Aggregatzustände: Teilchenmodell"],
    note: ["Katıda tanecikler düzenli ve yerinde titreşir; sıvıda birbirine yakın ama kayabilir; gazda birbirinden uzak ve hızlıdır. Isı alınca tanecik hareketi artar.", "In a solid particles vibrate in fixed places; in a liquid they are close but slide; in a gas they are far apart and fast. Heating speeds them up.", "Im Feststoff schwingen Teilchen an festen Plätzen, in Flüssigkeiten gleiten sie, im Gas sind sie weit entfernt und schnell."],
    draw: () => svg(300, 160, T("Katı, sıvı ve gaz tanecikleri", "Particles in solid, liquid and gas", "Teilchen in fest, flüssig, gasförmig"), (k) => {
      let b = rect(8, 16, 88, 104, "lsv-box", 6) + rect(106, 16, 88, 104, "lsv-box", 6) + rect(204, 16, 88, 104, "lsv-box", 6);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b += circ(24 + c * 19, 46 + r * 19, 8, "lsv-pt");
      [[122, 104], [140, 106], [158, 104], [176, 106], [128, 88], [148, 88], [168, 90], [136, 72], [158, 72], [182, 86]].forEach(([x, y]) => { b += circ(x, y, 8, "lsv-pt"); });
      [[222, 36, 1, 1], [270, 48, -1, 1], [238, 92, 1, -1], [276, 100, -1, -1]].forEach(([x, y, dx, dy]) => { b += circ(x, y, 8, "lsv-pt") + line(x + dx * 10, y + dy * 10, x + dx * 22, y + dy * 22, "lsv-thin", k.A); });
      return b + txt(52, 140, T("katı", "solid", "fest"), "lsv-t", "middle") + txt(150, 140, T("sıvı", "liquid", "flüssig"), "lsv-t", "middle") + txt(248, 140, T("gaz", "gas", "gasförmig"), "lsv-t", "middle") +
        txt(150, 156, T("ısı alınca düzen azalır, hareket artar →", "heating: less order, more motion →", "Erwärmen: weniger Ordnung, mehr Bewegung →"), "lsv-sub", "middle");
    }) });

  add({ id: "spectrumLines", subj: ["fizik", "kimya"], head: /^spektrum|çizgi spektrum|emisyon spektrum|soğurma spektrum|line spectr|emission spectr|absorption spectr|^spectrum/,
    title: ["Sürekli, yayılma ve soğurma spektrumu", "Continuous, emission and absorption spectra", "Kontinuierliches, Emissions- und Absorptionsspektrum"],
    note: ["Akkor katı tüm renkleri verir. Uyarılmış hidrojen gazı yalnızca belirli dalga boylarında parlak çizgiler yayar; aynı gaz sürekli ışıkta bu dalga boylarını soğurup karanlık çizgiler bırakır.", "A glowing solid gives every colour. Excited hydrogen emits bright lines at certain wavelengths only; the same gas absorbs those wavelengths from white light, leaving dark lines.", "Ein glühender Festkörper liefert alle Farben. Angeregter Wasserstoff sendet nur bestimmte Linien aus und absorbiert genau diese aus weißem Licht."],
    draw: () => svg(300, 170, T("Hidrojenin spektrum çizgileri", "Hydrogen spectrum lines", "Spektrallinien von Wasserstoff"), (k) => {
      const x = (nm) => 20 + (nm - 400) / 300 * 260, lines = [410, 434, 486, 656];
      const color = { 410: "#8b5cf6", 434: "#4f46e5", 486: "#06b6d4", 656: "#ef4444" };
      let b = '<rect x="20" y="16" width="260" height="30" rx="4" fill="' + k.R + '"/>';
      b += rect(20, 66, 260, 30, "lsv-dark", 4) + lines.map((n) => '<rect x="' + (x(n) - 1.5) + '" y="66" width="3" height="30" fill="' + color[n] + '"/>').join("");
      b += '<rect x="20" y="116" width="260" height="30" rx="4" fill="' + k.R + '"/>' + lines.map((n) => '<rect x="' + (x(n) - 1.5) + '" y="116" width="3" height="30" fill="#05070c"/>').join("");
      return b + txt(22, 12, T("sürekli", "continuous", "kontinuierlich"), "lsv-sub") + txt(22, 62, T("yayılma (emisyon)", "emission", "Emission"), "lsv-sub") +
        txt(22, 112, T("soğurma (absorpsiyon)", "absorption", "Absorption"), "lsv-sub") + txt(20, 162, "400 nm", "lsv-sub") + txt(280, 162, "700 nm", "lsv-sub", "end");
    }) });

  add({ id: "emSpectrum", subj: ["fizik"], head: /elektromanyetik (spektrum|dalga)|electromagnetic (spectrum|wave)/,
    title: ["Elektromanyetik spektrum", "Electromagnetic spectrum", "Elektromagnetisches Spektrum"],
    note: ["Dalga boyu radyo dalgalarından gama ışınlarına doğru kısalır; frekans ve foton enerjisi aynı yönde artar. Görünür ışık spektrumun çok dar bir bölümüdür.", "Wavelength shortens from radio waves to gamma rays while frequency and photon energy rise. Visible light is only a narrow band.", "Von Radio- zu Gammastrahlen nimmt die Wellenlänge ab, Frequenz und Photonenenergie nehmen zu. Sichtbares Licht ist nur ein schmales Band."],
    draw: () => svg(320, 150, T("Radyodan gamaya elektromanyetik spektrum", "EM spectrum from radio to gamma", "EM-Spektrum von Radio bis Gamma"), (k) => {
      const parts = [[T("radyo", "radio", "Radio"), "#64748b"], [T("mikro", "micro", "Mikro"), "#78716c"], ["IR", "#b45309"], ["", ""], ["UV", "#7c3aed"], [T("X ışını", "X-ray", "Röntgen"), "#475569"], [T("gama", "gamma", "Gamma"), "#1e293b"]];
      let b = "", x = 10;
      parts.forEach(([n, c], i) => { const w = i === 3 ? 34 : 44; b += i === 3 ? '<rect x="' + x + '" y="40" width="' + w + '" height="34" fill="' + k.R + '"/>' : '<rect x="' + x + '" y="40" width="' + w + '" height="34" fill="' + c + '"/>' + txt(x + w / 2, 61, n, "lsv-on", "middle", 10); x += w; });
      let wave = "M10 108"; for (let i = 0; i < 60; i++) { const t = i / 59, px = 10 + t * 298, f = 0.06 + t * t * 0.9; wave += " L" + px.toFixed(1) + " " + (108 - 12 * Math.sin(i * f * 4)).toFixed(1); }
      return b + txt(10 + 3 * 44 + 17, 34, T("görünür", "visible", "sichtbar"), "lsv-t", "middle") + path(wave, "lsv-wave") +
        line(20, 136, 300, 136, "lsv-l", k.A) + txt(160, 132, T("dalga boyu kısalır · frekans ve enerji artar", "shorter wavelength · higher frequency and energy", "kürzere Wellenlänge · höhere Frequenz und Energie"), "lsv-sub", "middle");
    }) });

  add({ id: "refraction", subj: ["fizik"], head: /\bkırılma\b|refraction|snell/,
    title: ["Işığın kırılması", "Refraction of light", "Lichtbrechung"],
    note: ["Işık az yoğun ortamdan (hava) çok yoğun ortama (su) geçerken normale yaklaşır. Snell yasası: n₁·sin θ₁ = n₂·sin θ₂.", "Going from a less dense medium (air) into a denser one (water), light bends toward the normal. Snell's law: n₁·sin θ₁ = n₂·sin θ₂.", "Beim Übergang von Luft in Wasser wird Licht zum Lot hin gebrochen. Snellius: n₁·sin θ₁ = n₂·sin θ₂."],
    draw: () => svg(280, 190, T("Hava–su sınırında kırılma", "Refraction at an air–water boundary", "Brechung an der Grenze Luft–Wasser"), (k) =>
      rect(0, 95, 280, 95, "lsv-water") + line(10, 95, 270, 95, "lsv-l") + line(140, 10, 140, 180, "lsv-dash") +
      line(60, 15, 140, 95, "lsv-ray", k.A) + line(140, 95, 180, 178, "lsv-ray", k.A) + line(140, 95, 220, 15, "lsv-ray3") +
      path("M140 60 A35 35 0 0 0 115 70", "lsv-thin") + path("M140 130 A35 35 0 0 0 155 127", "lsv-thin") +
      txt(122, 56, "θ₁", "lsv-t", "middle") + txt(156, 146, "θ₂", "lsv-t") + txt(14, 88, T("hava · n₁", "air · n₁", "Luft · n₁"), "lsv-t") +
      txt(14, 114, T("su · n₂ > n₁", "water · n₂ > n₁", "Wasser · n₂ > n₁"), "lsv-t") + txt(146, 22, T("normal", "normal", "Lot"), "lsv-sub") +
      txt(14, 176, "n₁·sinθ₁ = n₂·sinθ₂", "lsv-t") + txt(226, 30, T("yansıyan", "reflected", "reflektiert"), "lsv-sub")) });

  add({ id: "lens", subj: ["fizik"], head: /mercek|\blens/,
    title: ["İnce kenarlı (yakınsak) mercek", "Converging lens", "Sammellinse"],
    note: ["Asal eksene paralel gelen ışın odaktan (F) geçer; merkezden geçen ışın sapmaz. 2F'nin dışındaki cismin görüntüsü gerçek, ters ve küçüktür.", "A ray parallel to the axis passes through the focus (F); a ray through the centre goes straight. An object beyond 2F gives a real, inverted, smaller image.", "Achsparallele Strahlen gehen durch den Brennpunkt F, Mittelpunktstrahlen bleiben ungebrochen. Liegt der Gegenstand außerhalb 2F, ist das Bild reell, umgekehrt und verkleinert."],
    draw: () => svg(320, 170, T("Yakınsak mercekte görüntü oluşumu", "Image formation by a converging lens", "Bildentstehung an einer Sammellinse"), (k) => {
      const ax = 90, cx = 160, f = 46;
      let b = line(8, ax, 312, ax, "lsv-axis") + path("M160 20 Q178 90 160 160 Q142 90 160 20 Z", "lsv-lens");
      [cx - f, cx - 2 * f, cx + f, cx + 2 * f].forEach((x, i) => { b += circ(x, ax, 3, "lsv-dot") + txt(x, ax + 16, ["F", "2F", "F", "2F"][i], "lsv-sub", "middle"); });
      const ox = 40, oh = 38, ix = cx + (f * (cx - ox)) / ((cx - ox) - f), ih = oh * (ix - cx) / (cx - ox);
      b += line(ox, ax, ox, ax - oh, "lsv-obj", k.A) + line(ix, ax, ix, ax + ih, "lsv-img", k.A);
      b += line(ox, ax - oh, cx, ax - oh, "lsv-ray") + line(cx, ax - oh, ix, ax + ih, "lsv-ray") + line(ox, ax - oh, ix, ax + ih, "lsv-ray2");
      return b + txt(ox, ax - oh - 6, T("cisim", "object", "Gegenstand"), "lsv-t", "middle") + txt(ix, ax + ih + 14, T("görüntü", "image", "Bild"), "lsv-t", "middle");
    }) });

  add({ id: "photoelectric", subj: ["fizik"], head: /fotoelektrik|photoelectric/,
    title: ["Fotoelektrik olay", "Photoelectric effect", "Photoelektrischer Effekt"],
    note: ["Frekansı eşik frekansından (f₀) büyük ışık metal yüzeyden elektron koparır. Foton enerjisi bağlanma enerjisi ile elektronun en büyük kinetik enerjisine paylaşılır: hf = W₀ + Kₘₐₓ.", "Light above the threshold frequency f₀ ejects electrons from a metal. Photon energy goes into the work function plus the electron's maximum kinetic energy: hf = W₀ + Kₘₐₓ.", "Licht oberhalb der Grenzfrequenz f₀ löst Elektronen aus dem Metall: hf = W₀ + Kₘₐₓ."],
    draw: () => svg(300, 170, T("Işık metalden elektron koparır", "Light ejects electrons from metal", "Licht löst Elektronen aus Metall"), (k) => {
      let b = rect(150, 20, 22, 130, "lsv-metal", 3) + txt(161, 164, T("metal", "metal", "Metall"), "lsv-sub", "middle");
      [40, 80, 120].forEach((y) => { b += path("M20 " + (y - 14) + " q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0", "lsv-photon", k.A); });
      [[190, 48, 250, 26], [190, 86, 262, 86], [190, 122, 250, 146]].forEach(([x1, y1, x2, y2]) => { b += elec(x1 - 4, y1) + line(x1 + 4, y1, x2, y2, "lsv-l", k.A); });
      return b + txt(20, 14, T("ışık: E = hf", "light: E = hf", "Licht: E = hf"), "lsv-t") + txt(258, 60, "e⁻", "lsv-t") + txt(296, 78, "Kₘₐₓ", "lsv-t", "end") +
        txt(150, 14 + 0, "", "lsv-sub") + txt(296, 14, "hf = W₀ + Kₘₐₓ", "lsv-t", "end");
    }) });

  add({ id: "magnet", subj: ["fizik"], head: /mıknatıs|manyetik alan|magnet(ic field|s)/,
    title: ["Çubuk mıknatısın manyetik alanı", "Magnetic field of a bar magnet", "Magnetfeld eines Stabmagneten"],
    note: ["Alan çizgileri mıknatısın dışında N kutbundan çıkıp S kutbuna girer; çizgilerin sık olduğu yerde alan daha güçlüdür. Çizgiler birbirini kesmez.", "Outside the magnet, field lines leave the N pole and enter the S pole; where they crowd the field is stronger. Lines never cross.", "Außerhalb verlaufen Feldlinien vom Nord- zum Südpol; dichte Linien bedeuten ein starkes Feld."],
    draw: () => svg(300, 180, T("N'den S'ye manyetik alan çizgileri", "Field lines from N to S", "Feldlinien von N nach S"), (k) => {
      let b = '<rect x="100" y="78" width="50" height="24" fill="#dc2626"/><rect x="150" y="78" width="50" height="24" fill="#2563eb"/>' + txt(125, 95, "N", "lsv-on", "middle", 15) + txt(175, 95, "S", "lsv-on", "middle", 15);
      // alan çizgileri N ucundan çıkıp mıknatısın üstünden/altından dolaşarak S ucuna girer
      [26, 46, 66].forEach((h) => { b += path("M100 84 C" + (100 - h * 0.9) + " " + (84 - h) + " " + (200 + h * 0.9) + " " + (84 - h) + " 200 84", "lsv-field", k.A); b += path("M100 96 C" + (100 - h * 0.9) + " " + (96 + h) + " " + (200 + h * 0.9) + " " + (96 + h) + " 200 96", "lsv-field", k.A); });
      b += line(100, 90, 30, 90, "lsv-field") + line(270, 90, 200, 90, "lsv-field", k.A);
      return b + txt(150, 174, T("dışarıda N → S", "outside: N → S", "außen: N → S"), "lsv-sub", "middle");
    }) });

  add({ id: "wireField", subj: ["fizik"], head: /akımın manyetik|akım geçen tel|sağ el kural|magnetic effect of current|right-hand rule/,
    title: ["Akım geçen telin manyetik alanı", "Magnetic field around a current-carrying wire", "Magnetfeld eines stromdurchflossenen Leiters"],
    note: ["Düz telin çevresinde alan çizgileri tel merkezli çemberlerdir. Sağ el kuralı: başparmak akım yönünü gösterirse kıvrılan parmaklar alanın yönünü gösterir. B tele uzaklıkla azalır.", "Field lines are circles centred on a straight wire. Right-hand rule: thumb along the current, curled fingers show the field. B weakens with distance.", "Um einen geraden Leiter bilden die Feldlinien Kreise. Rechte-Hand-Regel: Daumen in Stromrichtung, Finger zeigen das Feld."],
    draw: () => svg(260, 180, T("Telin çevresinde çembersel alan", "Circular field around a wire", "Kreisförmiges Feld um den Leiter"), (k) => {
      let b = "";
      [26, 48, 70].forEach((r) => { b += '<ellipse cx="120" cy="100" rx="' + r * 1.4 + '" ry="' + r * 0.45 + '" class="lsv-field"/>' + path("M" + (120 + r * 1.4 - 1) + " " + (100 - 2) + " l1 4", "lsv-field", k.A); });
      b += line(120, 152, 120, 16, "lsv-wire", k.A);
      return b + txt(132, 26, "I", "lsv-t") + txt(250, 106, "B", "lsv-t", "end") + txt(130, 176, T("sağ el: başparmak I, parmaklar B", "right hand: thumb I, fingers B", "rechte Hand: Daumen I, Finger B"), "lsv-sub", "middle");
    }) });

  add({ id: "pendulum", subj: ["fizik"], head: /sarkaç|pendulum/,
    title: ["Basit sarkaç", "Simple pendulum", "Fadenpendel"],
    note: ["Küçük açılarda periyot yalnızca ip uzunluğuna ve yer çekimi ivmesine bağlıdır: T = 2π√(L/g). Kütle ve genlik periyodu değiştirmez.", "For small angles the period depends only on length and gravity: T = 2π√(L/g). Mass and amplitude do not change it.", "Bei kleinen Winkeln gilt T = 2π√(L/g); Masse und Amplitude spielen keine Rolle."],
    draw: () => svg(260, 190, T("Sarkacın ipi, açısı ve periyodu", "Pendulum length, angle and period", "Pendel: Länge, Winkel, Periode"), (k) => {
      const px = 110, py = 18, L = 130, a = 0.42, bx = px + L * Math.sin(a), by = py + L * Math.cos(a);
      let b = line(60, py, 160, py, "lsv-l") + line(px, py, px, py + L + 10, "lsv-dash") + line(px, py, bx, by, "lsv-l");
      b += path("M" + (px - L * Math.sin(a)) + " " + (py + L * Math.cos(a)) + " A" + L + " " + L + " 0 0 0 " + bx + " " + by, "lsv-dash");
      b += circ(bx, by, 11, "lsv-bob") + circ(px - L * Math.sin(a), py + L * Math.cos(a), 11, "lsv-ghost");
      b += path("M" + px + " " + (py + 40) + " A40 40 0 0 0 " + (px + 40 * Math.sin(a)) + " " + (py + 40 * Math.cos(a)), "lsv-thin");
      return b + txt(px + 9, py + 54, "θ", "lsv-t") + txt(px + L * Math.sin(a) / 2 + 10, py + L * Math.cos(a) / 2 + 4, "L", "lsv-t") + txt(px, py + L + 28, T("denge", "equilibrium", "Ruhelage"), "lsv-sub", "middle") +
        txt(254, 166, "T = 2π√(L/g)", "lsv-t", "end") + txt(254, 184, T("kütleden bağımsız", "independent of mass", "unabhängig von der Masse"), "lsv-sub", "end");
    }) });

  add({ id: "horizontal", subj: ["fizik"], head: /yatay atış|horizontal (launch|projectile)/,
    title: ["Yatay atış", "Horizontal launch", "Waagerechter Wurf"],
    note: ["Yatayda hız sabittir (vₓ = v₀); düşeyde cisim serbest düşer (vᵧ = g·t). Yörünge paraboldür; uçuş süresi yalnızca yüksekliğe bağlıdır.", "Horizontal speed stays constant (vₓ = v₀); vertically the body falls freely (vᵧ = g·t). The path is a parabola; flight time depends only on height.", "Horizontal bleibt vₓ = v₀; vertikal freier Fall (vᵧ = g·t). Die Bahn ist eine Parabel; die Flugzeit hängt nur von der Höhe ab."],
    draw: () => svg(300, 196, T("Yatay atışta hız bileşenleri", "Velocity components in a horizontal launch", "Geschwindigkeitskomponenten beim waagerechten Wurf"), (k) => {
      let b = rect(10, 40, 60, 140, "lsv-box", 0) + line(10, 180, 290, 180, "lsv-l");
      let d = "M70 40"; for (let i = 1; i <= 20; i++) { const t = i / 20; d += " L" + (70 + 200 * t).toFixed(1) + " " + (40 + 140 * t * t).toFixed(1); }
      b += path(d, "lsv-dash") + circ(70, 40, 6, "lsv-bob") + line(70, 40, 112, 40, "lsv-l", k.A);
      const x = 70 + 200 * 0.6, y = 40 + 140 * 0.36;
      b += circ(x, y, 6, "lsv-bob") + line(x, y, x + 42, y, "lsv-l", k.A) + line(x, y, x, y + 50, "lsv-l2", k.A) + line(x, y, x + 42, y + 50, "lsv-ray", k.A);
      return b + txt(92, 32, "v₀", "lsv-t", "middle") + txt(x + 46, y + 4, "vₓ = v₀", "lsv-t") + txt(x - 6, y + 48, "vᵧ = g·t", "lsv-t", "end") + txt(40, 112, "h", "lsv-t", "middle") +
        txt(150, 176 - 2, "", "lsv-sub") + txt(288, 192 - 4, T("menzil x = v₀·t", "range x = v₀·t", "Weite x = v₀·t"), "lsv-sub", "end");
    }) });

  add({ id: "oblique", subj: ["fizik"], head: /eğik atış|oblique|projectile motion|angled launch/,
    title: ["Eğik atış", "Projectile at an angle", "Schiefer Wurf"],
    note: ["İlk hız bileşenlerine ayrılır: vₓ = v₀·cos α sabit kalır, vᵧ = v₀·sin α yer çekimiyle azalır. Tepe noktasında vᵧ = 0'dır; yörünge simetrik bir paraboldür.", "Split the launch velocity: vₓ = v₀·cos α stays constant, vᵧ = v₀·sin α falls under gravity. At the top vᵧ = 0; the path is a symmetric parabola.", "vₓ = v₀·cos α bleibt konstant, vᵧ = v₀·sin α nimmt ab; im Scheitel ist vᵧ = 0."],
    draw: () => svg(300, 180, T("Eğik atışta yörünge ve bileşenler", "Path and components of a projectile", "Bahn und Komponenten beim schiefen Wurf"), (k) => {
      let d = "M20 160"; for (let i = 1; i <= 30; i++) { const t = i / 30; d += " L" + (20 + 260 * t).toFixed(1) + " " + (160 - 520 * t * (1 - t) * 0.5).toFixed(1); }
      let b = line(10, 160, 292, 160, "lsv-l") + path(d, "lsv-dash") + circ(20, 160, 5, "lsv-bob");
      b += line(20, 160, 72, 108, "lsv-ray", k.A) + line(20, 160, 72, 160, "lsv-l", k.A) + line(20, 160, 20, 108, "lsv-l2", k.A);
      b += circ(150, 95, 5, "lsv-bob") + line(150, 95, 196, 95, "lsv-l", k.A) + path("M40 160 A20 20 0 0 0 35 146", "lsv-thin");
      return b + txt(78, 104, "v₀", "lsv-t") + txt(46, 174, "vₓ", "lsv-t", "middle") + txt(14, 124, "vᵧ", "lsv-t", "end") + txt(44, 154, "α", "lsv-t") +
        txt(150, 84, T("tepe: vᵧ = 0", "top: vᵧ = 0", "Scheitel: vᵧ = 0"), "lsv-t", "middle") + txt(150, 176, T("menzil", "range", "Wurfweite"), "lsv-sub", "middle");
    }) });

  add({ id: "circular", subj: ["fizik"], head: /çembersel hareket|merkezcil|circular motion|centripetal/,
    title: ["Düzgün çembersel hareket", "Uniform circular motion", "Gleichförmige Kreisbewegung"],
    note: ["Hız vektörü her an çembere teğettir; büyüklüğü sabit olsa da yönü değişir. Bu değişimi merkeze yönelen merkezcil kuvvet sağlar: F = m·v²/r.", "The velocity is always tangent to the circle; its size is constant but its direction changes. A centre-pointing centripetal force causes this: F = m·v²/r.", "Die Geschwindigkeit ist stets tangential; die Zentripetalkraft zeigt zum Mittelpunkt: F = m·v²/r."],
    draw: () => svg(260, 190, T("Teğet hız ve merkezcil kuvvet", "Tangential velocity and centripetal force", "Bahngeschwindigkeit und Zentripetalkraft"), (k) => {
      const cx = 110, cy = 95, r = 70, a = -0.75, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      let b = circ(cx, cy, r, "lsv-orbit") + circ(cx, cy, 3, "lsv-dot") + line(cx, cy, x, y, "lsv-dash");
      // v çembere teğet (radyal yöne dik), F merkeze doğru
      const vx = Math.sin(a), vy = -Math.cos(a), fx = -Math.cos(a), fy = -Math.sin(a);
      b += circ(x, y, 8, "lsv-bob") + line(x, y, x + 52 * vx, y + 52 * vy, "lsv-ray", k.A) + line(x, y, x + 40 * fx, y + 40 * fy, "lsv-l2", k.A);
      return b + txt(x + 52 * vx - 12, y + 52 * vy - 4, "v", "lsv-t") + txt(x + 24 * fx + 10, y + 24 * fy + 14, "F", "lsv-t") + txt(cx + 24, cy - 2, "r", "lsv-t") +
        txt(250, 160, "F = m·v²/r", "lsv-t", "end") + txt(250, 178, T("F merkeze, v teğet", "F to centre, v tangent", "F zur Mitte, v tangential"), "lsv-sub", "end");
    }) });

  add({ id: "mitosis", subj: ["biyoloji"], head: /mitoz|mitosis/,
    title: ["Mitozun evreleri", "Stages of mitosis", "Phasen der Mitose"],
    note: ["Profazda kromozomlar belirginleşir, metafazda hücrenin ortasında dizilir, anafazda kardeş kromatitler kutuplara çekilir, telofazda iki yeni çekirdek oluşur ve sitoplazma bölünür.", "In prophase chromosomes condense, in metaphase they line up in the middle, in anaphase sister chromatids are pulled apart, and in telophase two nuclei form as the cytoplasm divides.", "Prophase: Chromosomen verdichten sich; Metaphase: Anordnung in der Mitte; Anaphase: Trennung der Chromatiden; Telophase: zwei Kerne, Zellteilung."],
    draw: () => svg(320, 150, T("Profaz, metafaz, anafaz, telofaz", "Prophase, metaphase, anaphase, telophase", "Pro-, Meta-, Ana-, Telophase"), () => {
      const X = (x, y, rot) => '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || 0) + ')"><path d="M-6 -7 L6 7 M6 -7 L-6 7" class="lsv-chr"/></g>';
      let b = circ(40, 62, 32, "lsv-cell") + X(30, 54, 10) + X(50, 66, -20) + X(38, 74, 40);
      b += circ(120, 62, 32, "lsv-cell") + line(120, 34, 120, 90, "lsv-dash") + X(120, 48) + X(120, 62) + X(120, 76) + path("M92 62 L120 48 M92 62 L120 76 M148 62 L120 48 M148 62 L120 76", "lsv-spindle");
      b += '<ellipse cx="200" cy="62" rx="38" ry="30" class="lsv-cell"/>' + path("M180 50 l6 6 M180 62 l6 0 M180 74 l6 -6 M220 50 l-6 6 M220 62 l-6 0 M220 74 l-6 -6", "lsv-chr");
      b += '<ellipse cx="282" cy="62" rx="34" ry="30" class="lsv-cell"/>' + line(282, 34, 282, 92, "lsv-l") + circ(266, 62, 11, "lsv-nuc") + circ(298, 62, 11, "lsv-nuc");
      return b + txt(40, 116, T("profaz", "prophase", "Prophase"), "lsv-t", "middle") + txt(120, 116, T("metafaz", "metaphase", "Metaphase"), "lsv-t", "middle") +
        txt(200, 116, T("anafaz", "anaphase", "Anaphase"), "lsv-t", "middle") + txt(282, 116, T("telofaz", "telophase", "Telophase"), "lsv-t", "middle") +
        txt(160, 140, T("sonuç: kromozom sayısı aynı iki hücre (2n → 2n)", "result: two cells with the same chromosome number (2n → 2n)", "Ergebnis: zwei Zellen mit gleicher Chromosomenzahl"), "lsv-sub", "middle");
    }) });

  add({ id: "neuron", subj: ["biyoloji"], head: /nöron|neuron|sinir hücresi/,
    title: ["Nöronun yapısı", "Structure of a neuron", "Aufbau eines Neurons"],
    note: ["Dendritler uyarıyı alır, hücre gövdesi işler, akson iletir. Miyelin kılıf iletimi hızlandırır; uyarı Ranvier boğumları arasında atlayarak akson uçlarına ulaşır.", "Dendrites receive signals, the cell body processes them and the axon carries them on. The myelin sheath speeds conduction as the impulse jumps between nodes of Ranvier.", "Dendriten empfangen, der Zellkörper verarbeitet, das Axon leitet weiter; die Myelinscheide beschleunigt die Leitung."],
    draw: () => svg(320, 150, T("Dendrit, hücre gövdesi, akson, miyelin", "Dendrites, cell body, axon, myelin", "Dendriten, Zellkörper, Axon, Myelin"), (k) => {
      let b = path("M54 70 L22 40 M54 70 L16 72 M54 70 L26 104 M30 46 L18 30 M22 100 L10 112 M24 72 L8 60", "lsv-dend");
      b += circ(62, 70, 22, "lsv-soma") + circ(64, 70, 8, "lsv-nuc") + line(84, 70, 262, 70, "lsv-axon");
      [100, 134, 168, 202, 236].forEach((x) => { b += rect(x, 61, 26, 18, "lsv-myelin", 9); });
      b += path("M262 70 L290 52 M262 70 L294 70 M262 70 L290 88", "lsv-dend") + circ(292, 52, 4, "lsv-dot") + circ(296, 70, 4, "lsv-dot") + circ(292, 88, 4, "lsv-dot");
      b += line(100, 112, 226, 112, "lsv-l", k.A);
      return b + txt(22, 22, T("dendrit", "dendrite", "Dendrit"), "lsv-t") + txt(62, 108 - 6, T("gövde", "cell body", "Zellkörper"), "lsv-sub", "middle") +
        txt(150, 50, T("miyelin kılıf", "myelin sheath", "Myelinscheide"), "lsv-t", "middle") + txt(232, 50, T("akson", "axon", "Axon"), "lsv-t", "middle") +
        txt(300, 108, T("akson ucu", "terminal", "Endknöpfchen"), "lsv-sub", "end") + txt(163, 130, T("uyarının yönü", "direction of the impulse", "Richtung des Impulses"), "lsv-sub", "middle");
    }) });

  add({ id: "dnaHelix", subj: ["biyoloji"], head: /çift sarmal|dna'?nın yapısı|nükleotit|nükleotid|double helix|nucleotide|structure of dna/,
    title: ["DNA'nın çift sarmal yapısı", "The DNA double helix", "Die DNA-Doppelhelix"],
    note: ["İki zincirin omurgası şeker ve fosfattan oluşur; bazlar ortada hidrojen bağlarıyla eşleşir: adenin–timin (A–T), guanin–sitozin (G–C).", "Each strand's backbone is sugar and phosphate; bases pair in the middle through hydrogen bonds: adenine–thymine (A–T), guanine–cytosine (G–C).", "Das Rückgrat besteht aus Zucker und Phosphat; die Basen paaren sich über Wasserstoffbrücken: A–T und G–C."],
    draw: () => svg(320, 150, T("A–T ve G–C baz eşleşmesi", "A–T and G–C base pairing", "Basenpaarung A–T und G–C"), () => {
      let s1 = "M20 75", s2 = "M20 75", rungs = "";
      const pairs = ["A", "G", "T", "C", "G", "A", "C", "T", "A", "G"];
      const comp = { A: "T", T: "A", G: "C", C: "G" }, col = { A: "#ef4444", T: "#f59e0b", G: "#22c55e", C: "#3b82f6" };
      for (let i = 0; i <= 60; i++) { const x = 20 + i * 4.6, ph = i / 60 * Math.PI * 4; s1 += " L" + x.toFixed(1) + " " + (75 + 42 * Math.sin(ph)).toFixed(1); s2 += " L" + x.toFixed(1) + " " + (75 - 42 * Math.sin(ph)).toFixed(1); }
      pairs.forEach((p, i) => { const x = 34 + i * 27, ph = (x - 20) / 276 * Math.PI * 4, y1 = 75 + 42 * Math.sin(ph), y2 = 75 - 42 * Math.sin(ph); if (Math.abs(y1 - y2) < 18) return;
        const m = (y1 + y2) / 2; rungs += '<line x1="' + x + '" y1="' + y1.toFixed(1) + '" x2="' + x + '" y2="' + m.toFixed(1) + '" stroke="' + col[p] + '" stroke-width="5"/><line x1="' + x + '" y1="' + m.toFixed(1) + '" x2="' + x + '" y2="' + y2.toFixed(1) + '" stroke="' + col[comp[p]] + '" stroke-width="5"/>';
        rungs += txt(x, Math.min(y1, y2) - 4, Math.min(y1, y2) === y1 ? p : comp[p], "lsv-sub", "middle"); });
      return rungs + path(s1, "lsv-backbone") + path(s2, "lsv-backbone2") + txt(160, 142, T("şeker–fosfat omurga · ortada hidrojen bağlı baz çiftleri", "sugar–phosphate backbone · hydrogen-bonded base pairs", "Zucker-Phosphat-Rückgrat · Basenpaare"), "lsv-sub", "middle");
    }) });

  add({ id: "heart", subj: ["biyoloji"], head: /dolaşım sistemi|dolaşım yolları|kalbin yapısı|^kalp|circulatory|structure of the heart/,
    title: ["Kalp ve büyük–küçük dolaşım", "The heart and the two circulations", "Herz und Kreisläufe"],
    note: ["Sağ karıncık kirli kanı akciğerlere (küçük dolaşım), sol karıncık temiz kanı vücuda (büyük dolaşım) pompalar. Çizim önden görünümdür: kalbin sağ tarafı çizimin solundadır.", "The right ventricle pumps deoxygenated blood to the lungs (pulmonary circuit); the left ventricle pumps oxygenated blood to the body (systemic circuit). Front view: the heart's right side appears on the left.", "Die rechte Kammer pumpt Blut zur Lunge, die linke in den Körper. Ansicht von vorn: die rechte Herzseite liegt links im Bild."],
    draw: () => svg(300, 190, T("Kalbin dört odası ve dolaşım yolları", "Four chambers and circulation paths", "Vier Herzkammern und Kreisläufe"), (k) => {
      let b = rect(70, 50, 70, 50, "lsv-blue", 12) + rect(150, 50, 70, 50, "lsv-red", 12) + rect(70, 106, 70, 64, "lsv-blue", 14) + rect(150, 106, 70, 64, "lsv-red", 14);
      b += txt(105, 74, T("sağ", "right", "rechter"), "lsv-on", "middle", 11) + txt(105, 88, T("kulakçık", "atrium", "Vorhof"), "lsv-on", "middle", 11) +
        txt(185, 74, T("sol", "left", "linker"), "lsv-on", "middle", 11) + txt(185, 88, T("kulakçık", "atrium", "Vorhof"), "lsv-on", "middle", 11) +
        txt(105, 136, T("sağ", "right", "rechte"), "lsv-on", "middle", 11) + txt(105, 150, T("karıncık", "ventricle", "Kammer"), "lsv-on", "middle", 11) +
        txt(185, 136, T("sol", "left", "linke"), "lsv-on", "middle", 11) + txt(185, 150, T("karıncık", "ventricle", "Kammer"), "lsv-on", "middle", 11);
      // sağ karıncık → akciğer (kirli kan), akciğer → sol kulakçık (temiz kan), sol karıncık → vücut
      b += path("M70 138 C30 128 34 34 104 26", "lsv-flowBlue", k.A) + path("M196 26 C246 30 250 58 222 70", "lsv-flowRed", k.A) + path("M220 150 L262 150", "lsv-flowRed", k.A);
      return b + txt(150, 18, T("akciğerler (küçük dolaşım)", "lungs (pulmonary)", "Lunge (Lungenkreislauf)"), "lsv-t", "middle") +
        txt(296, 140, T("vücut", "body", "Körper"), "lsv-t", "end") + txt(296, 170, T("(büyük dolaşım)", "(systemic)", "(Körperkreislauf)"), "lsv-sub", "end") +
        txt(8, 186, T("önden görünüm", "front view", "Ansicht von vorn"), "lsv-sub");
    }) });

  add({ id: "plantCell", subj: ["biyoloji"], head: /bitki hücre|hücre duvarı|kloroplast|plant cell|cell wall|chloroplast/,
    title: ["Bitki hücresi", "Plant cell", "Pflanzenzelle"],
    note: ["Hayvan hücresinden farklı olarak selülozdan hücre duvarı, fotosentez yapan kloroplastlar ve büyük bir merkezî koful bulunur.", "Unlike animal cells it has a cellulose cell wall, chloroplasts for photosynthesis and a large central vacuole.", "Anders als Tierzellen: Zellwand aus Cellulose, Chloroplasten und eine große Zentralvakuole."],
    draw: () => svg(300, 180, T("Hücre duvarı, koful, kloroplast, çekirdek", "Wall, vacuole, chloroplast, nucleus", "Zellwand, Vakuole, Chloroplast, Kern"), () => {
      let b = rect(20, 16, 170, 148, "lsv-wall", 10) + rect(28, 24, 154, 132, "lsv-membrane", 7) + rect(70, 48, 90, 80, "lsv-vacuole", 24) + circ(52, 132, 15, "lsv-nuc");
      [[44, 50], [168, 40], [166, 140], [100, 142], [44, 92]].forEach(([x, y]) => { b += '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="6" class="lsv-chloro"/>'; });
      const lab = (x1, y1, x2, y2, s) => line(x1, y1, x2, y2, "lsv-thin") + txt(x2 + 4, y2 + 4, s, "lsv-t");
      return b + lab(190, 24, 206, 24, T("hücre duvarı", "cell wall", "Zellwand")) + lab(182, 40, 206, 52, T("hücre zarı", "membrane", "Zellmembran")) +
        lab(160, 88, 206, 84, T("merkezî koful", "central vacuole", "Zentralvakuole")) + lab(177, 140, 206, 116, T("kloroplast", "chloroplast", "Chloroplast")) +
        lab(66, 134, 206, 148, T("çekirdek", "nucleus", "Zellkern"));
    }) });

  add({ id: "punnett", subj: ["biyoloji"], head: /mendel|punnett|monohibrit|çaprazlama|monohybrid/,
    title: ["Monohibrit çaprazlama (Aa × Aa)", "Monohybrid cross (Aa × Aa)", "Monohybride Kreuzung (Aa × Aa)"],
    note: ["İki heterozigot birey çaprazlandığında genotip oranı 1 AA : 2 Aa : 1 aa, fenotip oranı 3 baskın : 1 çekinik olur.", "Crossing two heterozygotes gives a genotype ratio of 1 AA : 2 Aa : 1 aa and a phenotype ratio of 3 dominant : 1 recessive.", "Kreuzt man zwei Heterozygote, ergibt sich 1 AA : 2 Aa : 1 aa und phänotypisch 3 : 1."],
    draw: () => svg(280, 180, T("Punnett karesi", "Punnett square", "Punnett-Quadrat"), () => {
      const cell = (x, y, s, dom) => rect(x, y, 56, 46, dom ? "lsv-dom" : "lsv-rec", 6) + txt(x + 28, y + 29, s, "lsv-t", "middle", 15);
      let b = txt(92, 26, "A", "lsv-t", "middle", 15) + txt(150, 26, "a", "lsv-t", "middle", 15) + txt(50, 64, "A", "lsv-t", "middle", 15) + txt(50, 112, "a", "lsv-t", "middle", 15);
      b += cell(64, 36, "AA", 1) + cell(122, 36, "Aa", 1) + cell(64, 86, "Aa", 1) + cell(122, 86, "aa", 0);
      return b + txt(121, 152, T("genotip 1 : 2 : 1", "genotype 1 : 2 : 1", "Genotyp 1 : 2 : 1"), "lsv-t", "middle") + txt(121, 170, T("fenotip 3 baskın : 1 çekinik", "phenotype 3 dominant : 1 recessive", "Phänotyp 3 : 1"), "lsv-sub", "middle") +
        txt(200, 64, T("♂ gametler →", "♂ gametes →", "♂ Gameten →"), "lsv-sub") + txt(200, 82, T("♀ gametler ↓", "♀ gametes ↓", "♀ Gameten ↓"), "lsv-sub");
    }) });

  /* ---------- eşleştirme ---------- */
  const low = (s) => String(s || "").replace(/\$[^$]*\$/g, " ").replace(/\s+/g, " ").trim().toLocaleLowerCase("tr");
  const fits = (d, subject) => !d.subj || d.subj.includes(subject);
  function figure(d, label) {
    const title = label ? label : T(...d.title);
    return '<figure class="lsv-fig" data-lsv="' + d.id + '"><div class="lsv-art">' + d.draw() + '</div><figcaption><span class="lsv-kicker">' +
      esc(T("Görsel", "Visual", "Abbildung")) + "</span><b>" + esc(title) + "</b><span>" + esc(T(...d.note)) + "</span></figcaption></figure>";
  }
  const isHeading = (n) => /^H[1-6]$/.test(n.tagName);   // Markdown başlık düzeylerini kaydırır (# → h3)
  /** Kökün doğrudan çocuğu olan sarmalayıcı (tablo bir kaydırma kabı içinde olabilir) */
  const topOf = (root, el) => { while (el && el.parentElement !== root) el = el.parentElement; return el; };

  function enhance(view, subject) {
    if (!SUBJECTS.has(subject)) return 0;
    const root = view && view.querySelector(".lesson__section--reading .lesson__body");
    if (!root || root.dataset.lsv) return 0;
    root.dataset.lsv = "1";
    const used = new Set(), MAX = 8;
    let count = 0;

    // 1) Kuram tabloları: satırların ilk hücresi bir modele denk geliyorsa modeller sırayla tablonun altına çizilir.
    root.querySelectorAll("table").forEach((table) => {
      if (count >= MAX) return;
      const found = [];
      table.querySelectorAll("tbody tr").forEach((tr) => {
        const cell = tr.cells[0]; if (!cell) return;
        const name = low(cell.textContent), d = D.find((x) => x.row && fits(x, subject) && !used.has(x.id) && !found.some((f) => f.d === x) && x.row.test(name));
        if (d) found.push({ d, label: cell.textContent.trim() });
      });
      if (found.length < 2) return;
      found.forEach((f) => used.add(f.d.id));
      const strip = document.createElement("div");
      strip.className = "lsv-strip";
      strip.setAttribute("role", "group");
      strip.setAttribute("aria-label", T("Tablodaki modellerin görselleri", "Visuals for the models in the table", "Abbildungen zu den Modellen der Tabelle"));
      strip.innerHTML = found.map((f) => {
        const name = f.label.replace(/\s*\(.*?\)\s*/g, " ").trim(), title = T(...f.d.title);
        return figure(f.d, low(title).includes(low(name)) ? title : name + " · " + title);
      }).join("");
      const anchor = topOf(root, table);
      if (anchor) { anchor.after(strip); count++; }
    });

    // 2) Bölümler: başlıktan bir sonraki başlığa kadar olan içerik + başlıkla eşleşen görsel yan yana.
    const kids = Array.from(root.children);
    for (let i = 0; i < kids.length && count < MAX; i++) {
      const h = kids[i];
      if (!isHeading(h)) continue;
      const head = low(h.textContent);
      const d = D.find((x) => x.head && fits(x, subject) && !used.has(x.id) && x.head.test(head));
      if (!d) continue;
      const body = [];
      for (let j = i + 1; j < kids.length && !isHeading(kids[j]); j++) body.push(kids[j]);
      if (!body.length || body.some((n) => n.classList && n.classList.contains("lsv-strip"))) continue;
      used.add(d.id); count++;
      const pair = document.createElement("div");
      pair.className = "lsv-pair" + (body.some((n) => n.tagName === "TABLE" || (n.querySelector && n.querySelector("table"))) ? " lsv-pair--wide" : "");
      const text = document.createElement("div");
      text.className = "lsv-pair__text";
      h.after(pair);
      body.forEach((n) => text.appendChild(n));
      pair.appendChild(text);
      pair.insertAdjacentHTML("beforeend", figure(d));
    }
    return count;
  }

  /** Geliştirici aracı: hangi bölümler hangi görselle eşleşiyor — App.sectionVisuals.coverage() */
  function coverage() {
    const out = [];
    Object.entries(App.data.content || {}).forEach(([key, units]) => {
      const subject = key.split("/")[1];
      if (!SUBJECTS.has(subject)) return;
      units.forEach((u) => u.outcomes.forEach((o) => {
        const md = App.L(o.content && o.content.anlatim);
        String(md || "").split("\n").forEach((lineText) => {
          const m = /^#{1,4}\s+(.+)$/.exec(lineText); if (!m) return;
          const d = D.find((x) => x.head && fits(x, subject) && x.head.test(low(m[1])));
          if (d) out.push(key + "/" + u.id + "/" + o.id + " · " + m[1].slice(0, 50) + " → " + d.id);
        });
      }));
    });
    return out;
  }

  const drawing = (id) => { const d = D.find((x) => x.id === id); return d ? d.draw() : ""; };
  App.sectionVisuals = { enhance, drawing, coverage, ids: () => D.map((d) => d.id) };
})();
