import { gsap } from 'gsap';

const fmtTime = (s) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

// İki tanıtım videosu var, ikisi de tek bir <video> öğesi:
//   film : 35 sn yatay film, 3B dizüstünün ekranına basılır (#promo)
//   reel : 90 sn dikey 1.78 tanıtımı, 3B telefonun ekranına basılır (#promo-reel)
// Normalde sessiz ve gizli bir yuvada oynarlar (VideoTexture kaynağı). "İzle" denince ilgili video
// markalı oynatıcı denetimleriyle birlikte pencereye taşınır; kapanınca yuvasına döner.
export function setupUI({ video, reel = null, reduceMotion, autoplay = !reduceMotion, lenis = null }) {
  const dock = document.querySelector('.video-dock');
  const dialog = document.getElementById('video-modal');
  const frame = dialog.querySelector('.video-modal__frame');
  const slot = dialog.querySelector('.video-modal__slot');
  const soundButtons = Array.from(document.querySelectorAll('[data-action="sound"]'));
  const q = (name) => dialog.querySelector(`[data-vp="${name}"]`);
  const track = q('track');
  const fill = q('fill');
  const buf = q('buf');
  const cur = q('cur');
  const dur = q('dur');
  const muteBtn = q('mute');

  const videos = { film: video };
  if (reel) videos.reel = reel;
  const inView = { film: true, reel: false };
  let active = video;
  let activeName = 'film';
  let modalOpen = false;
  let idleTimer = 0;

  const nameOf = (el) => (el && el.dataset.video && videos[el.dataset.video] ? el.dataset.video : 'film');
  const canAutoplay = (name) => autoplay && name === 'film' && !document.hidden;

  const tryPlay = (v = active) => {
    if (v.preload === 'none') v.preload = 'auto';
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  const syncSound = () => {
    soundButtons.forEach((b) => {
      const v = videos[nameOf(b)];
      b.setAttribute('aria-pressed', String(!v.muted));
      const label = b.querySelector('[data-sound-label]');
      if (label) label.textContent = v.muted ? 'Sesi aç' : 'Sesi kapat';
    });
    dialog.classList.toggle('is-muted', active.muted);
    muteBtn.setAttribute('aria-label', active.muted ? 'Sesi aç' : 'Sesi kapat');
  };

  // ---------------------------------------------------------------- Markalı oynatıcı
  const syncPlayer = () => {
    if (!modalOpen) return;
    const d = active.duration || 0;
    const p = d ? active.currentTime / d : 0;
    fill.style.width = `${p * 100}%`;
    cur.textContent = fmtTime(active.currentTime);
    if (d) dur.textContent = fmtTime(d);
    track.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    if (active.buffered.length) buf.style.width = `${(active.buffered.end(active.buffered.length - 1) / (d || 1)) * 100}%`;
    dialog.classList.toggle('is-paused', active.paused);
    q('play').setAttribute('aria-label', active.paused ? 'Oynat' : 'Duraklat');
  };
  Object.values(videos).forEach((v) =>
    ['timeupdate', 'progress', 'play', 'pause', 'loadedmetadata', 'volumechange'].forEach((ev) =>
      v.addEventListener(ev, () => {
        if (v === active) syncPlayer();
        if (ev === 'volumechange') syncSound();
      }),
    ),
  );
  const togglePlay = () => (active.paused ? tryPlay() : active.pause());
  const seekTo = (clientX) => {
    const r = track.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    if (active.duration) active.currentTime = p * active.duration;
  };
  const wake = () => {
    dialog.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!active.paused) dialog.classList.add('is-idle');
    }, 2200);
  };
  dialog.querySelectorAll('[data-vp="play"]').forEach((b) => b.addEventListener('click', togglePlay));
  slot.addEventListener('click', togglePlay);
  muteBtn.addEventListener('click', () => {
    active.muted = !active.muted;
  });
  q('fs').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
  });
  track.addEventListener('pointerdown', (e) => {
    seekTo(e.clientX);
    track.setPointerCapture(e.pointerId);
    const move = (ev) => seekTo(ev.clientX);
    const up = () => {
      track.removeEventListener('pointermove', move);
      track.removeEventListener('pointerup', up);
    };
    track.addEventListener('pointermove', move);
    track.addEventListener('pointerup', up);
  });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      active.currentTime = Math.max(0, active.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
    }
  });
  dialog.addEventListener('pointermove', wake);
  dialog.addEventListener('keydown', (e) => {
    wake();
    if (e.target === track) return;
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'm') active.muted = !active.muted;
    else if (e.key === 'f') q('fs').click();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') active.currentTime = Math.max(0, active.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
  });

  function openVideo(name) {
    const v = videos[name];
    if (typeof dialog.showModal !== 'function') {
      window.open(v.currentSrc || v.src, '_blank', 'noopener');
      return;
    }
    // Pencerede tek video çalsın.
    Object.values(videos).forEach((o) => {
      if (o !== v) o.pause();
    });
    active = v;
    activeName = name;
    modalOpen = true;
    dialog.classList.toggle('is-vertical', name === 'reel');
    dur.textContent = name === 'reel' ? '1:30' : '0:35';
    slot.appendChild(v);
    v.controls = false;
    v.muted = false;
    dialog.showModal();
    if (lenis) lenis.stop();
    if (!reduceMotion) gsap.fromTo(frame, { scale: 0.92, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' });
    tryPlay(v);
    syncSound();
    syncPlayer();
    wake();
  }

  const resume = (name) => {
    const v = videos[name];
    if (!v || (modalOpen && v === active)) return;
    if (inView[name] && canAutoplay(name)) tryPlay(v);
    else v.pause();
  };

  dialog.addEventListener('close', () => {
    modalOpen = false;
    clearTimeout(idleTimer);
    dialog.classList.remove('is-idle');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    active.muted = true;
    dock.appendChild(active);
    active = video;
    activeName = 'film';
    syncSound();
    if (lenis) lenis.start();
    Object.keys(videos).forEach(resume);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'watch') {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      openVideo(nameOf(el));
    } else if (action === 'close-video') {
      dialog.close();
    } else if (action === 'sound') {
      const v = videos[nameOf(el)];
      v.muted = !v.muted;
      if (v.paused) tryPlay(v);
      syncSound();
    }
  });

  document.addEventListener('visibilitychange', () => Object.keys(videos).forEach(resume));

  return {
    setInView(v) {
      inView.film = v;
      if (!(modalOpen && activeName === 'film')) resume('film');
    },
    // Dikey film yalnız ziyaretçi oynattığında yüklenir.
    setReelInView(v) {
      inView.reel = v;
      if (!(modalOpen && activeName === 'reel')) resume('reel');
    },
    enableAutoplay() {
      autoplay = true;
      resume('film');
    },
    disableAutoplay() {
      autoplay = false;
      Object.values(videos).forEach((v) => {
        if (!(modalOpen && v === active)) v.pause();
      });
    },
  };
}
