(function () {
  const { esc } = App.utils;
  const { L } = App;
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  const curves = {
    "9/matematik/t2/k2": {
      formula: "y=|x|", domain: [-4, 4, -1, 5], fn: x => Math.abs(x), points: [-3, 0, 3],
      note: ["−3 ve 3 için y değerlerini karşılaştır. Kırılma noktası x = 0'dır.",
        "Compare the heights at −3 and 3. The corner is at x = 0.",
        "Vergleiche die Höhen bei −3 und 3. Der Knick liegt bei x = 0."]
    },
    "10/matematik/t4/k1": {
      formula: "y=x^2-4", domain: [-3, 3, -5, 6], fn: x => x * x - 4, points: [-2, 0, 2],
      note: ["x eksenindeki iki kesişim fonksiyonun kökleridir. En alttaki işaret tepe noktasını gösterir.",
        "The two x-axis crossings are the roots. The lowest dot marks the vertex.",
        "Die beiden Schnittpunkte mit der x-Achse sind die Nullstellen. Der tiefste Punkt ist der Scheitel."]
    },
    "12/matematik/u1/k1": {
      formula: "y=2^x", domain: [-3, 3, -1, 9], fn: x => Math.pow(2, x), points: [0, 1, 2, 3],
      note: ["x her 1 arttığında yükseklik iki katına çıkar. İşaretli noktaların yüksekliklerini karşılaştır.",
        "For each increase of 1 in x, the height doubles. Compare the marked points.",
        "Bei jedem Schritt um 1 in x verdoppelt sich die Höhe. Vergleiche die markierten Punkte."]
    },
    "12/matematik/u1/k2": {
      formula: "y=\\log_2 x", domain: [0, 8, -4, 4], start: 0.125, fn: x => Math.log2(x), points: [0.5, 1, 2, 4, 8],
      note: ["x = 1 için y = 0 olur. x iki katına çıktığında grafik 1 birim yükselir.",
        "At x = 1, y = 0. Each doubling of x raises the graph by 1.",
        "Bei x = 1 ist y = 0. Jede Verdopplung von x hebt den Graphen um 1."]
    }
  };

  function curveEvidence(model) {
    const [minX, maxX, minY, maxY] = model.domain;
    const xAt = x => 36 + (x - minX) * 428 / (maxX - minX);
    const yAt = y => 270 - (y - minY) * 242 / (maxY - minY);
    const vertices = Array.from({ length: 161 }, (_, i) => {
      const x = (model.start ?? minX) + (maxX - (model.start ?? minX)) * i / 160;
      return xAt(x).toFixed(1) + "," + yAt(model.fn(x)).toFixed(1);
    }).join(" ");
    const grid = [];
    for (let x = minX; x <= maxX; x++) {
      grid.push('<path d="M' + xAt(x) + ' 28V270"/>');
    }
    for (let y = minY; y <= maxY; y++) {
      grid.push('<path d="M36 ' + yAt(y) + 'H464"/>');
    }
    const points = model.points.map(x => {
      const y = model.fn(x);
      return '<circle class="lv-end is-filled" cx="' + xAt(x) + '" cy="' + yAt(y) + '" r="5"/>' +
        '<text x="' + (xAt(x) + (x === maxX ? -10 : 10)) + '" y="' + (yAt(y) - 9) + '" text-anchor="' +
        (x === maxX ? "end" : "start") + '">(' + x + ', ' + y + ')</text>';
    }).join("");
    return '<figure class="lv-figure"><div class="lv-stage"><svg class="lv-interval" viewBox="0 0 500 300" role="img" aria-label="' +
      esc(T("İşaretli noktalarla fonksiyon grafiği", "Function graph with marked points", "Funktionsgraph mit markierten Punkten")) +
      '"><g class="lv-grid">' + grid.join("") + '</g><path class="lv-axis" d="M36 ' + yAt(0) +
      'H464 M' + xAt(0) + ' 28V270"/><text x="472" y="' + (yAt(0) + 5) + '">x</text><text x="' + xAt(0) +
      '" y="20">y</text><polyline class="lv-range" fill="none" points="' + vertices + '"/>' + points +
      '</svg></div><figcaption><div class="md">' + App.markdown.render("$$" + model.formula + "$$") +
      '</div><p>' + esc(T(...model.note)) + "</p></figcaption></figure>";
  }

  function textbookEvidence(key, entry) {
    if (!entry) return null;
    const { book, topic } = entry;
    const selection = App.data.lessonBookFigures[key];
    const image = topic.figure;
    const file = selection
      ? "assets/lesson-figures/9-" + topic.source + "/p-" + selection[0] + ".webp"
      : image?.kind === "isolated-textbook-figure" && image.src;
    if (!file) return null;
    const source = book.sources[topic.source];
    const page = selection ? selection[0] : image.page;
    return {
      title: selection ? selection[1] : topic.heading,
      files: [[file, selection ? selection[1] : topic.heading]],
      note: topic.review,
      credit: "MEB · " + source.title + (source.isbn ? " · ISBN " + source.isbn : "") + " · PDF " + page
    };
  }

  const caption = (title, note) => '<b>' + esc(title) + "</b>" + (note ? "<p>" + esc(note) + "</p>" : "");

  function imageEvidence(evidence) {
    const credits = evidence.url
      ? '<a href="' + esc(evidence.url) + '" target="_blank" rel="noopener noreferrer">' + esc(evidence.credit) + "</a>"
      : esc(evidence.credit);
    return '<figure class="lv-figure" lang="tr"><div class="lv-images' +
      (evidence.files.length > 1 ? " lv-images--pair" : "") + '">' +
      evidence.files.map(([src, alt]) =>
        '<button class="lv-image" type="button" data-lv-image="' + esc(src) + '" data-lv-title="' + esc(alt) + '">' +
        '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">' +
        '<span>' + esc(evidence.files.length > 1 ? alt : T("Büyüt", "Enlarge", "Vergrößern")) + "</span></button>"
      ).join("") + "</div><figcaption>" + caption(evidence.title, evidence.note) +
      '<small class="lv-credit">' + credits + "</small></figcaption></figure>";
  }

  function describe(key, outcome, subject, bookEntry) {
    const publicEvidence = App.data.lessonEvidence[key];
    if (publicEvidence) return { html: imageEvidence(publicEvidence), kind: "archive" };
    const curve = curves[key];
    if (curve) return { html: curveEvidence(curve), kind: "model" };
    const book = textbookEvidence(key, bookEntry);
    if (book) return { html: imageEvidence(book), kind: "textbook" };
    const model = App.gorsel?.modelFor(outcome, subject);
    return model ? {
      html: '<figure class="lv-figure"><div class="lv-stage">' + model.svg + "</div><figcaption>" +
        caption(model.title, model.note) +
        (model.source ? '<a class="lv-credit" href="' + esc(model.source) + '" target="_blank" rel="noopener noreferrer">' +
          esc(T("Çizimin kaynağı", "Diagram source", "Quelle des Diagramms")) + "</a>" : "") +
        "</figcaption></figure>",
      kind: "model"
    } : null;
  }

  function bind(view) {
    const panel = view.querySelector("[data-lesson-visual]");
    if (!panel) return () => {};
    let viewer = null;
    function open(event) {
      const button = event.target.closest("[data-lv-image]");
      if (!button) return;
      viewer = App.ui.modal({
        title: button.dataset.lvTitle,
        body: '<div class="lv-enlarged"><img src="' + esc(button.dataset.lvImage) + '" alt="' + esc(button.dataset.lvTitle) + '"></div>',
        onClose: () => { viewer = null; }
      });
    }
    panel.addEventListener("click", open);
    return () => {
      panel.removeEventListener("click", open);
      viewer?.close();
    };
  }

  App.lessonVisuals = { describe, bind };
})();
