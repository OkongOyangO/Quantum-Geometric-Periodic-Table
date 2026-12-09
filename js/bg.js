/* v32: moving background of the module pages. Soft colour fields in the layer colours, and thin streamlines that
   follow a slowly changing flow and bend round the pointer. Purely decorative; off under prefers-reduced-motion. */
(function () {
  'use strict';
  var root = document.documentElement, mm = window.matchMedia || function () { return { matches: false }; };
  var reduce = mm('(prefers-reduced-motion: reduce)').matches;
  var cv, g, W = 0, H = 0, P = [], S = [], raf = 0, last = 0, clock = 0, mx = -9999, my = -9999, HIST = 34;
  var LIGHT = ['214,165,28', '214,112,156', '108,85,198', '90,144,198', '95,163,95'], DARK = ['216,170,60', '214,120,165', '150,130,240', '110,165,225', '110,190,110'];

  function make() {
    var b = document.createElement('div'); b.className = 'bgblobs'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    cv = document.createElement('canvas'); cv.id = 'bgfx'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild); document.body.insertBefore(b, cv);
  }
  function spawn(p) { p.x = Math.random() * W; p.y = Math.random() * H; p.h = []; p.life = 4 + Math.random() * 7; p.c = Math.floor(Math.random() * 5); p.s = 26 + Math.random() * 30; return p; }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(30, Math.min(150, Math.round(W * H / 11000))); P = [];
    for (var i = 0; i < n; i++) spawn(P[i] = {});
    S = []; for (i = 0; i < Math.round(W * H / 6500); i++) S.push([Math.random() * W, Math.random() * H, 0.3 + Math.random() * 0.9, Math.random() * 6.28, 0.4 + Math.random() * 1.6]);
  }
  function active() { return !root.classList.contains('intro-on') && !document.hidden; }

  function frame(now) {
    raf = 0; if (!active()) return;
    if (now - last < 30) { raf = requestAnimationFrame(frame); return; }
    var dt = Math.min(0.06, (now - last) / 1000); last = now; clock += dt;
    var dark = mm('(prefers-color-scheme: dark)').matches, col = dark ? DARK : LIGHT, peak = dark ? 0.5 : 0.42, i, j, p;
    g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineWidth = 1.15;
    if (dark) for (i = 0; i < S.length; i++) {            /* faint stars, as on the opening screen */
      g.fillStyle = 'rgba(210,222,255,' + (0.16 + 0.26 * (0.5 + 0.5 * Math.sin(clock * S[i][4] + S[i][3]))).toFixed(3) + ')'; g.beginPath(); g.arc(S[i][0], S[i][1], S[i][2], 0, 6.2832); g.fill();
    }
    for (i = 0; i < P.length; i++) {
      p = P[i];
      var th = 2.2 * Math.sin(p.x * 0.0021 + clock * 0.05) + 1.8 * Math.cos(p.y * 0.0027 - clock * 0.04) + Math.sin((p.x + p.y) * 0.0015 + clock * 0.03);
      var vx = Math.cos(th) * p.s, vy = Math.sin(th) * p.s, dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 48400) { var k = (1 - d2 / 48400) * 90 / Math.sqrt(d2 + 60); vx += -dy * k + dx * k * 0.35; vy += dx * k + dy * k * 0.35; }   /* swirl round the pointer */
      p.x += vx * dt; p.y += vy * dt; p.life -= dt; p.h.push(p.x, p.y); if (p.h.length > HIST * 2) p.h.splice(0, 2);
      var n = p.h.length / 2, fade = Math.min(1, p.life / 1.2, n / 10);
      for (j = 0; j < 3; j++) {            /* three pieces, brighter towards the head */
        var a = Math.floor(n * j / 3), b = Math.min(n - 1, Math.floor(n * (j + 1) / 3)); if (b <= a) continue;
        g.strokeStyle = 'rgba(' + col[p.c] + ',' + (peak * fade * (j + 1) / 3).toFixed(3) + ')'; g.beginPath(); g.moveTo(p.h[2 * a], p.h[2 * a + 1]);
        for (var q = a + 1; q <= b; q++) g.lineTo(p.h[2 * q], p.h[2 * q + 1]);
        g.stroke();
      }
      if (n > 2) { g.fillStyle = 'rgba(' + col[p.c] + ',' + (peak * fade * 1.5).toFixed(3) + ')'; g.beginPath(); g.arc(p.x, p.y, 1.5, 0, 6.2832); g.fill(); }
      if (p.life <= 0 || p.x < -60 || p.x > W + 60 || p.y < -60 || p.y > H + 60) spawn(p);
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (reduce || raf || !active()) return; last = performance.now() - 31; raf = requestAnimationFrame(frame); }

  /* on entering the module the tiles of the table arrive one after another */
  function cascade() {
    if (reduce) return;
    [].forEach.call(document.querySelectorAll('#tab-table .tile'), function (t, i) {
      t.style.animation = 'tile-in .5s cubic-bezier(.2, .8, .25, 1) ' + Math.min(900, i * 16) + 'ms both';
      t.addEventListener('animationend', function () { t.style.animation = ''; }, { once: true });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    make(); size(); start();
    window.addEventListener('resize', function () { size(); });
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', function () { mx = my = -9999; });
    document.addEventListener('visibilitychange', start);
    window.addEventListener('qg-enter', function () { start(); cascade(); });
  });
})();
