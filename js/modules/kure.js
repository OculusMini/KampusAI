/* =========================================================
   kure.js — 3B Dünya Küresi (v1.28)   #/kure

   Coğrafya ve tarih için elle çevrilen küre. Katmanlar:
     • ülkeler ve başkentler (dokun → ülke kartı: başkent, nüfus, kıta, yerel güneş saati)
     • paralel–meridyen ağı, Ekvator, dönenceler, kutup daireleri, başlangıç meridyeni
     • matematik iklim kuşakları  • teorik saat dilimleri (15°)
     • levha sınırları (PB2002: uzaklaşan / yakınlaşan / dönüşüm) ve levha adları
     • büyük depremler ve volkanlar   • tarih olayları (yıl kaydırıcısıyla)
     • Güneş: tarihe ve saate göre aydınlanma, gün–gece çizgisi, dik ışınların düştüğü enlem
   lab3d altyapısıyla çizilir: hologram ve el ile kontrol aynen çalışır.
   Veri (js/data/kure.js) yalnızca küre açılınca yüklenir.
   ========================================================= */
(function () {
  if (!App.lab3d) return;
  const { esc } = App.utils;
  // Türkçe veri metninin seçili dildeki karşılığı (js/data/ceviri-*.js)
  const D = (s, ns) => (App.i18n && App.i18n.data ? App.i18n.data(s, ns) : s);
  const T = (tr, en, de) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en,de) : (App.i18n.lang === "en" ? en : tr)));
  const LOC = () => (App.i18n && App.i18n.locale) || "tr-TR";
  const num = (v, d) => Number(v).toLocaleString(LOC(), { minimumFractionDigits: d, maximumFractionDigits: d });
  const yearTxt = (y) => (y < 0 ? T("MÖ " + -y, -y + " BC", -y + " v. Chr.") : String(y));
  const quakeName = (n) => T(n + " depremi", D(n) + " earthquake", "Erdbeben " + D(n));
  const R = 2;                               // küre yarıçapı (sahne birimi)
  const TILT = 23.44;                        // eksen eğikliği (23°27')
  let earthImage = null, pageEpoch = 0;
  const POI = [[31.1347,29.9778,'Gize Piramitleri','Giza Plateau','https://web.astronomicalheritage.net/index.php/show-entity?identity=24'],[0,0,'Ekvator · başlangıç meridyeni','Equator · prime meridian'],[0,90,'Kuzey Kutbu','North Pole'],[0,-90,'Güney Kutbu','South Pole'],[30,23.44,'Yengeç Dönencesi','Tropic of Cancer'],[30,-23.44,'Oğlak Dönencesi','Tropic of Capricorn']];
  function bigTexture() {
    const memory = navigator.deviceMemory, mobile = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || innerWidth < 768;
    if (App.prefs.get('lab3dQuality','auto') === 'low' || App.performance?.isLite?.()) return false;
    return mobile ? !!memory && memory >= 6 : !(memory && memory <= 4);
  }
  function loadEarth() {
    if (earthImage) return Promise.resolve();
    return new Promise(resolve => {
      const image = new Image(), compact = 'assets/globe/earth-nasa-2048.webp';
      image.onload = () => { earthImage = image; resolve(); };
      image.onerror = () => { if (!image.src.endsWith(compact)) image.src = compact; else resolve(); };
      // Yüksek ayrıntılı doku (4096) güçlü telefonlarda da kullanılır; az bellekli/akıcı modda 2048 kalır.
      const preferCompact = !bigTexture();
      image.src = preferCompact ? compact : 'assets/globe/earth-nasa-4096.webp';
    });
  }

  /* ---------- konum dönüşümleri: sahnedeki SphereGeometry'nin uv'siyle aynı ---------- */
  function vec(THREE, lon, lat, r) {
    const u = (lon + 180) / 360, v = (90 - lat) / 180, rr = r || R;
    return new THREE.Vector3(-rr * Math.cos(2 * Math.PI * u) * Math.sin(Math.PI * v), rr * Math.cos(Math.PI * v), rr * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * v));
  }
  const lonOfU = (u) => u * 360 - 180, latOfV = (v) => v * 180 - 90;

  /* ---------- yüzey gölgelendiricisi ----------
     • Güneş katmanı kapalıyken: kameraya yakın yumuşak ışık (küre her yönden okunur), hafif kenar kararması
     • Güneş açıkken: alacakaranlık kuşağıyla yumuşak gün–gece geçişi, gece yüzü koyu lacivert
     • Okyanus maskesi dokunun renginden çıkarılır → yalnızca denizlerde güneş parıltısı; kenarda atmosfer saçılması */
  const EARTH_VS = "varying vec2 vUv; varying vec3 vN; varying vec3 vW;\nvoid main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }";
  const EARTH_FS = "uniform sampler2D map; uniform vec3 uSun; uniform float uSunOn; varying vec2 vUv; varying vec3 vN; varying vec3 vW;\n" +
    "void main(){\n" +
    " vec3 c = texture2D(map, vUv).rgb; vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);\n" +
    " vec3 l = uSunOn > 0.5 ? normalize(uSun) : normalize(v + vec3(-0.35, 0.45, 0.0));\n" +
    " float ndl = dot(n, l), ndv = max(dot(n, v), 0.0);\n" +
    " float ocean = smoothstep(0.03, 0.14, c.b - max(c.r, c.g * 0.92));\n" +
    " float spec = pow(max(dot(n, normalize(l + v)), 0.0), 70.0) * ocean;\n" +
    " float fres = pow(1.0 - ndv, 3.0);\n" +
    " vec3 col;\n" +
    " if (uSunOn > 0.5) {\n" +
    "  float day = smoothstep(-0.10, 0.16, ndl);\n" +
    "  vec3 lit = c * (0.22 + 1.0 * max(ndl, 0.0)) + vec3(1.0, 0.96, 0.86) * spec * 0.6;\n" +
    "  vec3 night = c * 0.08 + vec3(0.008, 0.016, 0.045);\n" +
    "  col = mix(night, lit, day) + vec3(1.0, 0.45, 0.16) * 0.10 * exp(-ndl * ndl * 60.0);\n" +
    "  col += vec3(0.32, 0.58, 1.0) * fres * 0.45 * smoothstep(-0.25, 0.3, ndl);\n" +
    " } else {\n" +
    "  col = c * (0.58 + 0.5 * max(ndl, 0.0)) * (0.88 + 0.12 * ndv) + vec3(0.9, 0.95, 1.0) * spec * 0.22;\n" +
    "  col += vec3(0.32, 0.58, 1.0) * fres * 0.38;\n" +
    " }\n" +
    " gl_FragColor = vec4(col, 1.0);\n" +
    "}";

  /* ---------- sabit veriler ---------- */
  // Büyük depremler: [boylam, enlem, yıl, büyüklük (Mw), ad] — merkez üsleri yaklaşık
  const QUAKES = [
    [29.97, 40.76, 1999, 7.6, "Gölcük (İzmit)"], [37.03, 37.17, 2023, 7.8, "Kahramanmaraş (Pazarcık)"], [39.5, 39.8, 1939, 7.8, "Erzincan"],
    [26.79, 37.9, 2020, 7.0, "İzmir (Sisam açıkları)"], [142.37, 38.3, 2011, 9.1, "Tōhoku (Japonya)"], [95.98, 3.3, 2004, 9.1, "Sumatra–Andaman (Endonezya)"],
    [-73.05, -38.24, 1960, 9.5, "Valdivia (Şili)"], [-147.65, 61.02, 1964, 9.2, "Alaska (ABD)"], [-72.53, 18.46, 2010, 7.0, "Haiti"],
    [84.73, 28.23, 2015, 7.8, "Gorkha (Nepal)"], [-122.55, 37.75, 1906, 7.9, "San Francisco (ABD)"], [103.4, 31.0, 2008, 7.9, "Wenchuan (Çin)"]
  ];
  // Volkanlar: [boylam, enlem, ad, durum]
  const VOLC = [
    [15.0, 37.75, "Etna (İtalya)", "etkin"], [14.43, 40.82, "Vezüv (İtalya)", "etkin"], [138.73, 35.36, "Fuji (Japonya)", "etkin"],
    [-155.29, 19.41, "Kilauea (Hawaii)", "etkin"], [105.42, -6.1, "Krakatau (Endonezya)", "etkin"], [-122.18, 46.2, "St. Helens (ABD)", "etkin"],
    [-19.62, 63.63, "Eyjafjallajökull (İzlanda)", "etkin"], [35.45, 38.53, "Erciyes (Kayseri)", "sönmüş"], [42.23, 38.65, "Nemrut (Bitlis)", "uykuda"],
    [44.3, 39.7, "Ağrı Dağı", "sönmüş"], [37.35, -3.07, "Kilimanjaro (Tanzanya)", "uykuda"], [-98.62, 19.02, "Popocatépetl (Meksika)", "etkin"]
  ];
  // PB2002 adım sınıfları → üç ana tür
  const PBT = [["Okyanus ortası sırtı (uzaklaşan)", "#ff6b4a", "div"], ["Okyanusal dönüşüm fayı", "#ffd166", "tr"], ["Dalma-batma (yakınlaşan)", "#4cc9f0", "con"],
    ["Kıtasal yarık (uzaklaşan)", "#ff6b4a", "div"], ["Kıtasal dönüşüm fayı", "#ffd166", "tr"], ["Kıta–kıta çarpışması (yakınlaşan)", "#4cc9f0", "con"], ["Okyanus–kıta yakınlaşması", "#4cc9f0", "con"]];
  const LAYERS = [
    ["satellite", ["NASA yüzey dokusu", "NASA surface texture"], true], ["poi", ["Önemli noktalar", "Points of interest"], true],
    ["ulke", ["Ülkeler", "Countries"], true], ["baskent", ["Başkentler", "Capitals"], true], ["ag", ["Paralel ve meridyenler", "Graticule"], true],
    ["iklim", ["Matematik iklim kuşakları", "Climate belts"], false], ["saat", ["Saat dilimleri", "Time zones"], false],
    ["levha", ["Levha sınırları", "Plate boundaries"], false], ["deprem", ["Büyük depremler", "Major earthquakes"], false], ["volkan", ["Volkanlar", "Volcanoes"], false],
    ["tarih", ["Tarih olayları", "History events"], false], ["gunes", ["Güneş: gündüz–gece", "Sun: day–night"], false]
  ];

  /* ---------- dokunun çizimi (eşdikdörtgen, 2048×1024) ---------- */
  function drawTexture(cv, L, light) {
    const G = App.data.globe, W = cv.width, H = cv.height, x = cv.getContext("2d"), s = W / 2048;   // çizgi ve yazılar doku çözünürlüğüyle ölçeklenir (keskin kalır)
    const px = (lon) => ((lon + 180) / 360) * W, py = (lat) => ((90 - lat) / 180) * H;
    x.fillStyle = "#1d4f7a"; x.fillRect(0, 0, W, H);
    // okyanus derinlik izlenimi
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,.08)"); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,255,255,.08)"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    if (L.satellite && earthImage) x.drawImage(earthImage, 0, 0, W, H);
    if (L.iklim) {
      const band = (a, b, col) => { x.fillStyle = col; x.fillRect(0, py(b), W, py(a) - py(b)); };
      band(-TILT, TILT, "rgba(255,120,60,.30)"); band(TILT, 90 - TILT, "rgba(120,220,120,.22)"); band(-(90 - TILT), -TILT, "rgba(120,220,120,.22)");
      band(90 - TILT, 90, "rgba(160,210,255,.38)"); band(-90, -(90 - TILT), "rgba(160,210,255,.38)");
    }
    if (L.saat) { for (let i = 0; i < 24; i++) { if (i % 2) continue; x.fillStyle = "rgba(255,255,255,.07)"; x.fillRect(px(-187.5 + i * 15), 0, (15 / 360) * W, H); } }
    // kara
    const landCol = L.iklim ? "rgba(222,206,160,.92)" : "#c9b98b";
    G.countries.forEach((c) => {
      x.beginPath();
      c.r.forEach((rg) => { let prev = null; rg.forEach(([lo, la], i) => { if (i === 0 || (prev != null && Math.abs(lo - prev) > 180)) x.moveTo(px(lo), py(la)); else x.lineTo(px(lo), py(la)); prev = lo; }); x.closePath(); });
      x.fillStyle = L.satellite && earthImage ? (c.id === "TUR" ? "rgba(255,150,70,.25)" : "rgba(255,255,255,.015)") : c.id === "TUR" ? "#e08a5a" : landCol; x.fill();
      if (L.ulke) { x.strokeStyle = L.satellite && earthImage ? "rgba(255,235,180,.75)" : "rgba(60,40,20,.55)"; x.lineWidth = W / 2048; x.stroke(); }
    });
    // ağ ve özel paraleller
    if (L.ag) {
      x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 1.1 * s;
      for (let lo = -180; lo <= 180; lo += 15) { x.beginPath(); x.moveTo(px(lo), 0); x.lineTo(px(lo), H); x.stroke(); }
      for (let la = -75; la <= 75; la += 15) { x.beginPath(); x.moveTo(0, py(la)); x.lineTo(W, py(la)); x.stroke(); }
      const line = (la, col, dash) => { x.save(); x.strokeStyle = col; x.lineWidth = 2.6 * s; x.setLineDash((dash || []).map((d) => d * s)); x.beginPath(); x.moveTo(0, py(la)); x.lineTo(W, py(la)); x.stroke(); x.restore(); };
      line(0, "#ff5a5a"); line(TILT, "#ffb347", [14, 8]); line(-TILT, "#ffb347", [14, 8]); line(90 - TILT, "#8fd3ff", [6, 6]); line(-(90 - TILT), "#8fd3ff", [6, 6]);
      x.save(); x.strokeStyle = "#ffe066"; x.lineWidth = 2.6 * s; x.beginPath(); x.moveTo(px(0), 0); x.lineTo(px(0), H); x.stroke(); x.restore();
    }
    if (L.saat) { x.save(); x.strokeStyle = "rgba(255,255,255,.55)"; x.setLineDash([4 * s, 6 * s]); x.lineWidth = 1.5 * s; for (let i = 0; i <= 24; i++) { const lo = -187.5 + i * 15; x.beginPath(); x.moveTo(px(lo), 0); x.lineTo(px(lo), H); x.stroke(); } x.restore();
      x.fillStyle = "#fff"; x.font = "600 " + Math.round(22 * s) + "px system-ui, sans-serif"; x.textAlign = "center"; for (let k = -12; k <= 12; k++) { const lo = k * 15; x.fillText((k >= 0 ? "+" : "") + k, px(lo), py(70)); x.fillText((k >= 0 ? "+" : "") + k, px(lo), py(-62)); } }
    if (L.levha) {
      G.pb.forEach(([c, , flat]) => { x.strokeStyle = PBT[c][1]; x.lineWidth = 3 * s; x.beginPath(); for (let i = 0; i < flat.length; i += 2) { const lo = flat[i], la = flat[i + 1]; if (i === 0 || Math.abs(lo - flat[i - 2]) > 180) x.moveTo(px(lo), py(la)); else x.lineTo(px(lo), py(la)); } x.stroke(); });
      // levha adları dokunun içine yazılır (ayrı etiket nesnesi yok → daha az çizim çağrısı, arka yüzde görünmez)
      x.save(); x.font = "700 " + Math.round(26 * s) + "px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
      G.plates.forEach(([lo, la, tr]) => { const n = D(tr), sx = 1 / Math.max(0.35, Math.cos((la * Math.PI) / 180)); x.save(); x.translate(px(lo), py(la)); x.scale(sx, 1);
        x.lineWidth = 6 * s; x.strokeStyle = "rgba(10,20,40,.75)"; x.strokeText(n, 0, 0); x.fillStyle = "#ffffff"; x.fillText(n, 0, 0); x.restore(); });
      x.restore();
    }
  }

  /* ---------- 3B sahne ---------- */
  App.lab3d.def("kure", {
    // Kutuplar da görülebilsin; yüzeye yaklaştıkça döndürme yavaşlar (rotRef = küre yarıçapı).
    view: { r: 6.6, th: 0.4, ph: 1.25, target: [0, 0, 0], limits: { rMin: R * 1.12, rMax: 16, phMin: 0.06, phMax: Math.PI - 0.06, panMax: R * 0.75, rotRef: R } },
    build(S) {
      const THREE = S.THREE, o = S.o; S.hideFloor();
      o.globe = S.group(); o.globe.rotation.y = -0.6;
      o.cv = document.createElement("canvas"); o.cv.width = Math.min(S.renderer.capabilities.maxTextureSize, bigTexture() && S.q !== 'low' ? 4096 : 2048); o.cv.height = o.cv.width / 2;
      // Doku ham sRGB değerleriyle örneklenir; gölgelendirici çıktıyı doğrudan yazar (WebGL1/2'de aynı renk).
      o.tex = new THREE.CanvasTexture(o.cv); o.tex.encoding = THREE.LinearEncoding; o.tex.anisotropy = Math.min(16, S.renderer.capabilities.getMaxAnisotropy());
      o.mat = new THREE.ShaderMaterial({ uniforms: { map: { value: o.tex }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uSunOn: { value: 0 } }, vertexShader: EARTH_VS, fragmentShader: EARTH_FS });
      const seg = S.mobile || S.q === "low" ? [72, 48] : [160, 112];
      o.geoHi = new THREE.SphereGeometry(R, seg[0], seg[1]); o.geoLo = new THREE.SphereGeometry(R, 40, 28);
      o.ball = new THREE.Mesh(o.geoHi, o.mat); o.globe.add(o.ball);
      o.ball.userData.keep = [o.geoLo, o.geoHi];   // uzaktan bakarken ayrıntılı küre de bellekten bırakılsın
      // atmosfer halesi
      o.atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 48, 32), new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.0); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 v; void main(){float rim=pow(1.0-abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(mix(vec3(0.28,0.62,1.0),vec3(0.62,0.82,1.0),rim)*rim,rim*0.85);}'})); o.globe.add(o.atmo);
      // eksen
      const ax = S.cyl(0.015, 0.015, R * 2.5, 0xcfd6e0, o.globe, 8); ax.castShadow = false;
      o.marks = S.group(o.globe); o.key = "";
      o.sun = new THREE.DirectionalLight(0xffffff, 0); S.scene.add(o.sun);
      o.sunDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })); o.sunDot.visible = false; o.globe.add(o.sunDot);
      o.lights = S.scene.children.filter((c) => c.isLight && c !== o.sun);
      o.hl = null;
    },
    update(S, p, t) {
      const o = S.o, THREE = S.THREE; p = p || {};
      const L = p.L || {};
      if (!App.data.globe) return;
      const key = JSON.stringify(L) + "|" + App.i18n.lang;
      if (key !== o.key) { o.key = key; drawTexture(o.cv, L); o.tex.needsUpdate = true; buildMarks(S, L, p); o.yKey = null; }
      if (L.tarih && p.year !== o.yKey) { o.yKey = p.year; buildEvents(S, p.year); }
      const dtk = Math.max(0, Math.min(0.1, (t || 0) - (o.lastT == null ? (t || 0) : o.lastT))); o.lastT = t || 0;   // kare hızından bağımsız dönme
      if (p.spin && !p.drag) o.globe.rotation.y += 0.15 * dtk;
      if (p.focus) {
        // noktanın yerel açısı α; y ekseninde θ kadar döndürünce açısı α+θ olur → kameranın açısına (th) getir
        const f = p.focus, v = vec(THREE, f.lon, f.lat, 1), a = Math.atan2(v.x, v.z);
        let d = (S.cam.th - a) - o.globe.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); const kf = 1 - Math.pow(0.88, Math.max(1, dtk * 60)); o.globe.rotation.y += d * kf;
        const ph = Math.max(0.35, Math.min(2.8, Math.PI / 2 - (f.lat * Math.PI) / 180)); S.cam.ph += (ph - S.cam.ph) * kf;
        if (Math.abs(d) < 0.002 && Math.abs(ph - S.cam.ph) < 0.002) p.focus = null;
      }
      // Ayrıntı düzeyi (LOD): uzaktan bakarken daha az üçgenli küre
      const far = S.cam.r > 8.5; if (o.lodFar !== far) { o.lodFar = far; o.ball.geometry = far ? o.geoLo : o.geoHi; }
      // Güneş: alt-güneş noktası (dik ışın) → yönlü ışık
      if (L.gunes) {
        const doy = p.doy || 172, hr = p.hour == null ? 12 : p.hour;
        const dec = -TILT * Math.cos((2 * Math.PI * (doy + 10)) / 365), slon = -15 * (hr - 12);
        const d = vec(THREE, slon, dec, 1).applyEuler(o.globe.rotation);
        o.sun.position.copy(d.multiplyScalar(10)); o.sun.intensity = 2.2;
        o.lights.forEach((l) => { if (l.userData.i0 == null) l.userData.i0 = l.intensity; l.intensity = l.userData.i0 * 0.12; });
        o.sunDot.visible = true; o.sunDot.position.copy(vec(THREE, slon, dec, R * 1.01));
        o.sunInfo = { dec, slon };
        o.mat.uniforms.uSun.value.copy(d).normalize(); o.mat.uniforms.uSunOn.value = 1;
      } else {
        o.sun.intensity = 0; o.sunDot.visible = false; o.sunInfo = null; o.mat.uniforms.uSunOn.value = 0;
        o.lights.forEach((l) => { if (l.userData.i0 != null) l.intensity = l.userData.i0; });
      }
      // seçili işaret nabzı
      if (o.hl) { const a = performance.now() - (o.hlT || 0), k = a < 2400 ? 1 + 0.3 * Math.sin(a / 180) : 1; o.hl.scale.setScalar(k); }
      S.orbit({});
    },
    // Sayfadan çıkınca büyük çizim tuvali hemen bırakılır (telefonda bellek sızıntısı olmasın).
    dispose(S) { const o = S.o; if (o.cv) { o.cv.width = 0; o.cv.height = 0; } o.cv = null; o.labels = null; },
    pointer(S, type, nx, ny) {
      if (type !== "down") return false;
      const o = S.o, rc = S.ray(nx, ny);
      const surface = rc.intersectObject(o.ball, false)[0];
      const mk = rc.intersectObjects(o.marks.children, true).find((h) => { const u = h.object.userData; return u.info || (u.infos && h.instanceId != null && u.infos[h.instanceId]); });
      if (mk && (!surface || mk.distance <= surface.distance + 0.07)) { const u = mk.object.userData; o.pick = { kind: "mark", info: u.info || u.infos[mk.instanceId] }; return false; }
      const hit = surface;
      o.pick = hit && hit.uv ? { kind: "geo", lon: lonOfU(hit.uv.x), lat: latOfV(hit.uv.y) } : null;
      return false;
    }
  });

  /* İşaretler: aynı türden işaretler tek bir örneklenmiş (instanced) nesnede → her tür tek çizim çağrısı.
     Seçim: ışın, örnek numarasını (instanceId) verir; bilgiler userData.infos dizisindedir. */
  function disposeObj(m) { if (m.geometry) m.geometry.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); }
  function clearMarks(o, tag) { o.marks.children.slice().forEach((m) => { if (!tag || m.userData.tag === tag) { o.marks.remove(m); disposeObj(m); } }); }
  function dot(S, lon, lat, col, size, info, tag, h) {
    const m = new S.THREE.Mesh(new S.THREE.SphereGeometry(size || 0.035, 10, 8), new S.THREE.MeshBasicMaterial({ color: col }));
    m.position.copy(vec(S.THREE, lon, lat, R * (1 + (h || 0.006)))); m.userData = { info, tag, count: 1 }; S.o.marks.add(m); return m;
  }
  /** items: [{ lon, lat, size, color?, info, h? }] → tek InstancedMesh */
  function instanced(S, items, geo, mat, tag, orient) {
    const THREE = S.THREE; if (!items.length) { geo.dispose(); mat.dispose(); return null; }
    const im = new THREE.InstancedMesh(geo, mat, items.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    items.forEach((it, i) => {
      const pos = vec(THREE, it.lon, it.lat, R * (1 + (it.h || 0.006)));
      if (orient) Q.setFromUnitVectors(UP, pos.clone().normalize()); else Q.identity();
      SC.setScalar(it.size || 1); M4.compose(pos, Q, SC); im.setMatrixAt(i, M4);
      if (it.color != null) im.setColorAt(i, C.set(it.color));
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere && im.computeBoundingSphere();
    im.userData = { tag, infos: items.map((it) => it.info), count: items.length };
    S.o.marks.add(im); return im;
  }
  function buildMarks(S, L) {
    const o = S.o, G = App.data.globe, THREE = S.THREE; clearMarks(o); o.hl = null;
    const ball = (seg) => new THREE.SphereGeometry(1, seg || 10, Math.round((seg || 10) * 0.8));
    if (L.poi) instanced(S, POI.map(([lon,lat,tr,en,url]) => ({lon,lat,size:0.035,info:{t:T(tr,en),s:T('Yaklaşık konum · eğitim işaretçisi','Approximate location · educational marker'),lon,lat,url}})), ball(12), new THREE.MeshBasicMaterial({color:0x6cffa6}), 'poi');
    if (L.baskent) instanced(S, G.caps.map(([lo, la, n, id]) => { const c = G.countries.find((x) => x.id === id); return { lon: lo, lat: la, size: 0.022, info: { t: D(n, "baskent"), s: T("Başkent", "Capital") + (c ? " · " + D(c.n) : ""), lon: lo, lat: la } }; }),
      ball(8), new THREE.MeshBasicMaterial({ color: 0xffffff }), "cap");
    if (L.deprem) instanced(S, QUAKES.map(([lo, la, y, mw, n]) => ({ lon: lo, lat: la, h: 0.01, size: 0.02 + (mw - 6.5) * 0.025, info: { t: quakeName(n), s: y + " · Mw " + num(mw, 1), lon: lo, lat: la, q: true } })),
      ball(12), new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.85 }), "eq");
    if (L.volkan) instanced(S, VOLC.map(([lo, la, n, st]) => ({ lon: lo, lat: la, h: 0.02, size: 1, color: st === "etkin" ? 0xff8c1a : 0xb08060, info: { t: D(n), s: T("Volkan · ", "Volcano · ", "Vulkan · ") + D(st), lon: lo, lat: la } })),
      new THREE.ConeGeometry(0.045, 0.11, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), "vol", true);
    o.plateN = L.levha ? G.plates.length : 0;
  }
  function buildEvents(S, year) {
    const o = S.o; clearMarks(o, "ev");
    const ev = App.data.tarihOlay || [];
    const items = [];
    ev.forEach((e) => { const yy = e[0], loc = e[5]; if (!loc || Math.abs(yy - year) > 60) return;
      items.push({ lon: loc[0], lat: loc[1], h: 0.012, size: 0.03 + (60 - Math.abs(yy - year)) / 60 * 0.03, info: { t: D(e[1]), s: yearTxt(yy) + " · " + D(e[4] || ""), lon: loc[0], lat: loc[1] } }); });
    instanced(S, items, new S.THREE.SphereGeometry(1, 10, 8), new S.THREE.MeshBasicMaterial({ color: 0xb48cff }), "ev");
  }

  /* ---------- veri yükleme ---------- */
  let dataP = null;
  function loadData() {
    if (App.data.globe) return Promise.resolve();
    if (!dataP) dataP = new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "js/data/kure.js"; sc.onload = () => res(); sc.onerror = () => { dataP = null; rej(new Error("veri")); }; document.head.appendChild(sc); });
    return dataP;
  }
  function loadEvents() {
    if (App.data.tarihOlay) return Promise.resolve();
    return new Promise((res) => { const sc = document.createElement("script"); sc.src = "js/data/tarih-olaylar.js"; sc.onload = () => res(); sc.onerror = () => res(); document.head.appendChild(sc); });
  }

  /* ---------- sayfa ---------- */
  let RUN = null;
  function stop() { if (!RUN) return; earthImage = null; RUN.on = false; cancelAnimationFrame(RUN.raf); window.removeEventListener("da:route", RUN.onRoute); try { RUN.S3.dispose(); } catch (e) { /* yok */ } RUN = null; }
  const fmtN = (n) => (n == null ? "–" : Number(n).toLocaleString(LOC()));
  const deg = (v, pos, neg) => num(Math.abs(v), 1) + "° " + (v >= 0 ? pos : neg);
  const degLat = (v) => deg(v, T("K", "N", "N"), T("G", "S", "S")), degLon = (v) => deg(v, T("D", "E", "O"), T("B", "W", "W"));
  /** nokta-çokgen testi (ışın atma) */
  function inRing(lon, lat, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function countryAt(lon, lat) { return App.data.globe.countries.find((c) => c.r.some((r) => inRing(lon, lat, r))) || null; }
  function solarTime(lon, hourUTC) { const total = ((Math.round((hourUTC + lon / 15) * 60) % 1440) + 1440) % 1440; return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0"); }
  const DAYS = [80, 172, 266, 355];   // 21 Mart, 21 Haziran, 23 Eylül, 21 Aralık
  function dayName(doy) { return new Date(Date.UTC(2026, 0, 1) + (doy - 1) * 864e5).toLocaleDateString(LOC(), { day: "numeric", month: "long", timeZone: "UTC" }); }

  /* ---------- keskin etiketler ----------
     Etiketler WebGL dokusuna değil, kürenin üstündeki HTML katmanına yazılır: her ekran yoğunluğunda keskin kalır.
     Her çizimden sonra konumları izdüşürülür; arka yüzdekiler ve birbirine çarpanlar (önceliğe göre) gizlenir. */
  function labelItems(L) {
    const G = App.data.globe, out = [];
    const add = (lon, lat, text, kind, prio, minR) => out.push({ lon, lat, text, kind, prio, minR: minR || 99, w: Math.round(String(text).length * (kind === "country" ? 8 : 6.6) + 16) });
    if (L.poi) POI.forEach(([lon, lat, tr, en]) => add(lon, lat, T(tr, en), "poi", 5));
    if (L.ag) [[0, T("Ekvator", "Equator")], [TILT, T("Yengeç Dönencesi", "Tropic of Cancer")], [-TILT, T("Oğlak Dönencesi", "Tropic of Capricorn")], [90 - TILT, T("Kuzey Kutup Dairesi", "Arctic Circle")], [-(90 - TILT), T("Güney Kutup Dairesi", "Antarctic Circle")]]
      .forEach(([lat, text]) => [-150, -90, -30, 30, 90, 150].forEach((lon) => add(lon, lat + 1.6, text, "line", 4)));
    if (L.deprem) QUAKES.forEach(([lon, lat, y, mw, n]) => add(lon, lat, D(n).split(" (")[0] + " " + y + " · Mw " + num(mw, 1), "eq", 3, 7.5));
    if (L.volkan) VOLC.forEach(([lon, lat, n]) => add(lon, lat, D(n).split(" (")[0], "vol", 3, 7.5));
    if (L.ulke) G.countries.forEach((c) => {
      const rg = c.r.slice().sort((a, b) => b.length - a.length)[0]; if (!rg || !rg.length) return;
      const lon = rg.reduce((t, p) => t + p[0], 0) / rg.length, lat = rg.reduce((t, p) => t + p[1], 0) / rg.length;
      // kalabalık ülkeler uzaktan, küçükler yakınlaşınca
      add(lon, lat, D(c.n), "country", 2, c.pop >= 60e6 ? 99 : c.pop >= 20e6 ? 5.6 : c.pop >= 5e6 ? 4.2 : 3.2);
    });
    if (L.baskent) G.caps.forEach(([lon, lat, n, id]) => { const c = G.countries.find((x) => x.id === id); add(lon, lat + 0.9, D(n, "baskent"), "cap", 1, c && c.pop >= 60e6 ? 6.2 : c && c.pop >= 15e6 ? 4.4 : 3.1); });
    return out.sort((a, b) => b.prio - a.prio);
  }
  function labelLayer(S, host) {
    const THREE = S.THREE, layer = document.createElement("div"), P3 = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), V = new THREE.Vector3();
    layer.className = "kr3-labels"; layer.setAttribute("aria-hidden", "true"); host.appendChild(layer);
    let items = [], key = "", els = [];
    return {
      set(L) { const k = JSON.stringify(L) + "|" + App.i18n.lang; if (k === key) return; key = k; items = labelItems(L); layer.textContent = ""; els = items.map((it) => { const e = document.createElement("span"); e.className = "kr3-label kr3-label--" + it.kind; e.textContent = it.text; e.hidden = true; layer.appendChild(e); return e; }); },
      draw(holo) {
        if (holo) { layer.hidden = true; return; } layer.hidden = false;
        const cam = S.camera, w = S.renderer.domElement.clientWidth, h = S.renderer.domElement.clientHeight, mw = S.o.globe.matrixWorld, boxes = [], seen = new Set(), max = w < 520 ? 22 : 40;
        C.copy(cam.position); let shown = 0;
        for (let i = 0; i < items.length; i++) {
          const it = items[i], el = els[i]; let ok = shown < max && S.cam.r <= it.minR && !(it.kind === "line" && seen.has(it.text));
          if (ok) {
            P3.copy(it.v || (it.v = vec(THREE, it.lon, it.lat, R * 1.004))).applyMatrix4(mw);
            N.copy(P3).normalize(); const facing = N.dot(V.copy(C).sub(P3).normalize());
            ok = facing > 0.28;
            if (ok) {
              P3.project(cam); const x = (P3.x + 1) / 2 * w, y = (1 - P3.y) / 2 * h, bw = it.w, bh = 18, bx = x - bw / 2, by = y - bh - 4;
              ok = bx > 2 && by > 2 && bx + bw < w - 2 && y < h - 2 && !boxes.some((b) => bx < b[2] && bx + bw > b[0] && by < b[3] && by + bh > b[1]);
              if (ok) { boxes.push([bx - 3, by - 2, bx + bw + 3, by + bh + 2]); shown++; seen.add(it.text); el.style.transform = "translate3d(" + Math.round(bx) + "px," + Math.round(by) + "px,0)"; el.style.opacity = String(Math.min(1, (facing - 0.28) * 5)); }
            }
          }
          if (el.hidden === ok) el.hidden = !ok;
        }
      },
      remove() { layer.remove(); items = []; els = []; }
    };
  }

  async function page(view) {
    const mine = ++pageEpoch;
    stop();
    App.setTitle(T("3B Dünya Küresi", "3D Globe"));
    const Lp = Object.assign({}, Object.fromEntries(LAYERS.map((l) => [l[0], l[2]])), App.prefs.get("kureL", {}) || {});
    const P = { L: Lp, year: 1453, doy: 172, hour: 12, spin: App.prefs.get("kureSpin", true) !== false };
    view.innerHTML = '<div class="page hm kr3"><div class="hm-head"><div><h1>' + esc(T("3B Dünya Küresi", "3D Globe")) + '</h1><p class="hint">' + esc(T("Döndür, katman aç, bir yere dokun. Hologramda ya da elinle de çevirebilirsin.", "Rotate, toggle layers, tap a place. Works as a hologram and with hand control.")) + '</p></div>' +
        '<div class="hm-head__acts"><button type="button" class="btn btn--sm hm-holo" id="kHolo">✦ ' + esc(T("Hologram", "Hologram")) + "</button></div></div>" +
      '<div class="kr3-orbit" role="group" aria-label="'+esc(T('Küre görünüm kontrolleri','Globe view controls'))+'">'+[['zin','+',T('Yakınlaştır','Zoom in','Vergrößern')],['zout','−',T('Uzaklaştır','Zoom out','Verkleinern')],['left','↶',T('Sola döndür','Rotate left','Nach links drehen')],['right','↷',T('Sağa döndür','Rotate right','Nach rechts drehen')],['panleft','←',T('Sola kaydır','Pan left','Nach links verschieben')],['panright','→',T('Sağa kaydır','Pan right','Nach rechts verschieben')],['up','↑',T('Yukarı kaydır','Pan up','Nach oben verschieben')],['down','↓',T('Aşağı kaydır','Pan down','Nach unten verschieben')],['reset','⌂',T('Görünümü sıfırla','Reset view','Ansicht zurücksetzen')]].map(([id,icon,label])=>'<button class="btn btn--sm" data-korbit="'+id+'" aria-label="'+esc(label)+'">'+icon+'</button>').join('')+'</div><p class="hint">'+esc(T('Sürükle: döndür · Tekerlek/iki parmak: yakınlaştır · Oklar: döndür · Shift+ok: kaydır · +/−: yakınlaştır.','Drag: orbit · wheel/pinch: zoom · arrows: rotate · Shift+arrows: pan · +/−: zoom.'))+'</p><div class="hm-layout"><div class="hm-stage" id="kStage"><div class="hm-loading">' + esc(T("Küre yükleniyor…", "Loading globe…")) + "</div></div>" +
      '<aside class="hm-side" id="kSide">' +
        '<label class="tc-search"><span aria-hidden="true">' + App.icon("search") + '</span><input type="search" id="kQ" placeholder="' + esc(T("Ülke ara: Japonya, Brezilya…", "Find a country…")) + '" aria-label="' + esc(T("Ülke ara", "Find a country")) + '" list="kList"></label><datalist id="kList"></datalist>' +
        '<label class="field">'+esc(T('Önemli bir noktaya git','Go to a point of interest'))+'<select id="kPoi" class="select"><option value="">—</option>'+POI.map((p,i)=>'<option value="'+i+'">'+esc(T(p[2],p[3]))+'</option>').join('')+'</select></label><div class="kr3-layers" role="group" aria-label="' + esc(T("Katmanlar", "Layers")) + '">' + LAYERS.map(([k, n]) => '<label class="kr3-chip"><input type="checkbox" data-l="' + k + '"' + (Lp[k] ? " checked" : "") + "> " + esc(T(n[0], n[1])) + "</label>").join("") + "</div>" +
        '<div class="kr3-sun" id="kSun"' + (Lp.gunes ? "" : " hidden") + '><div class="kr3-days">' + DAYS.map((d) => '<button type="button" class="btn btn--sm btn--ghost" data-doy="' + d + '">' + esc(dayName(d)) + "</button>").join("") + '</div>' +
          '<label class="hm-ex"><span>' + esc(T("Tarih: ", "Date: ")) + '<b id="kDoyL"></b></span><input type="range" min="1" max="365" value="172" id="kDoy"></label>' +
          '<label class="hm-ex"><span>' + esc(T("Saat (UTC): ", "Hour (UTC): ")) + '<b id="kHrL"></b></span><input type="range" min="0" max="23.75" step="0.25" value="12" id="kHr"></label><p class="hint" id="kSunInfo"></p></div>' +
        '<div class="kr3-year" id="kYear"' + (Lp.tarih ? "" : " hidden") + '><label class="hm-ex"><span>' + esc(T("Yıl: ", "Year: ")) + '<b id="kYL"></b> <small class="hint">± 60</small></span><input type="range" min="-3000" max="2025" value="1453" id="kY"></label></div>' +
        '<label class="check-row"><input type="checkbox" id="kSpin"' + (P.spin ? " checked" : "") + '> ' + esc(T("Kendi kendine dönsün", "Auto-rotate")) + "</label>" +
        '<div class="hm-info" id="kInfo" aria-live="polite"><p class="hint">' + esc(T("Küreye ya da bir işarete dokun.", "Tap the globe or a marker.")) + "</p></div>" +
        '<div class="kr3-legend" id="kLeg"></div>' +
      '</aside></div><p class="hint">NASA Blue Marble · Reto Stöckli / Robert Simmon · <a href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/" target="_blank" rel="noopener">'+esc(T('Doku kaynağı','Texture source'))+'</a> · '+esc(T('Tarihsel bileşik görüntü; güncel uydu yayını değildir. Sınırlar ve işaretler yaklaşık eğitim verisidir.','Historical composite, not live satellite imagery. Borders and markers are approximate educational data.'))+'</p></div>';
    App.hydrateIcons(view);
    const $ = (s) => view.querySelector(s);
    if (!App.lab3d.supported()) {
      $("#kStage").innerHTML = '<p class="hint">' + esc(T("Bu cihazda 3B (WebGL) desteklenmiyor.", "3D (WebGL) is not supported here.")) + '</p><a class="btn" href="#/atlas">'+esc(T('2B haritayı aç','Open the 2D map'))+'</a>';
      view.querySelectorAll('button,input,select').forEach(el => { el.disabled = true; });
      return;
    }
    try { await Promise.all([App.lab3d.load(), loadData(), loadEvents(), loadEarth()]); } catch (e) { if (view.isConnected && mine === pageEpoch) $("#kStage").innerHTML = '<p class="error-text">' + esc(T("Küre verisi yüklenemedi.", "Could not load globe data.")) + "</p>"; return; }
    if (!view.isConnected || mine !== pageEpoch || App.router.current().name !== 'kure') return;
    const host = $("#kStage"); if (!host || !host.isConnected) return;
    host.innerHTML = "";
    const S3 = App.lab3d.mount(host, "kure", 0.78), S = S3._S;
    const labels = labelLayer(S, S3.el); labels.set(P.L);
    S.afterDraw = () => labels.draw(S3.holoOn());
    const overlay = document.createElement('div'); overlay.className = 'kr3-overlay'; overlay.id = 'kOverlay'; overlay.hidden = true; overlay.setAttribute('role','status'); host.appendChild(overlay);
    function orbit(id) { P.focus = null; P.spin = false; setSpin(false, true); const delta = {zin:{zoom:0.82},zout:{zoom:1.22},left:{rotate:-0.22},right:{rotate:0.22},panleft:{panX:-0.3},panright:{panX:0.3},up:{panY:0.3},down:{panY:-0.3},reset:{reset:true}}[id]; if (delta) S.orbit(delta); st.dirty = true; }
    view.querySelectorAll('[data-korbit]').forEach(b => b.onclick = () => orbit(b.dataset.korbit));
    const canvas = S.renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('aria-label',T('Etkileşimli dünya küresi','Interactive globe'));
    canvas.addEventListener('keydown',e => { const id = {'+':'zin','=':'zin','-':'zout',ArrowLeft:e.shiftKey?'panleft':'left',ArrowRight:e.shiftKey?'panright':'right',ArrowUp:'up',ArrowDown:'down',Home:'reset'}[e.key]; if (id) {e.preventDefault();orbit(id);} });
    // Dönmeyi durdur / başlat düğmesi (sahnenin sağ üstünde; yan paneldeki onay kutusuyla eşli)
    const spinBtn = document.createElement("button");
    spinBtn.type = "button"; spinBtn.className = "kr3-spinbtn"; spinBtn.id = "kSpinBtn";
    host.appendChild(spinBtn);
    const setSpin = (on, save) => {
      P.spin = !!on; $("#kSpin").checked = P.spin;
      const lab = P.spin ? T("Dönmeyi durdur", "Stop rotation") : T("Döndür", "Rotate");
      spinBtn.innerHTML = App.icon(P.spin ? "pause" : "play") + "<span>" + esc(P.spin ? T("Durdur", "Stop") : T("Döndür", "Rotate")) + "</span>";
      spinBtn.title = lab; spinBtn.setAttribute("aria-label", lab); spinBtn.setAttribute("aria-pressed", String(!P.spin));
      spinBtn.classList.toggle("is-off", !P.spin);
      if (save) App.prefs.set("kureSpin", P.spin);
    };
    spinBtn.addEventListener("click", () => { P.focus = null; setSpin(!P.spin, true); });
    setSpin(P.spin);
    const st = RUN = { S3, on: true, raf: 0 };
    // Yalnızca bir şey değiştiğinde çizilir (dönme, odaklanma, katman/tarih/saat değişimi, sürükleme, seçim nabzı);
    // küre dururken ekran kartı boşta kalır.
    st.loop = () => {
      if (!st.on) return;
      const now = performance.now();
      const k = JSON.stringify(P.L) + "|" + P.year + "|" + P.doy + "|" + P.hour;
      const active = (P.spin && !P.drag) || P.focus || (S.o.hl && now - (S.o.hlT || 0) < 2600) || S3.holoOn() || (S3.handOn && S3.handOn());
      if (active || st.dirty || k !== st.k) { st.k = k; st.dirty = false; S3.frame(P, now / 1000); }
      paintSun(); st.raf = requestAnimationFrame(st.loop);
    };
    st.onRoute = () => { if (RUN === st && !document.contains(S3.el)) stop(); };
    window.addEventListener("da:route", st.onRoute);
    $("#kList").innerHTML = App.data.globe.countries.map((c) => '<option value="' + esc(D(c.n)) + '">').join("");
    const legend = () => {
      const L = P.L, it = [];
      if (L.ag) it.push(["#ff5a5a", T("Ekvator", "Equator")], ["#ffb347", T("Dönenceler (23°27')", "Tropics")], ["#8fd3ff", T("Kutup daireleri (66°33')", "Polar circles")], ["#ffe066", T("Başlangıç meridyeni", "Prime meridian")]);
      if (L.iklim) it.push(["rgba(255,120,60,.8)", T("Sıcak kuşak", "Torrid zone")], ["rgba(120,220,120,.8)", T("Ilıman kuşak", "Temperate zone")], ["rgba(160,210,255,.9)", T("Soğuk kuşak", "Frigid zone")]);
      if (L.levha) it.push(["#ff6b4a", T("Uzaklaşan sınır", "Divergent")], ["#4cc9f0", T("Yakınlaşan sınır", "Convergent")], ["#ffd166", T("Dönüşüm fayı", "Transform")]);
      if (L.deprem) it.push(["#ff4d4d", T("Deprem (büyüklüğe göre)", "Earthquake (by size)")]);
      if (L.volkan) it.push(["#ff8c1a", T("Etkin volkan", "Active volcano")], ["#b08060", T("Sönmüş / uykuda", "Dormant / extinct")]);
      if (L.tarih) it.push(["#b48cff", T("Tarih olayı", "History event")]);
      $("#kLeg").innerHTML = it.map(([c, n]) => '<span><i style="background:' + c + '"></i>' + esc(n) + "</span>").join("");
    };
    const paintSun = () => {
      if (!P.L.gunes || !S.o.sunInfo) return;
      const { dec, slon } = S.o.sunInfo, k = P.doy + "|" + P.hour; if (st.sk === k) return; st.sk = k;
      $("#kDoyL").textContent = dayName(P.doy); $("#kHrL").textContent = String(Math.floor(P.hour)).padStart(2, "0") + ":" + String(Math.round((P.hour % 1) * 60)).padStart(2, "0");
      $("#kSunInfo").textContent = T("Güneş ışınları " + degLat(dec) + " enlemine dik geliyor (" + degLon(slon) + " boylamında öğle). Türkiye'de güneş saati ≈ " + solarTime(35, P.hour) + ".",
        "The Sun is overhead at latitude " + degLat(dec) + " (noon at longitude " + degLon(slon) + "). Solar time in Turkey ≈ " + solarTime(35, P.hour) + ".",
        "Die Sonne steht bei der Breite " + degLat(dec) + " im Zenit (Mittag bei der Länge " + degLon(slon) + "). Sonnenzeit in der Türkei ≈ " + solarTime(35, P.hour) + ".");
    };
    const info = (html) => { $("#kInfo").innerHTML = html; overlay.innerHTML = html; overlay.hidden = false; };
    const showGeo = (lon, lat) => {
      const c = countryAt(lon, lat);
      const pos = degLat(lat) + " · " + degLon(lon);
      const tz = Math.round(lon / 15), solar = solarTime(lon, P.L.gunes ? P.hour : new Date().getUTCHours() + new Date().getUTCMinutes() / 60);
      const zone = Math.abs(lat) <= TILT ? T("sıcak kuşak", "torrid zone") : Math.abs(lat) < 90 - TILT ? T("ılıman kuşak", "temperate zone") : T("soğuk kuşak", "frigid zone");
      info((c ? "<b>" + esc(D(c.n)) + "</b>" + (c.cap ? "<p>" + esc(T("Başkent: ", "Capital: ") + D(c.cap, "baskent")) + "</p>" : "") + "<p>" + esc(T("Nüfus: ", "Population: ") + fmtN(c.pop) + (c.cont ? " · " + D(c.cont) : "")) + "</p>" : "<b>" + esc(T("Okyanus / deniz", "Ocean / sea")) + "</b>") +
        '<p class="hint">' + esc(pos) + "</p><p>" + esc(T("Matematik iklim kuşağı: ", "Belt: ") + zone + " · " + T("teorik saat dilimi: UTC", "theoretical zone: UTC") + (tz >= 0 ? "+" : "") + tz + " · " + T("yerel güneş saati ", "solar time ") + solar) + "</p>");
      if (S.o.hl) { S.o.marks.remove(S.o.hl); disposeObj(S.o.hl); }
      S.o.hl = dot(S, lon, lat, 0x4dff9a, 0.04, null, "hl", 0.012); S.o.hlT = performance.now(); st.dirty = true;
    };
    // dokunuş → seçim (sürüklemeden ayırt et)
    let down = null;
    S3.el.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY, performance.now()]; P.drag = true; });
    S3.el.addEventListener("pointermove", () => { if (P.drag) st.dirty = true; });
    S3.el.addEventListener("wheel", () => { st.dirty = true; }, { passive: true });
    S3.el.addEventListener("pointerup", (e) => {
      P.drag = false; st.dirty = true;
      if (!down || performance.now() - down[2] > 400 || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || e.target !== S.renderer.domElement) return;
      const pk = S.o.pick; if (!pk) return;
      if (pk.kind === "mark") { const i = pk.info; info("<b>" + esc(i.t) + "</b><p>" + esc(i.s) + '</p><p class="hint">' + esc(degLat(i.lat) + " · " + degLon(i.lon)) + "</p>" + (i.url ? '<a target="_blank" rel="noopener" href="'+esc(i.url)+'">'+T('Kaynak','Source')+'</a>' : '')); }
      else showGeo(pk.lon, pk.lat);
    });
    view.querySelectorAll("[data-l]").forEach((cb) => cb.addEventListener("change", () => {
      P.L = Object.assign({}, P.L, { [cb.dataset.l]: cb.checked }); App.prefs.set("kureL", P.L);
      $("#kSun").hidden = !P.L.gunes; $("#kYear").hidden = !P.L.tarih; st.sk = null; legend(); labels.set(P.L);
    }));
    view.querySelectorAll("[data-doy]").forEach((b) => b.addEventListener("click", () => { P.doy = +b.dataset.doy; $("#kDoy").value = String(P.doy); }));
    $("#kDoy").addEventListener("input", (e) => { P.doy = +e.target.value; });
    $("#kHr").addEventListener("input", (e) => { P.hour = +e.target.value; });
    const yl = () => { $("#kYL").textContent = yearTxt(P.year); };
    $("#kY").addEventListener("input", (e) => { P.year = +e.target.value; yl(); }); yl();
    $("#kSpin").addEventListener("change", (e) => setSpin(e.target.checked, true));
    $("#kPoi").onchange = e => { if (e.target.value === '') return; const p = POI[+e.target.value]; setSpin(false); P.focus = {lon:p[0],lat:p[1]}; showGeo(p[0],p[1]); info('<b>'+esc(T(p[2],p[3]))+'</b><p>'+esc(degLat(p[1])+' · '+degLon(p[0]))+'</p>'+(p[4]?'<a href="'+esc(p[4])+'" target="_blank" rel="noopener">'+T('Kaynak','Source')+'</a>':'')); };
    $("#kQ").addEventListener("change", (e) => {
      const q = String(e.target.value || "").toLocaleLowerCase("tr").trim(); if (!q) return;
      const names = (x) => [x.n, x.en || "", D(x.n)].map((n) => n.toLocaleLowerCase("tr")), all = App.data.globe.countries;
      const c = all.find((x) => names(x).indexOf(q) >= 0) || all.find((x) => names(x).some((n) => n.indexOf(q) === 0));
      if (!c) { info('<p class="hint">' + esc(T("Ülke bulunamadı.", "Country not found.")) + "</p>"); return; }
      // ülkenin ortası: en büyük halkanın köşe ortalaması
      const rg = c.r.slice().sort((a, b) => b.length - a.length)[0]; const lon = rg.reduce((s, p) => s + p[0], 0) / rg.length, lat = rg.reduce((s, p) => s + p[1], 0) / rg.length;
      setSpin(false); P.focus = { lon, lat }; showGeo(lon, lat);
      if (window.innerWidth < 860) { const r = S3.el.getBoundingClientRect(); if (r.top < 0 || r.bottom > window.innerHeight) S3.el.scrollIntoView({ block: "center", behavior: "smooth" }); }   // telefonda küre görünür olsun
    });
    $("#kHolo").addEventListener("click", () => S3.holoStart({ side: $("#kSide"), look: "real" }).catch(() => {}));
    legend();
    st.loop();
    App.kure._P = P;
  }

  App.router.register("kure", (view) => page(view));
  App.kure = { vec, countryAt, solarTime, loadData, QUAKES, VOLC, POI, viewState: () => RUN ? { radius: RUN.S3._S.cam.r, target: RUN.S3._S.cam.t.toArray() } : null, stop: () => stop() };
})();
