import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(SplitText, ScrambleTextPlugin);

const $ = (s, r = document) => r.querySelector(s);
const SCRAMBLE_CHARS = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789';

// Etiketin son yazı parçasını <span class="scr"> içine alır; açılırken harfleri karışıp yerine oturur.
function prepareScramble(el) {
  const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
  const node = nodes[nodes.length - 1];
  if (!node) return null;
  const text = node.textContent.trim();
  const span = document.createElement('span');
  span.className = 'scr';
  span.textContent = text;
  node.replaceWith(document.createTextNode(/^\s/.test(node.textContent) ? ' ' : ''), span);
  return { span, text };
}
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const isNarrow = () => window.innerWidth < 768;

// Başlıkları kelimelere böler; her kelime maskeli bir kutunun içinden yukarı kayarak açılır.
function splitWords(el) {
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const outer = document.createElement('span');
          outer.className = 'w';
          const inner = document.createElement('span');
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  return $$('.w > span', el);
}

const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

export function setupScroll({ reduceMotion, ui }) {
  let stage = null;
  const invalidate = () => stage && stage.invalidate();

  ScrollTrigger.config({ ignoreMobileResize: true });

  // ---------------------------------------------------------------- Limon panel (sabitlenen geçiş)
  // Pin boşluğu sonraki tetikleyicilerin konumunu değiştirdiği için ilk bu oluşturulur.
  if (!reduceMotion) {
    const panel = $('.lime-panel');
    const mark = $('.lime-panel__mark');
    const content = $('.lime-panel__content');
    const small = () => {
      const s = isNarrow() ? 52 : 64;
      const v = window.innerHeight / 2 - s;
      const h = window.innerWidth / 2 - s;
      return `inset(${v}px ${h}px ${v}px ${h}px round 30px)`;
    };
    const full = () => {
      const m = isNarrow() ? 8 : 14;
      return `inset(${m}px ${m}px ${m}px ${m}px round 26px)`;
    };
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#vizyon',
        start: 'top top',
        end: '+=220%',
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: invalidate,
      },
    });
    tl.fromTo(panel, { clipPath: small }, { clipPath: full, duration: 1, ease: 'power2.inOut' })
      .to(mark, { scale: 0.5, opacity: 0, duration: 0.3 }, 0.08)
      .fromTo(content, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.55)
      .to({}, { duration: 0.7 })
      .to(content, { opacity: 0, y: -40, duration: 0.35, ease: 'power2.in' })
      .to(panel, { clipPath: small, duration: 0.9, ease: 'power2.inOut' }, '<0.1')
      .to(mark, { scale: 1, opacity: 1, duration: 0.3 }, '-=0.35')
      .to(panel, { opacity: 0, duration: 0.2 });
  }

  // ---------------------------------------------------------------- Başlık ve içerik açılışları
  // Hero başlığı harf harf açılır (SplitText); diğer başlıklar kelime maskesiyle.
  const splits = $$('[data-split]')
    .filter((el) => !reduceMotion && !el.closest('.hero'))
    .map((el) => ({ el, words: splitWords(el) }));
  let intro = null;

  if (reduceMotion) {
    gsap.set('[data-split], [data-reveal]', { opacity: 1 });
  } else {
    intro = gsap.timeline({ paused: true });
    intro.fromTo('.hero-chips .chip-card',
      { y: 14, scale: 0.96 },
      { y: 0, scale: 1, duration: 0.75, stagger: 0.10, ease: 'power3.out' });

    // Etiketler (eyebrow) açılırken harfleri karışıp yerine oturur.
    const scrambles = new Map();
    $$('.eyebrow').forEach((el) => {
      if (el.closest('.hero')) return;
      const s = prepareScramble(el);
      if (s) scrambles.set(el, s);
    });

    // Diğer bölümler: sabit (sticky) bölümlerde içerik bölüm yerine oturunca, diğerlerinde
    // öğe görünür alana girince açılır.
    const groups = new Map();
    $$('[data-split], [data-reveal]').forEach((el) => {
      if (el.closest('.hero')) return;
      const sticky = el.closest('.split, .film');
      const key = sticky || el;
      if (!groups.has(key)) groups.set(key, { trigger: key, sticky: Boolean(sticky), items: [] });
      groups.get(key).items.push(el);
    });
    groups.forEach((g) => {
      const tl = gsap.timeline({ paused: true });
      g.items.forEach((el, i) => {
        const at = i * 0.09;
        if (el.hasAttribute('data-split')) {
          const words = splits.find((s) => s.el === el).words;
          tl.from(words, { yPercent: 20, duration: 1.1, ease: 'expo.out', stagger: 0.045 }, at);
        } else {
          tl.fromTo(el, { y: 14 }, { y: 0, duration: 0.95, ease: 'power3.out' }, at + 0.12);
          const s = scrambles.get(el);
          if (s) {
            tl.fromTo(
              s.span,
              { scrambleText: { text: ' ', chars: SCRAMBLE_CHARS } },
              { scrambleText: { text: s.text, chars: SCRAMBLE_CHARS, speed: 0.6, revealDelay: 0.1 }, duration: 1, ease: 'none' },
              at + 0.1,
            );
          }
        }
      });
      ScrollTrigger.create({
        trigger: g.trigger,
        start: () => (g.sticky ? (isNarrow() ? 'top 12%' : 'top 38%') : 'top 86%'),
        once: true,
        onEnter: () => tl.play(),
      });
    });
  }

  // ---------------------------------------------------------------- Gezinme ve ilerleme çubuğu
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > 700 && self.direction === 1);
    },
  });
  const links = [
    ['#tanitim', '#tanitim'],
    ['#ogrenme', '#yapay-zeka'],
    ['#ekranlar', '#ekranlar'],
    ['#dene', '#dene'],
    ['#indir', '#indir'],
    ['#sss', '#sss'],
  ];
  links.forEach(([href, endSel]) => {
    const link = $(`.nav__links a[href="${href}"]`);
    if (!link) return;
    ScrollTrigger.create({
      trigger: href,
      endTrigger: endSel,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => link.classList.toggle('is-active', self.isActive),
    });
  });
  gsap.to('#scroll-progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: reduceMotion ? true : 0.3 },
  });

  // ---------------------------------------------------------------- Hero
  if (!reduceMotion) {
    gsap.to('.hero__grid', {
      yPercent: -14,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom 15%', scrub: true },
    });
    gsap.to('.hero-chips', {
      y: -160,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom 30%', scrub: true },
    });
    if (window.matchMedia('(pointer: fine)').matches) {
      const chips = $$('.chip-card').map((el) => ({
        depth: parseFloat(el.dataset.depth) || 1,
        x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }),
      }));
      window.addEventListener('pointermove', (e) => {
        const px = (e.clientX / window.innerWidth) * 2 - 1;
        const py = (e.clientY / window.innerHeight) * 2 - 1;
        chips.forEach((c) => {
          c.x(-px * 22 * c.depth);
          c.y(-py * 14 * c.depth);
        });
      });
    }
  }

  // Tanıtım videosu yalnızca hero ve film bölümleri görünürken oynar.
  const videoZone = ScrollTrigger.create({
    trigger: '#top',
    start: 'top bottom',
    endTrigger: '#tanitim',
    end: 'bottom top',
    onToggle: (self) => ui.setInView(self.isActive),
  });
  // Dikey tanıtım yalnız kendi bölümü ekrandayken oynar; ilk görünüşte yüklenmeye başlar.
  const reelZone = ScrollTrigger.create({
    trigger: '#yeni-surum',
    start: 'top 85%',
    end: 'bottom top',
    onToggle: (self) => ui.setReelInView(self.isActive),
  });

  // ---------------------------------------------------------------- 3B istasyonlar
  // Ardışık iki bölümün istasyonu farklıysa, ikinci bölüm görünür alana girerken kamera uçar.
  const stationEls = $$('[data-station]');
  const segments = [];
  for (let i = 1; i < stationEls.length; i++) {
    const from = stationEls[i - 1].dataset.station;
    const to = stationEls[i].dataset.station;
    if (from === to) continue;
    segments.push({
      from,
      to,
      st: ScrollTrigger.create({ trigger: stationEls[i], start: 'top bottom', end: 'top 12%', onUpdate: invalidate }),
    });
  }
  const local = (sel, start = 'top top', end = 'bottom bottom', onUpdate) =>
    ScrollTrigger.create({
      trigger: sel,
      start,
      end,
      onUpdate: (self) => {
        invalidate();
        if (onUpdate) onUpdate(self.progress);
      },
    });

  // pH göstergesi: bölüm sabitken asitten nötre ilerler.
  const phBox = $('.ph-readout');
  const phValue = $('#ph-value');
  const phLabel = $('#ph-label');
  const phVol = $('#ph-volume');
  const phStep = $('#ph-step');
  const phColor = gsap.utils.interpolate('#ff5a6e', '#cbf53f');
  const ease = gsap.parseEase('power2.inOut');
  const renderPH = (p) => {
    const k = ease(Math.min(1, Math.max(0, (p - 0.06) / 0.86)));
    const ph = 2 + 5 * k;
    phValue.textContent = fmt(ph);
    phLabel.textContent = ph < 3.5 ? 'Asidik' : ph < 6.6 ? 'Zayıf asidik' : 'Nötr';
    phVol.textContent = `${fmt(0.1 + 0.6 * k)} L`;
    phStep.textContent = p < 0.05 ? 'HCl · 0,01 M' : p < 0.95 ? 'NaOH ekleniyor…' : 'Nötrleşti · kaydet';
    phBox.style.setProperty('--ph-color', phColor(k));
  };
  renderPH(reduceMotion ? 1 : 0);

  const ring = $('#week-ring');
  const pct = $('#week-pct');
  const renderWeek = (p) => {
    const v = Math.min(1, p * 1.5);
    const value = Math.round(82 * v);
    pct.textContent = value;
    ring.style.strokeDashoffset = String(314.16 * (1 - value / 100));
  };
  renderWeek(reduceMotion ? 1 : 0);

  // Uygulamadan kareler: kaydırma ilerledikçe sıradaki ekran ve açıklaması öne gelir.
  const shots = $$('.gallery__list li');
  const galleryBar = $('.gallery__progress i');
  let activeShot = 0;
  const renderGallery = (p) => {
    const i = Math.min(shots.length - 1, Math.round(p * (shots.length - 1)));
    if (galleryBar) galleryBar.style.transform = `scaleX(${p})`;
    if (i === activeShot) return;
    shots[activeShot].classList.remove('is-active');
    shots[i].classList.add('is-active');
    activeShot = i;
  };

  const locals = {
    gallery: local('#ekranlar', 'top top', 'bottom bottom', renderGallery),
    cubes: local('#sorun'),
    cards: local('#ogrenme'),
    beaker: local('#deney', 'top top', 'bottom bottom', reduceMotion ? null : renderPH),
    globe: local('#kesif', 'top bottom', 'bottom top'),
    scan: local('#soru-asistani', 'top 60%', 'bottom bottom'),
    reel: local('#yeni-surum', 'top bottom', 'bottom top'),
    network: local('#yenilikler', 'top 70%', 'bottom bottom'),
    bars: local('#hafta', 'top 35%', 'bottom bottom', reduceMotion ? null : renderWeek),
  };

  // ---------------------------------------------------------------- Küçük etkileşimler
  const typed = $('#ask-typed');
  if (typed && !reduceMotion) {
    const full = typed.textContent;
    typed.textContent = '';
    const state = { n: 0 };
    ScrollTrigger.create({
      trigger: '#yapay-zeka',
      start: () => (isNarrow() ? 'top 12%' : 'top 38%'),
      once: true,
      onEnter: () =>
        gsap.to(state, {
          n: full.length,
          duration: full.length * 0.045,
          delay: 0.6,
          ease: 'none',
          onUpdate: () => {
            typed.textContent = full.slice(0, Math.round(state.n));
          },
        }),
    });
  }

  $$('[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    if (reduceMotion) return;
    const from = target === 0 ? 9 : 0;
    const state = { v: from };
    el.textContent = String(from);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(state, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = String(Math.round(state.v));
          },
        }),
    });
  });

  if (!reduceMotion) {
    $$('.rows i').forEach((el) => el.style.setProperty('--fill', '0'));
    ScrollTrigger.create({
      trigger: '.rows',
      start: 'top 85%',
      once: true,
      onEnter: () => $$('.rows i').forEach((el, i) => setTimeout(() => el.style.setProperty('--fill', '1'), i * 120)),
    });
    gsap.from('.spark path', {
      strokeDasharray: 400,
      strokeDashoffset: 400,
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.stats', start: 'top 85%' },
    });
    gsap.from('.segments i, .bar i', {
      scaleX: 0,
      transformOrigin: '0 50%',
      duration: 0.9,
      stagger: 0.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.stats', start: 'top 85%' },
    });
  }

  // Altbilgideki dev "KampüsAI" yazısı: sayfanın sonuna yaklaştıkça harfler sırayla yükselir.
  const word = $('.footer__word');
  if (word && !reduceMotion) {
    const chars = SplitText.create(word, { type: 'chars', charsClass: 'char' }).chars;
    gsap.fromTo(
      chars,
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        ease: 'power3.out',
        stagger: 0.06,
        scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: 0.8 },
      },
    );
  }

  ScrollTrigger.refresh();
  ui.setInView(videoZone.isActive);
  ui.setReelInView(reelZone.isActive);

  return {
    // Açılış ekranı kalkarken hero animasyonu başlar.
    playIntro() {
      if (intro) intro.play();
    },
    attach(s) {
      stage = s;
      stage.setSegments(segments, stationEls[0].dataset.station);
      stage.setLocals(locals);
    },
    refresh() {
      ScrollTrigger.refresh();
    },
  };
}
