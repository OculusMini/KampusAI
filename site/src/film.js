// Tanıtım filmi: bölümün içinde sessiz oynar, "Büyüt" ile sesli olarak pencerede açılır.
export function setupFilm({ autoplay, limited, lenis }) {
  const video = document.getElementById('film');
  const dock = document.getElementById('filmDock');
  const dialog = document.getElementById('cinema');
  const slot = dialog.querySelector('.cinema__slot');
  const frame = document.querySelector('.film__frame');
  const fill = document.querySelector('.film__track i');
  const track = document.querySelector('.film__track');
  const toggle = document.querySelector('[data-action="toggle"]');
  const sound = document.querySelector('[data-action="sound"]');
  const scenes = Array.from(document.querySelectorAll('[data-seek]'));
  let inView = false;
  let modal = false;
  let stopped = !autoplay; // ziyaretçi durdurduysa kendiliğinden yeniden başlamaz

  // Cloudflare statik dosyalarda parça isteğini (Range) karşılamıyor: film akarken oynar ama ileri sarılamaz,
  // Safari ise hiç açmayabilir. Gerektiğinde dosyanın tamamı bir kez inip bellekten oynatılır.
  const src = video.currentSrc || video.src || video.querySelector('source').src;
  let whole = null;
  const canSeek = (s) => {
    for (let i = 0; i < video.seekable.length; i++) if (s >= video.seekable.start(i) && s <= video.seekable.end(i)) return true;
    return false;
  };
  function loadWhole(onProgress = () => {}) {
    whole ||= (async () => {
      const res = await fetch(src);
      if (!res.ok) throw new Error('Film inmedi: ' + res.status);
      const total = Number(res.headers.get('content-length')) || 0;
      const reader = res.body.getReader();
      const parts = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        if (total) whole.report(Math.min(99, Math.round((got / total) * 100)));
      }
      const at = video.currentTime;
      const running = !video.paused;
      await new Promise((ok, no) => {
        video.addEventListener('loadedmetadata', ok, { once: true });
        video.addEventListener('error', no, { once: true });
        video.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
        video.load();
      });
      video.currentTime = at;
      if (running) play();
    })();
    whole.report = onProgress;
    whole.catch(() => { whole = null; });
    return whole;
  }
  const play = () => video.play()?.catch((e) => {
    if (e.name === 'NotSupportedError' && !whole) loadWhole().then(() => { if (modal || (inView && !stopped)) play(); }).catch(() => {});
  });
  const sync = () => {
    frame.classList.toggle('is-playing', !video.paused);
    toggle.setAttribute('aria-label', video.paused ? 'Oynat' : 'Duraklat');
    sound.setAttribute('aria-pressed', String(!video.muted));
    sound.firstElementChild.textContent = video.muted ? 'Sesi aç' : 'Sesi kapat';
  };
  const progress = () => {
    const t = video.currentTime;
    fill.style.transform = `scaleX(${video.duration ? t / video.duration : 0})`;
    let on = 0;
    scenes.forEach((b, i) => { if (t + 0.05 >= Number(b.dataset.seek)) on = i; });
    scenes.forEach((b, i) => (i === on && (t > 0 || !video.paused) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  };
  ['play', 'pause', 'volumechange'].forEach((e) => video.addEventListener(e, sync));
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach((e) => video.addEventListener(e, progress));

  let asked = 0; // üst üste tıklanırsa yalnız son istek geçerli
  async function seek(s, label) {
    const me = ++asked;
    stopped = false;
    if (video.readyState < 1) {
      video.preload = 'auto';
      await new Promise((ok) => {
        video.addEventListener('loadedmetadata', ok, { once: true });
        play();
        setTimeout(ok, 4000);
      });
    }
    if (!canSeek(s)) {
      const time = label?.textContent;
      try {
        await loadWhole((k) => { if (label && me === asked) label.textContent = '%' + k; });
      } catch {
        return;
      } finally {
        if (label) label.textContent = time;
      }
    }
    if (me !== asked) return;
    video.currentTime = s;
    play();
  }
  scenes.forEach((b) => {
    const label = b.querySelector('span');
    const time = label.textContent;
    b.addEventListener('click', () => {
      label.textContent = time;
      seek(Number(b.dataset.seek), label);
    });
  });
  toggle.addEventListener('click', () => {
    stopped = !video.paused;
    if (video.paused) play();
    else video.pause();
  });
  dock.addEventListener('click', () => toggle.click());
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) { stopped = false; play(); }
  });
  track.addEventListener('click', (e) => {
    const r = track.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * (video.duration || 80));
  });

  function open() {
    modal = true;
    slot.append(video);
    video.controls = true;
    video.muted = false;
    video.loop = false;
    dialog.showModal();
    lenis?.stop();
    play();
    // Penceredeki sürgü de ileri sarabilsin (kısıtlı bağlantıda fazladan indirme yapılmaz)
    if (!limited && !canSeek((video.duration || 80) - 2)) loadWhole().catch(() => {});
  }
  dialog.addEventListener('close', () => {
    modal = false;
    video.controls = false;
    video.muted = true;
    video.loop = true;
    dock.append(video);
    lenis?.start();
    if (inView && !stopped) play();
    else video.pause();
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.dataset.action === 'close-video') dialog.close();
    if (el.dataset.action === 'watch' && dialog.showModal && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      if (!modal) open();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (modal) return;
    if (document.hidden) video.pause();
    else if (inView && !stopped) play();
  });
  sync();
  return {
    setInView(v) {
      inView = v;
      if (modal) return;
      if (v && !stopped) play();
      else video.pause();
    },
  };
}
