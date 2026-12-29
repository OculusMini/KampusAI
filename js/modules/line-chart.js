/* line-chart.js — Hesaplamalı modeller ve Ekosistem Kavanozu'nun ortak çizgi grafiği. */
(function () {
  function chart(cv, series, opts) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 320, H = cv.clientHeight || 200;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    // v1.64: deneyler (App.labs) isteğe bağlı yüklendiği için renkler gerekirse doğrudan temadan okunur
    const U = App.labs && App.labs.util, cs = getComputedStyle(document.documentElement), tv = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
    const c = U ? U.colors() : { text: tv("--text", "#ddd"), muted: tv("--muted", "#999"), accent: tv("--accent", "#4f7cff"), warn: "#f2b33d", good: tv("--good", "#3fb950"), grid: tv("--border", "#333"), border: tv("--border-strong", "#555") };
    const all = series.flatMap((s) => s.pts || []);
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]).filter(isFinite);
    const x0 = opts.x0 != null ? opts.x0 : xs.length ? Math.min(...xs) : 0, x1 = opts.x1 != null ? opts.x1 : xs.length ? Math.max(...xs, x0 + 1e-6) : 1;
    let y0 = opts.y0 != null ? opts.y0 : ys.length ? Math.min(...ys) : 0, y1 = opts.y1 != null ? opts.y1 : ys.length ? Math.max(...ys) : 1;
    if (y1 - y0 < 1e-6) { y0 -= 1; y1 += 1; }
    const F = U ? U.frame(40, 10, W - 50, H - 30, x0, x1, y0, y1) : null;
    if (U) U.axes(ctx, F, c, { xName: opts.xName, yName: opts.yName });
    series.forEach((s) => {
      const col = c[s.color] || s.color || c.accent;
      if (s.fn && U) { U.plot(ctx, F, s.fn, col, 2, s.dash); return; }
      const P = s.pts || []; if (!P.length) return;
      ctx.strokeStyle = col; ctx.lineWidth = s.w || 1.8; ctx.setLineDash(s.dash || []); ctx.beginPath();
      P.forEach((p, i) => { const X = F ? F.X(p[0]) : (p[0] - x0) / (x1 - x0) * W, Y = F ? F.Y(p[1]) : H - (p[1] - y0) / (y1 - y0) * H; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      if (s.dots) P.forEach((p) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(F.X(p[0]), F.Y(p[1]), 4, 0, 7); ctx.fill(); });
      else ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  App.lineChart = chart;
})();
