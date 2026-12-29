/* Türkiye katmanları, okuma ipuçları ve kaynak kataloğu. */
(function () {
  const { esc } = App.utils;
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  const natural = ["Natural Earth 5.1.2", "https://www.naturalearthdata.com/"];
  const noaa = ["NOAA NCEI · ETOPO 2022", "https://www.ncei.noaa.gov/products/etopo-global-relief-model"];
  const census = ["TÜİK · ADNKS 2024", "https://nvi.gov.tr/kurumlar/nvi.gov.tr/IcSite/konya/haberler2025/2024_Iller_Listesi.pdf"];
  const censusDetail = [census, ["İl alanları (km²)", "https://en.wikipedia.org/wiki/Provinces_of_Turkey"]];
  const height = ["#71b981", "#a9c576", "#d4cb83", "#d6ac68", "#ad7954", "#815a46"];
  const depth = ["#82c8e2", "#519fc5", "#377ba8", "#275986", "#173e69"];
  const grades = ["#d8edb2", "#9dcc79", "#e0c76e", "#d88755", "#ac4550"];
  const density = ["#cbece4", "#80d0c4", "#35aeaa", "#287f91", "#584592", "#8a316e"];
  const bands = [50, 100, 200, 400, 1000];
  const contourDensity = ["#328ca0", "#168488", "#24785a", "#9c7528", "#ae5529", "#a22f31", "#75223a"];
  const topo = ["#577448", "#64522e", "#8c5836", "#783a29", "#632a20", "#542018", "#3d1817", "#291013"];
  const table = (colors, values) => colors.map((color, i) => [color, values[i]]);
  const elevationLegend = table(height, ["< 250 m", "250–499 m", "500–999 m", "1.000–1.499 m", "1.500–2.499 m", "≥ 2.500 m"]);
  const flow = [[6, 5084], [34, 4415], [7, 3887], [35, 2168], [70, 1813]];
  const dot = "#087d92";
  const layer = (title, description, options = {}) => ({ title, description, ...options });
  const layers = {
    siyasi: layer(["Siyasi · Türkiye ve komşuları", "Political · Türkiye and neighbours", "Politisch · Türkei und Nachbarn"],
      ["Ülkelerin sınırlarını, komşuları ve başkenti karşılaştır.", "Compare country boundaries, neighbours and the capital.", "Vergleiche Staatsgrenzen, Nachbarn und Hauptstadt."],
      { sources: [natural], legend: [["#4aaeaa", () => T("Türkiye", "Türkiye", "Türkei")], ["#cb5265", () => T("Başkent", "Capital", "Hauptstadt")]] }),
    fiziki: layer(["Fiziki · yükselti", "Physical · elevation", "Physisch · Höhenstufen"],
      ["Renkler yükselti aralıklarını gösterir. Seçili dağlara dokunarak zirveleri incele.", "Colours show elevation bands. Select a peak to inspect it.", "Farben zeigen Höhenstufen. Wähle einen Gipfel aus."],
      { raster: "yukselti", sources: [noaa, natural], legend: elevationLegend }),
    topografya: layer(["Topoğrafya · izohips", "Topographic · contours", "Topografisch · Höhenlinien"],
      ["Eş yükselti eğrileri 500 m aralıklıdır. Eğrilerin sıklaştığı yerlerde eğim artar. Ulusal ölçekte genelleştirilmiştir.", "Contours are 500 m apart vertically. Closer lines indicate steeper terrain. Generalized at national scale.", "Höhenlinien im Abstand von 500 m. Engere Linien zeigen steileres Gelände. Für die Landesübersicht generalisiert."],
      { raster: "izohips", sources: [noaa, natural], legend: table(topo, ["500 m", "1.000 m", "1.500 m", "2.000 m", "2.500 m", "3.000 m", "3.500 m", "4.000 m"]) }),
    dilsiz: layer(["Dilsiz · il sınırları", "Blank · provincial boundaries", "Stumm · Provinzgrenzen"],
      ["Yer adları ve plaka etiketleri gizli. İl sınırlarından hareketle yerleri hatırlamaya çalış.", "Place names and plate codes are hidden. Use boundaries to recall places.", "Ortsnamen und Kennzeichen sind ausgeblendet. Nutze die Grenzen zur Orientierung."], { sources: [natural] }),
    "dilsiz-fiziki": layer(["Dilsiz · fiziki", "Blank · physical", "Stumm · physisch"],
      ["Yükselti renkleriyle dağları, ovaları ve platoları adlarını görmeden ayırt et.", "Identify mountains, plains and plateaus using elevation colours.", "Erkenne Gebirge, Ebenen und Hochflächen an den Höhenfarben."],
      { raster: "yukselti", sources: [noaa, natural], legend: elevationLegend }),
    "dilsiz-siyasi": layer(["Dilsiz · ülke sınırları", "Blank · country boundaries", "Stumm · Staatsgrenzen"],
      ["Komşu ülkelerin ve Türkiye'nin sınırlarını yer adları olmadan incele.", "Study Türkiye and its neighbours without place names.", "Betrachte die Türkei und ihre Nachbarn ohne Ortsnamen."], { sources: [natural] }),
    koordinat: layer(["Konum · paralel ve meridyen", "Location · latitude and longitude", "Lage · Breiten- und Längengrade"],
      ["Yatay çizgiler paralel, dikey çizgiler meridyendir. Noktalar yaklaşık il konumlarını gösterir.", "Horizontal lines show latitude and vertical lines show longitude. Points indicate approximate provincial locations.", "Waagerechte Linien zeigen Breitenkreise, senkrechte Meridiane. Punkte zeigen ungefähre Provinzlagen."], { sources: [natural] }),
    uydu: layer(["Uydu · doğal renk", "Satellite · natural colour", "Satellit · Naturfarben"],
      ["NASA Blue Marble bileşik görüntüsü. Tarihsel görünümde kıyı çizgisini ve yeryüzü desenlerini incele.", "NASA Blue Marble historical composite. Examine the coastline and surface patterns.", "Historisches NASA-Blue-Marble-Komposit. Betrachte Küsten und Oberflächenmuster."],
      { raster: "uydu", sources: [["NASA · Blue Marble", "https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/"]] }),
    batimetri: layer(["Deniz derinliği · batimetri", "Seafloor depth · bathymetry", "Meerestiefe · Bathymetrie"],
      ["Koyu mavi daha derin deniz tabanını gösterir. Kıyıya yakın değişimler ulusal ölçekte genelleştirilmiştir.", "Darker blue represents deeper seafloor. Coastal variation is generalized at national scale.", "Dunkleres Blau zeigt tieferen Meeresboden. Küstennahe Details sind generalisiert."],
      { raster: "batimetri", sources: [noaa, natural], legend: table(depth, ["0–199 m", "200–999 m", "1.000–1.999 m", "2.000–3.499 m", "≥ 3.500 m"]) }),
    egim: layer(["Eğim · arazi", "Terrain slope", "Geländeneigung"],
      ["Yükselti modelinden hesaplanan yaklaşık eğim derecesi. Koyu tonlar daha dik alanları gösterir.", "Approximate slope in degrees derived from the elevation grid. Darker tones indicate steeper terrain.", "Ungefähre Neigung in Grad aus dem Höhenmodell. Dunklere Farben zeigen steileres Gelände."],
      { raster: "egim", sources: [noaa], legend: table(grades, ["0–<2°", "2–<5°", "5–<10°", "10–<20°", "≥ 20°"]) }),
    "nufus-yogunlugu": layer(["Nüfus yoğunluğu · koroplet", "Population density · choropleth", "Bevölkerungsdichte · Choroplethenkarte"],
      ["2024 nüfusunun il alanına bölünmesiyle hesaplandı. Renk, ilin kilometrekareye düşen nüfus sınıfını gösterir.", "2024 population divided by provincial area. Colour encodes the people-per-km² class.", "Bevölkerung 2024 geteilt durch die Provinzfläche. Farben zeigen Dichteklassen je km²."],
      { sources: censusDetail, legend: table(density, ["< 50", "50–<100", "100–<200", "200–<400", "400–<1.000", "≥ 1.000"].map(x => x + " / km²")) }),
    "nufus-oransal": layer(["İl nüfusu · oransal sembol", "Provincial population · proportional symbols", "Provinzbevölkerung · proportionale Symbole"],
      ["Dairenin alanı 2024 nüfusuyla orantılıdır. Daireler yaklaşık il konumlarına yerleştirilmiştir.", "Circle area is proportional to 2024 population. Circles are positioned near their provinces.", "Die Kreisfläche entspricht proportional der Bevölkerung 2024. Kreise liegen nahe den Provinzen."], { sources: [census], circles: true }),
    "nufus-kartogram": layer(["İl nüfusu · kartogram", "Provincial population · cartogram", "Provinzbevölkerung · Kartogramm"],
      ["Dorling kartogramında il alanı nüfusla orantılı bir daireyle temsil edilir. Daireler çakışmamak için yer değiştirir.", "In a Dorling cartogram, province area is replaced by a population-scaled circle. Circles move to avoid overlap.", "Im Dorling-Kartogramm ersetzen bevölkerungsproportionale Kreise die Provinzflächen. Die Kreise weichen einander aus."], { sources: [census], circles: true }),
    "nufus-izoplet": layer(["Nüfus yoğunluğu · izoplet", "Population density · isopleth", "Bevölkerungsdichte · Isoplethen"],
      ["İl ortalamaları arasındaki eş yoğunluk çizgileri uzaklığa göre hesaplanmış bir modeldir. İl içi ölçüm içermez.", "Equal-density lines are modelled between provincial averages by distance weighting. No sub-provincial measurements are used.", "Dichtelinien werden aus Provinzmitteln abstandsgewichtet modelliert. Innerprovinzielle Messwerte fehlen."],
      { raster: "izoplet", sources: censusDetail, legend: table(contourDensity, ["25", "50", "100", "250", "500", "1.000", "2.000"].map(x => x + " / km²")) }),
    goc: layer(["Konya'dan iç göç · akış", "Out-migration from Konya · flow map", "Abwanderung aus Konya · Flusskarte"],
      ["2024'te Konya'dan en çok göç alan beş ili gösterir. Okun yönü varış ilini, kalınlığı göç eden kişi sayısını temsil eder.", "The five main destinations from Konya in 2024. Arrow direction identifies the destination and thickness encodes the count.", "Die fünf wichtigsten Ziele aus Konya 2024. Richtung zeigt das Ziel, Dicke die Zahl der Personen."],
      { sources: [["Konya Ticaret Odası · TÜİK 2024", "https://www.kto.org.tr/d/file/konya_ekonomi_raporu_2024.pdf"]], legend: [["#b15c2f", () => T("Kalın ok = daha çok kişi", "Wider arrow = more people", "Breiterer Pfeil = mehr Personen")]] }),
    karayolu: layer(["Karayolları", "Road network", "Straßennetz"],
      ["Açık veri setindeki seçili yollar ve ana güzergâhlar. Ağ ulusal ölçekte genelleştirilmiştir.", "Selected roads and major routes from open data. Generalized at national scale.", "Ausgewählte Straßen und Hauptverbindungen aus offenen Daten. Für die Landesübersicht generalisiert."],
      { network: "roads", color: "#bd7936", sources: [natural] }),
    demiryolu: layer(["Demiryolları", "Rail network", "Eisenbahnnetz"],
      ["Açık veri setindeki demiryolu çizgileri. Hatlar, sefer veya işletme durumundan bağımsız gösterilir.", "Rail lines from open data. Lines are shown independently of current service.", "Bahnlinien aus offenen Daten. Die Darstellung ist unabhängig vom aktuellen Betrieb."],
      { network: "railroads", color: "#8e68bf", sources: [natural] }),
    havalimani: layer(["Havalimanları · noktalama", "Airports · dot map", "Flughäfen · Punktkarte"],
      ["Her nokta veri setinde tarifeli hizmeti olan bir havalimanını gösterir. Noktaya dokunarak adını ve kodunu gör.", "Each dot marks a scheduled-service airport in the dataset. Select it to see its name and code.", "Jeder Punkt markiert einen Flughafen mit Linienverkehr im Datensatz. Wähle ihn für Name und Code aus."],
      { points: "airports", color: dot, sources: [["OurAirports · Public Domain", "https://ourairports.com/data/"]] }),
    liman: layer(["Başlıca limanlar · noktalama", "Selected ports · dot map", "Ausgewählte Häfen · Punktkarte"],
      ["Her nokta açık veri setinden seçilmiş bir limanı gösterir. Noktanın boyutu taşıma hacmini göstermez.", "Each dot marks a selected port from open data. Dot size does not encode cargo volume.", "Jeder Punkt markiert einen ausgewählten Hafen. Die Punktgröße gibt kein Frachtvolumen an."],
      { points: "ports", color: "#4679bb", sources: [natural] })
  };

  const groups = [
    [["Genel haritalar", "Reference maps", "Übersichtskarten"],
      [["", ["iller", "siyasi", "fiziki", "topografya", "dilsiz", "dilsiz-siyasi", "dilsiz-fiziki", "koordinat", "uydu"]]]],
    [["Tematik haritalar", "Thematic maps", "Thematische Karten"], [
      [["Doğal sistemler", "Natural systems", "Naturräume"], ["bolgeler", "iklim", "daglar", "egim", "akarsu", "goller", "batimetri"]],
      [["Nüfus ve göç", "Population and migration", "Bevölkerung und Migration"], ["nufus-yogunlugu", "nufus-oransal", "nufus-kartogram", "nufus-izoplet", "goc"]],
      [["Ulaşım", "Transport", "Verkehr"], ["karayolu", "demiryolu", "havalimani", "liman"]],
      [["Ekonomik faaliyetler", "Economic activity", "Wirtschaft"], ["tarim", "maden"]]
    ]]
  ];
  const titles = {
    iller: ["İdari · 81 il", "Administrative · 81 provinces", "Verwaltung · 81 Provinzen"],
    iklim: ["İklim sınıfları · korokromatik", "Climate classes · chorochromatic", "Klimaklassen · chorochromatisch"],
    bolgeler: ["Coğrafi bölgeler (il grupları)", "Geographic regions (province groups)", "Geografische Regionen (Provinzgruppen)"]
  };

  function selectors(active, layerList) {
    const byId = new Map(layerList.map(def => [def.id, def]));
    const options = ids => ids.map(id => '<option value="' + id + '"' + (id === active ? " selected" : "") + ">" +
      esc(titles[id] ? T(...titles[id]) : byId.get(id).label()) + "</option>").join("");
    return '<div class="mp-atlas-pickers">' + groups.map(([title, sections]) => {
      const selected = sections.some(([, ids]) => ids.includes(active));
      return '<label><span>' + esc(T(...title)) + '</span><select data-map-picker><option value="" disabled' +
        (selected ? "" : " selected") + '>' + esc(T("Harita seç", "Select a map", "Karte wählen")) + "</option>" +
        sections.map(([section, ids]) => section ? '<optgroup label="' + esc(T(...section)) + '">' + options(ids) + "</optgroup>" : options(ids)).join("") +
        "</select></label>";
    }).join("") +
    '<a class="btn mp-atlas-sources" href="#/atlas/tr/kaynaklar">' + App.icon("book") +
    esc(T("Kurum haritaları", "Institutional maps", "Karten der Fachstellen")) + "</a></div>";
  }

  function catalog(view) {
    const name = T("Türkiye · kurum haritaları", "Türkiye · institutional maps", "Türkei · Karten der Fachstellen");
    App.setTitle(name);
    view.innerHTML = '<div class="page mp-page"><div class="page-head"><div><h1>' + esc(name) + '</h1><p>' +
      esc(T("Ayrıntılı ve güncel katmanlar kurumun kendi sitesinde açılır. Bu bağlantılar internet gerektirir.",
        "Detailed and current layers open on the source website. These links require internet access.",
        "Detaillierte und aktuelle Ebenen öffnen sich auf der Quellwebsite. Diese Links benötigen Internet.")) +
      '</p></div><div class="page-head__actions"><a class="btn" href="#/atlas/tr">' +
      esc(T("Türkiye atlasına dön", "Back to Türkiye atlas", "Zurück zum Türkei-Atlas")) + '</a></div></div>' +
      App.data.atlasSourcesTR.map(({title, maps}) => '<section class="card mp-atlas-catalog"><h2>' + esc(T(...title)) +
        '</h2><ul>' + maps.map(([label, agency, url]) => '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span lang="tr">' + esc(label) + '</span><small>' + esc(agency) + "</small></a></li>").join("") + "</ul></section>").join("") + "</div>";
  }


  function landClip({svg, map, el}) {
    const clip = el("clipPath", {id: "atlas-tr-land"}, el("defs", {}, svg));
    map.prov.forEach(p => el("path", {d: p.d}, clip));
    return "url(#atlas-tr-land)";
  }

  function annotation({map, el, svg}) {
    const g = el("g", {class: "mp-atlas-annotation", "aria-hidden": "true"}, svg);
    el("path", {d: "M26 53V26M20 33L26 26L32 33"}, g);
    el("text", {x: 26, y: 20, "text-anchor": "middle"}, g).textContent = T("K", "N", "N");
    const bar = 200 * map.proj[2] / (111.195 * Math.cos(39 * Math.PI / 180));
    const y = map.h - 24;
    el("path", {d: "M22 " + (y - 5) + "V" + y + "h" + bar + "v-5"}, g);
    el("text", {x: 22, y: y + 14}, g).textContent = "≈ 200 km";
  }

  function population() {
    return App.data.mapTR.prov.map(p => {
      const [n, area] = App.data.iller[p.n];
      return {p, n, density: n / area, x: p.c[0], y: p.c[1], r: 8 * Math.sqrt(n / 1e6)};
    });
  }

  function separate(circles) {
    // Dorling: elle düzenlenmiş konumlar yerine komşu daireleri az miktarda ayır.
    for (let pass = 0; pass < 72; pass++) {
      circles.forEach((a, i) => {
        for (let j = i + 1; j < circles.length; j++) {
          const b = circles[j], dx = b.x - a.x, dy = b.y - a.y;
          const distance = Math.hypot(dx, dy);
          const overlap = a.r + b.r + 1.8 - distance;
          if (overlap <= 0) continue;
          const push = overlap / 2;
          const vx = distance ? push * dx / distance : push;
          const vy = distance ? push * dy / distance : 0;
          a.x -= vx; a.y -= vy; b.x += vx; b.y += vy;
        }
      });
    }
  }

  function draw(ctx, id) {
    const {svg, map, gp, back, ov, lab, el, ptr, line} = ctx;
    const def = layers[id];
    if (!def) return;
    svg.dataset.atlasLayer = id;
    const paths = gp.querySelectorAll(".mp-p");
    const text = (x, y, textValue, cls = "mp-atlas-label") => {
      el("text", {x, y, class: cls}, lab).textContent = textValue;
    };
    const mark = (x, y, k, color, r = 5) => el("circle", {cx: x, cy: y, r, fill: color, "data-k": k, class: "mp-atlas-dot"}, ov);
    const unclipped = ["uydu", "batimetri"].includes(def.raster);
    if (def.raster || def.network) {
      const clip = unclipped ? null : landClip(ctx);
      const group = el("g", {"clip-path": clip, class: "mp-atlas-layer"}, back);
      if (id === "topografya" || id === "nufus-izoplet") {
        map.prov.forEach(p => el("path", {d: p.d, fill: "#e7e6d7"}, group));
      }
      if (def.raster) {
        el("image", {href: "assets/atlas-tr/" + def.raster + ".webp", width: map.w, height: map.h, preserveAspectRatio: "none"}, group);
        if (id !== "batimetri") paths.forEach(path => path.classList.add("mp-atlas-translucent"));
        if (id === "fiziki" || id === "dilsiz-fiziki" || id === "topografya") {
          const rivers = map.rivers.map(r => r.d).concat(App.data.mapInfo.RIVERS_X.map(r => line(r.pts, ptr)));
          el("path", {d: rivers.join(""), class: "mp-river"}, ov);
        }
      } else {
        const network = el("g", {"clip-path": clip}, ov);
        el("path", {d: App.data.atlasTransportTR[def.network], stroke: def.color, class: "mp-atlas-network"}, network);
      }
    }
    if (id === "siyasi") {
      paths.forEach(path => path.classList.add("mp-atlas-country"));
      const neighbours = [
        ["Yunanistan", 25.93, 41.18], ["Bulgaristan", 27.05, 42.02], ["Gürcistan", 43.1, 41.85],
        ["Ermenistan", 44.48, 40.55], ["Azerbaycan", 44.52, 39.29], ["İran", 44.41, 38.2], ["Irak", 43.45, 36.5], ["Suriye", 38.6, 36.15]
      ];
      neighbours.forEach(([name, lon, lat]) => text(...ptr(lon, lat), App.i18n.data(name), "mp-nb-l"));
      const [x, y] = ptr(32.86, 39.93);
      mark(x, y, "capital", "#cb5265", 6);
      text(x, y - 13, "Ankara");
    } else if (id === "fiziki") {
      App.data.mapInfo.MOUNTAINS.forEach(([name, lon, lat, , type]) => {
        const [x, y] = ptr(lon, lat);
        el("path", {d: "M" + x + " " + (y - 5) + "l5 9h-10Z", "data-k": "peak:" + name,
          class: "mp-mk mp-mk--mt" + (type === "volkanik" ? " is-volc" : "")}, ov);
      });
    } else if (id === "topografya" || id === "koordinat" || def.network) {
      if (id === "koordinat") {
        for (let lon = 26; lon <= 44; lon += 2) {
          const [x] = ptr(lon, 40);
          el("path", {d: "M" + x + " 0V" + map.h, class: "mp-atlas-gridline"}, ov);
          text(x, map.h - 7, lon + "°E");
        }
        for (let lat = 36; lat <= 42; lat++) {
          const [, y] = ptr(30, lat);
          el("path", {d: "M0 " + y + "H" + map.w, class: "mp-atlas-gridline"}, ov);
          text(map.w - 20, y - 6, lat + "°N");
        }
      }
      map.prov.filter(p => id === "koordinat" || [1,6,7,16,21,25,34,35,38,42,55,61,65].includes(p.n)).forEach(p => {
        mark(...p.c, "p" + p.n, dot, 3.5);
        if (id !== "koordinat" || [6,34,35,65].includes(p.n)) text(p.c[0], p.c[1] - 7, p.name);
      });
    } else if (id === "nufus-yogunlugu") {
      const byProvince = new Map(population().map(row => ["p" + row.p.n, row.density]));
      paths.forEach(path => {
        const value = byProvince.get(path.dataset.k);
        const bin = bands.findIndex(upper => value < upper);
        path.style.setProperty("--atlas-fill", density[bin < 0 ? bands.length : bin]);
        path.classList.add("mp-atlas-density");
      });
    } else if (def.circles) {
      const circles = population().sort((a, b) => b.n - a.n);
      if (id === "nufus-kartogram") {
        separate(circles);
        paths.forEach(path => path.classList.add("mp-atlas-cartogram-base"));
      }
      circles.forEach(({p, x, y, r, n}) => {
        mark(x, y, "p" + p.n, "#0c8197", r).classList.add("mp-atlas-pop");
        if (n >= 2e6) text(x, y - r - 6, p.name);
      });
    } else if (id === "goc") {
      const start = map.prov[41].c; // Konya (42)
      const marker = el("marker", {id: "atlas-flow-head", viewBox: "0 0 10 10", markerWidth: 3, markerHeight: 3, refX: 8, refY: 5, orient: "auto"}, el("defs", {}, svg));
      el("path", {d: "M0 0L10 5L0 10Z", fill: "#b15c2f"}, marker);
      flow.forEach(([n, people]) => {
        const end = map.prov[n - 1].c;
        const mid = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2 - 24];
        el("path", {d: "M" + start.join(" ") + "Q" + mid.join(" ") + " " + end.join(" "),
          fill: "none", stroke: "#b15c2f", "stroke-width": 8 * people / flow[0][1],
          "marker-end": "url(#atlas-flow-head)", "data-k": "p" + n, class: "mp-atlas-flow"}, ov);
        text(end[0], end[1] - 12, map.prov[n - 1].name);
      });
      text(start[0], start[1] + 16, "Konya");
    } else if (def.points) {
      App.data.atlasTransportTR[def.points].forEach(([code, , lon, lat]) => mark(...ptr(lon, lat), "a:" + code, def.color));
    }
    annotation(ctx);
  }

  const format = n => new Intl.NumberFormat(T("tr-TR", "en-GB", "de-DE"), {maximumFractionDigits: 2}).format(n);
  function items(id) {
    const def = layers[id];
    if (!def) return [];
    const map = App.data.mapTR;
    if (id === "siyasi") return [{k: "capital", name: "Ankara", sub: T("Türkiye'nin başkenti", "Capital of Türkiye", "Hauptstadt der Türkei")}];
    if (id === "fiziki") return App.data.mapInfo.MOUNTAINS.map(([name, , , metres, type, description]) => (
      {k: "peak:" + name, name: App.i18n.data(name), sub: format(metres) + " m · " + App.i18n.data(type), info: App.i18n.data(description)}
    ));
    if (def.circles || id === "nufus-yogunlugu" || id === "nufus-izoplet") {
      return population().map(({p, n, density}) => ({
        k: "p" + p.n, name: p.name, sub: format(n) + T(" kişi · 2024", " people · 2024", " Einwohner · 2024"),
        info: format(density) + T(" kişi/km² · il ortalaması", " people/km² · provincial average", " Einwohner/km² · Provinzmittel")
      }));
    }
    if (id === "goc") return flow.map(([n, people]) => ({
      k: "p" + n, name: "Konya → " + map.prov[n - 1].name, sub: format(people) + T(" kişi · 2024", " people · 2024", " Personen · 2024")
    }));
    if (def.points) return App.data.atlasTransportTR[def.points].map(([code, name, lon, lat]) => ({
      k: "a:" + code, name, sub: def.points === "airports" ? code : T("Liman", "Port", "Hafen"),
      info: format(lat) + "°N, " + format(lon) + "°E"
    }));
    if (id === "koordinat" || id === "topografya" || def.network) return map.prov.map(p => ({
      k: "p" + p.n, name: p.name, sub: format(map.proj[1] - p.c[1] / map.proj[3]) + "°N, " +
        format(map.proj[0] + p.c[0] / map.proj[2]) + "°E"
    }));
    return [];
  }

  function guide(id) {
    const def = layers[id];
    if (!def) return "";
    const legend = def.legend || (def.points || def.network ? [[def.color, () => T(...def.title)]] : []);
    return '<div class="card mp-legend mp-atlas-guide"><h3>' + esc(T("Haritayı oku", "Read the map", "Karte lesen")) + "</h3><p>" +
      esc(T(...def.description)) + "</p>" +
      (legend.length ? '<div class="mp-atlas-legend">' + legend.map(([color, label]) =>
        '<div class="mp-legend__r"><i class="mp-sw" style="background:' + esc(color) + '"></i>' +
        esc(typeof label === "function" ? label() : label) + "</div>").join("") + "</div>" : "") +
      (def.circles ? '<div class="mp-atlas-circle-key"><i></i><span>' +
        esc(T("1 milyon kişi", "1 million people", "1 Million Einwohner")) + "</span></div>" : "") +
      '<p class="mp-atlas-credit">' + def.sources.map(([name, url]) => '<a href="' + esc(url) +
        '" target="_blank" rel="noopener noreferrer">' + esc(name) + "</a>").join(" · ") + "</p></div>";
  }

  App.turkiyeAtlas = {layers, selectors, catalog, draw, items, guide};
})();

