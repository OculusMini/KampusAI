// Kendin dene → Soru Asistanı: sorunun fotoğrafı tarayıcıda, internete gönderilmeden okunur ve konusu tahmin edilir.
// Uygulamanın sitede duran web sürümündeki (public/uygulama) dosyalar yalnız okunur, uygulamaya dokunulmaz:
//   OCR motoru   uygulama/assets/vendor/tesseract (Tesseract 5, Türkçe, ~5 MB; yalnız ilk okumada iner)
//   konu tahmini uygulama/js/modules/soru-asistani-model.js + js/data/content-index.js (kazanım başlıkları)
// Uygulamada bu dosyaların yeri değişirse deneme "okunamadı" der; sayfanın geri kalanı etkilenmez.
const BASE = 'uygulama/';
const abs = (p) => new URL(p, location.href).href;
// 1.74'ten beri Konular ana derslere odaklı: tahmin bu derslerle sınırlı
const SUBJECTS = {
  matematik: 'Matematik', fizik: 'Fizik', kimya: 'Kimya', biyoloji: 'Biyoloji', edebiyat: 'Türk Dili ve Edebiyatı',
  tarih: 'Tarih', cografya: 'Coğrafya', felsefe: 'Felsefe', din: 'Din Kültürü', ingilizce: 'İngilizce',
  inkilap: 'İnkılap Tarihi', cagdas: 'Çağdaş Türk ve Dünya Tarihi', psikoloji: 'Psikoloji', sosyoloji: 'Sosyoloji',
};
const SAMPLE = ['0,2 mol NaOH katısı suda çözülerek 500 mL', 'çözelti hazırlanıyor. Çözeltinin molar', 'derişimi kaç M olur?', 'A) 0,1   B) 0,2   C) 0,4   D) 0,5   E) 1'];

const scripts = {};
function loadScript(src) {
  if (!scripts[src]) {
    scripts[src] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = res;
      s.onerror = () => { delete scripts[src]; rej(new Error('Yüklenemedi: ' + src)); };
      document.head.appendChild(s);
    });
  }
  return scripts[src];
}

let modelP = null, workerP = null, onLog = null;
function topicModel() {
  if (!modelP) {
    modelP = (async () => {
      window.App = window.App || {};
      window.App.data = window.App.data || {};
      window.App.utils = window.App.utils || {};
      await loadScript(BASE + 'js/data/content-index.js');
      await loadScript(BASE + 'js/modules/soru-asistani-model.js');
      const list = [];
      for (const [k, v] of Object.entries(window.App.data.contentIndex || {})) {
        const [grade, sid] = k.split('/');
        if (!SUBJECTS[sid]) continue;
        for (const u of v.u) for (const o of u.outcomes) {
          list.push({ key: [grade, sid, u.id, o.id].join('/'), title: o.title.tr, unit: u.name.tr, subject: SUBJECTS[sid], subjectId: sid, grade });
        }
      }
      return { S: window.App.soruModel, index: window.App.soruModel.buildIndex(list) };
    })();
    modelP.catch(() => { modelP = null; });
  }
  return modelP;
}
function engine() {
  if (!workerP) {
    workerP = (async () => {
      const dir = BASE + 'assets/vendor/tesseract/';
      await loadScript(dir + 'tesseract.min.js');
      return window.Tesseract.createWorker('tur', 1, {
        workerPath: abs(dir + 'worker.min.js'), corePath: abs(dir + 'tesseract-core-simd-lstm.js'), langPath: abs(dir).replace(/\/$/, ''),
        workerBlobURL: false, gzip: true, cacheMethod: 'none', logger: (m) => onLog && onLog(m),
      });
    })();
    workerP.catch(() => { workerP = null; });
  }
  return workerP;
}

function sampleCanvas() {
  const cv = document.createElement('canvas');
  cv.width = 1300; cv.height = 420;
  const x = cv.getContext('2d');
  x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, cv.width, cv.height);
  x.fillStyle = '#1b1b1b'; x.font = '46px Arial, sans-serif';
  SAMPLE.forEach((l, i) => x.fillText(l, 40, 80 + i * 86));
  return cv;
}
// Fotoğraf: en çok 2000 px genişlik, gri ton ve kontrast (soluk fotokopi ve gölgeli sayfa için)
async function photoCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(2000 / img.naturalWidth, 2.5, Math.max(1, 1000 / img.naturalWidth));
    const cv = document.createElement('canvas');
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    const d = ctx.getImageData(0, 0, cv.width, cv.height), p = d.data;
    let lo = 255, hi = 0;
    for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000; p[i] = g; if (g < lo) lo = g; if (g > hi) hi = g; }
    const span = Math.max(1, hi - lo);
    for (let i = 0; i < p.length; i += 4) { const v = ((p[i] - lo) * 255) / span; p[i] = p[i + 1] = p[i + 2] = v; }
    ctx.putImageData(d, 0, 0);
    return cv;
  } finally { URL.revokeObjectURL(url); }
}

export function setupOcrDemo() {
  const root = document.getElementById('ocrDemo');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const status = $('[data-ocr-status]'), bar = $('.ocr-demo__bar i'), label = $('[data-ocr-status] span');
  const out = $('[data-ocr-out]');
  let busy = false;

  async function run(canvasP) {
    if (busy) return;
    busy = true;
    root.classList.add('is-busy');
    out.hidden = true;
    status.hidden = false;
    const say = (m) => {
      const first = /load|initializ/i.test(m.status || '');
      label.textContent = first ? 'Okuma motoru iniyor (ilk seferde ~5 MB)…' : 'Metin okunuyor…';
      bar.style.transform = `scaleX(${Math.max(0.04, Math.min(1, first ? (m.progress || 0) * 0.45 : 0.45 + (m.progress || 0) * 0.55))})`;
    };
    say({ status: 'loading', progress: 0 });
    onLog = say;
    try {
      const [canvas, w, model] = await Promise.all([canvasP, engine(), topicModel()]);
      const { data } = await w.recognize(canvas);
      const text = model.S.clean(data.text);
      const topics = model.S.matchTopics(text, model.index, 3);
      $('[data-ocr-conf]').textContent = '%' + Math.round(data.confidence || 0);
      $('[data-ocr-text]').textContent = text || '(metin bulunamadı)';
      const ol = $('[data-ocr-topics]');
      ol.textContent = '';
      if (!topics.length) {
        const li = document.createElement('li');
        li.textContent = 'Konu tahmin edilemedi; uygulamada metni düzeltip yeniden deneyebilirsin.';
        ol.append(li);
      }
      topics.forEach((t, i) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = BASE + 'index.html#/konular/' + t.key;
        a.target = '_blank';
        a.rel = 'noopener';
        if (i === 0) a.className = 'is-best';
        const b = document.createElement('b'); b.textContent = t.title;
        const s = document.createElement('small'); s.textContent = `${t.grade}. sınıf ${t.subject}, eşleşen: ${t.words.join(', ')}`;
        a.append(b, s);
        li.append(a);
        ol.append(li);
      });
      out.hidden = false;
    } catch (err) {
      $('[data-ocr-text]').textContent = 'Okunamadı. Bu tarayıcı okuma motorunu açamadı; uygulamada fotoğrafı yapay zekâya da gönderebilirsin.';
      $('[data-ocr-topics]').textContent = '';
      $('[data-ocr-conf]').textContent = '—';
      out.hidden = false;
      console.warn('[KampüsAI] OCR denemesi', err);
    } finally {
      onLog = null;
      status.hidden = true;
      busy = false;
      root.classList.remove('is-busy');
    }
  }

  $('[data-ocr="sample"]').addEventListener('click', () => run(Promise.resolve(sampleCanvas())));
  const file = $('[data-ocr="file"]');
  file.addEventListener('change', () => { if (file.files[0]) run(photoCanvas(file.files[0])); file.value = ''; });
}
