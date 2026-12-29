import { screenAt } from './worlds/steps.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const AUDIT = [
  'İşlem tutuyor, sonuç aynen gösterilir.',
  'Yanlış işlem bulundu, doğrusu yazıldı ve düzeltme işaretlendi.',
  'Hesapla denetlenemeyen bir cevap. Yorumu ders kitabınla karşılaştır.',
  'Sonuç fiziksel olarak mümkün değil. Uygulama onu göstermek yerine uyarır.',
];
const DAYS = [1, 3, 7, 16, 35];

// Kaydırmaya bağlı her şey: hangi slayt ekranda, üzerindeki yazı, gezinme çubuğunun rengi ve sahne denetimleri.
// 3B sahneler olmadan da çalışır; motor sonradan attach() ile bağlanır.
export function setupPage({ lenis, reduceMotion, film }) {
  const root = document.documentElement;
  const sections = Array.from(document.querySelectorAll('.slide, .page, .footer'));
  const slides = sections.filter((s) => s.classList.contains('slide')).map((el) => ({
    el,
    beats: Array.from(el.querySelectorAll('[data-beat]')).map((b) => ({ el: b, range: b.dataset.beat.split(' ').map(Number), on: null })),
    p: -1,
  }));
  const no = document.getElementById('slaytNo');
  const numbered = sections.filter((s) => !s.classList.contains('footer'));
  const links = Array.from(document.querySelectorAll('.nav__links a'));
  let engine = null;
  let vh = window.innerHeight;
  const isFlat = () => root.classList.contains('no-webgl');

  function measure() {
    vh = window.innerHeight;
    [...slides, ...boxes].forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + window.scrollY;
      s.h = r.height;
    });
    engine?.measure();
    lenis?.resize();
    last = -1;
  }
  const boxes = sections.map((el) => ({ el, top: 0, h: 0 }));

  // ------------------------------------------------------------ Bölüme git
  // Uzun sahnelerde bağlantı, bölümün asıl içeriğinin göründüğü noktaya iner.
  const LAND = { konular: 0.74, araclar: 0.04, hedef: 0.45, dene: 0.4, tanitim: 0.2, 'yapay-zeka': 0.12, tekrar: 0.08, basla: 0.8 };
  function targetY(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const land = isFlat() ? 0 : LAND[id] || 0;
    return r.top + window.scrollY + land * Math.max(0, r.height - vh);
  }
  function goTo(id, instant = false) {
    const y = id === 'top' ? 0 : targetY(id);
    if (y === null) return false;
    if (lenis) lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 1.8, force: true });
    else window.scrollTo({ top: y, behavior: instant || reduceMotion ? 'instant' : 'smooth' });
    return true;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    if (id === 'icerik') return;
    if (goTo(id)) {
      e.preventDefault();
      history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
    }
  });

  // ------------------------------------------------------------ Araçlar
  const steps = Array.from(document.querySelectorAll('.step'));
  const stepsBox = document.getElementById('aracAdimlar');
  let step = -1;
  function setStep(i) {
    if (i === step) return;
    step = i;
    steps.forEach((s, k) => s.toggleAttribute('data-on', k === i));
  }

  // ------------------------------------------------------------ Denetim etiketleri
  const auditTabs = Array.from(document.querySelectorAll('[data-audit]'));
  const auditText = document.getElementById('denetimMetin');
  const gate = slides.find((s) => s.el.id === 'yapay-zeka');
  let audit = 0;
  function setAudit(i) {
    if (i === audit) return;
    audit = i;
    auditTabs.forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    auditText.textContent = AUDIT[i];
  }
  auditTabs.forEach((b, i) => {
    b.addEventListener('click', () => {
      setAudit(i);
      if (isFlat()) return;
      const y = gate.top + ((i + 0.72) / auditTabs.length) * (gate.h - vh);
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    });
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = auditTabs[(i + d + auditTabs.length) % auditTabs.length];
      n.focus();
      n.click();
    });
  });

  // ------------------------------------------------------------ Tekrar günü
  const day = document.getElementById('tekrarGun');
  const setDay = (p) => {
    const v = String(DAYS[Math.min(4, Math.max(0, Math.floor(clamp01((p - 0.06) / 0.86) * 5 + 0.35) - 1))]);
    if (day.textContent !== v) day.textContent = v;
  };

  // ------------------------------------------------------------ Tercih dağı
  const types = Array.from(document.querySelectorAll('[data-type]'));
  const range = document.getElementById('puan');
  const val = document.getElementById('puanDeger');
  const num = document.getElementById('puanSayi');
  const txt = document.getElementById('puanMetin');
  const NAMES = ['TYT', 'sayısal', 'eşit ağırlık', 'sözel', 'dil'];
  let type = 1;
  let counts = null; // 3B sahne yokken de sayım çalışsın diye aynı veri dosyasından okunur
  const fmt = (n) => n.toLocaleString('tr-TR');
  function renderScore() {
    const s = Number(range.value);
    val.textContent = s;
    range.style.setProperty('--k', (s - 100) / 450);
    range.setAttribute('aria-valuetext', `${s} puan`);
    engine?.world('mountain')?.setScore(s);
    if (!counts) return;
    const a = counts[type];
    let lo = 0, hi = a.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (a[m] <= s * 100) lo = m + 1;
      else hi = m;
    }
    num.textContent = fmt(lo);
    txt.textContent = `${NAMES[type]} programının tabanı bu puanda ya da altında. Toplam ${fmt(a.length)} program var.`;
  }
  range.addEventListener('input', renderScore);
  const pickType = (i, focus) => {
    type = i;
    types.forEach((b, k) => {
      b.setAttribute('aria-checked', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
    });
    if (focus) types[i].focus();
    engine?.world('mountain')?.setType(i);
    renderScore();
  };
  types.forEach((b, i) => {
    b.addEventListener('click', () => pickType(i));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      pickType((i + d + 5) % 5, true);
    });
  });
  pickType(1);
  new IntersectionObserver((en, io) => {
    if (!en.some((x) => x.isIntersecting)) return;
    io.disconnect();
    fetch(import.meta.env.BASE_URL + 'data/programlar.bin')
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((buf) => {
        const all = new Uint16Array(buf);
        let off = 5;
        counts = Array.from(all.slice(0, 5)).map((n) => all.subarray(off, (off += n)));
        renderScore();
      })
      .catch(() => { num.textContent = ''; txt.textContent = 'Program verisi yüklenemedi. Tercih Robotu’nu uygulamada açabilirsin.'; });
  }, { rootMargin: '100% 0px' }).observe(document.getElementById('hedef'));

  // ------------------------------------------------------------ Konu kitapları
  const area = document.getElementById('konuAlan');
  const tip = document.getElementById('konuEtiket');
  const hint = document.getElementById('konuIpucu');
  const base = 'uygulama/index.html#/konular/';
  let held = false;
  function showBook(x, y, sticky) {
    const city = engine?.world('city');
    if (!city) return null;
    const it = city.pick((x / window.innerWidth) * 2 - 1, -(y / vh) * 2 + 1);
    if (!it) {
      if (!held || sticky) hideBook();
      return null;
    }
    held = sticky;
    tip.hidden = false;
    tip.href = base + it.path;
    tip.children[0].textContent = it.title;
    tip.children[1].textContent = `${it.grade}. sınıf ${it.subject}`;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.transform = `translate(${Math.min(window.innerWidth - w - 12, Math.max(12, x + 18))}px, ${Math.max(76, y - h - 18)}px)`;
    return it;
  }
  function hideBook() {
    held = false;
    tip.hidden = true;
    area.style.cursor = '';
    engine?.world('city')?.unpick();
  }
  let moveEvent = null;
  area.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || e.target.closest('a, button')) return;
    moveEvent = e;
  });
  area.addEventListener('pointerleave', () => { moveEvent = null; if (!held) hideBook(); });
  area.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    showBook(e.clientX, e.clientY, true);
  });

  // ------------------------------------------------------------ Kare
  let last = -1;
  let current = null;
  const barFill = document.querySelector('.film__screen');
  function frame() {
    requestAnimationFrame(frame);
    if (moveEvent && !held) {
      const it = showBook(moveEvent.clientX, moveEvent.clientY, false);
      area.style.cursor = it ? 'pointer' : '';
      moveEvent = null;
    }
    const y = window.scrollY;
    if (y === last) return;
    last = y;
    if (!tip.hidden && held) hideBook();
    const flat = isFlat();
    slides.forEach((s) => {
      const p = s.h > vh + 1 ? (y - s.top) / (s.h - vh) : clamp01((y - s.top) / vh);
      const c = clamp01(p);
      const visible = y + vh > s.top && y < s.top + s.h;
      if (!visible && s.p === c) return;
      s.p = c;
      s.beats.forEach((b) => {
        const on = flat || (c >= b.range[0] && c <= b.range[1]);
        if (on !== b.on) {
          b.on = on;
          b.el.classList.toggle('is-on', on);
          b.el.inert = !on;
        }
      });
      if (!visible) return;
      if (s.el.id === 'araclar' && !flat) {
        setStep(screenAt(c));
        const out = c > 0.885;
        stepsBox.classList.toggle('is-off', out);
        s.el.dataset.tone = c < 0.2 ? 'light' : 'dark';
      } else if (s.el.id === 'tekrar') setDay(c);
      else if (s.el.id === 'yapay-zeka' && !flat) setAudit(Math.min(3, Math.floor(c * 4)));
      else if (s.el.id === 'tanitim') barFill.style.setProperty('--in', clamp01((y + vh - s.top) / vh).toFixed(3));
      else if (s.el.id === 'konular') hint.classList.toggle('is-on', c > 0.7);
    });
    // Gezinme çubuğu, üstünde durduğu bölümün rengini alır
    const at = boxes.find((b) => y + 40 >= b.top && y + 40 < b.top + b.h) || boxes[0];
    const tone = at.el.dataset.tone;
    if (root.dataset.tone !== tone && tone !== 'auto') root.dataset.tone = tone;
    root.classList.toggle('is-scrolled', y > 40);
    const mid = boxes.find((b) => y + vh * 0.6 >= b.top && y + vh * 0.6 < b.top + b.h) || at;
    if (mid !== current) {
      current = mid;
      const i = numbered.indexOf(mid.el);
      no.textContent = i < 0 ? '' : String(i + 1);
      no.dataset.tone = mid.el.dataset.tone;
      links.forEach((l) => (l.getAttribute('href') === '#' + mid.el.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
      film.setInView(mid.el.id === 'tanitim');
    }
    if (current?.el.id === 'araclar') no.dataset.tone = current.el.dataset.tone;
  }

  measure();
  let timer = 0;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(measure, 120); });
  new ResizeObserver(() => measure()).observe(document.body);
  requestAnimationFrame(frame);

  const hash = decodeURIComponent(location.hash.slice(1));
  const land = () => hash && hash !== 'top' && goTo(hash, true);
  if (hash) {
    land();
    document.fonts?.ready.then(() => { measure(); land(); });
  }
  if (isFlat()) setStep(0);

  return {
    measure,
    goTo,
    atTop: () => window.scrollY < 60 && !(hash && hash !== 'top'),
    attach(e) {
      engine = e;
      pickType(type);
      last = -1;
    },
  };
}
