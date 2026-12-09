/* v9, v32: opening screen. Floating element tiles of geometric quantities, the title, and the module cards. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* z: 1 near, 2 middle, 3 far.  x, y: centre of the tile in percent of the screen. */
  var TILES = [
    { z: 1, c: 'c6', x: 11, y: 30, tex: '\\Omega_{ab}', nm: 'Berry curvature' },
    { z: 1, c: 'c4', x: 89, y: 61, tex: 'g_{ab}', nm: 'Quantum metric' },
    { z: 2, c: 'c5', x: 24, y: 9, tex: '\\mathcal Q_{ab}', nm: 'Quantum geometric tensor' },
    { z: 2, c: 'c3', x: 77, y: 9, tex: '\\mathcal C_{abc}', nm: 'Quantum connection' },
    { z: 2, c: 'c6', x: 91, y: 27, tex: '\\partial_c\\Omega_{ab}', nm: 'Berry curvature dipole' },
    { z: 2, c: 'c4', x: 9, y: 68, tex: '\\partial_c g_{ab}', nm: 'Quantum metric dipole' },
    { z: 2, c: 'c7', x: 21, y: 89, tex: '\\mathcal L_{abc}', nm: '3-band loop' },
    { z: 2, c: 'c1', x: 80, y: 89, tex: 'G_{ab}', nm: 'Berry connection polarizability' },
    { z: 3, c: 'c6', x: 50, y: 7, tex: '\\partial_c\\partial_d\\Omega_{ab}', nm: 'Berry curvature quadrupole' },
    { z: 3, c: 'c4', x: 61, y: 94, tex: '\\partial_c\\partial_d g_{ab}', nm: 'Quantum metric quadrupole' },
    { z: 3, c: 'c7', x: 5, y: 10, tex: '\\mathcal L_{abcd}', nm: '4-band loop' },
    { z: 3, c: 'c3', x: 96, y: 91, tex: '\\mathcal C_{abc;d}', nm: '3-band quantum connection' },
    { z: 3, c: 'c5', x: 3, y: 49, tex: '\\mathcal D_{ab;cd}', nm: '2nd-order quantum connection' },
    { z: 3, c: 'c1', x: 97, y: 43, tex: '\\mathcal A^a_{mn}', nm: 'Berry connection' },
    { z: 3, c: 'c1', x: 39, y: 95, tex: '\\partial_a\\varepsilon', nm: 'Band velocity' },
    { z: 3, c: 'c5', x: 14, y: 9, tex: '\\tilde{\\mathcal A}^{(1,0)}', nm: 'Positional shift' },
    { z: 3, c: 'c3', x: 63, y: 5, tex: '\\tilde{\\mathcal A}^{(2,0)}', nm: 'Second-order cell' },
    { z: 3, c: 'c6', x: 95, y: 9, tex: '\\partial^3\\Omega', nm: 'Berry curvature octupole' },
    { z: 3, c: 'c1', x: 5, y: 91, tex: '\\partial^3\\varepsilon', nm: 'Nonlinear Drude' },
    { z: 3, c: 'c7', x: 38, y: 4, tex: '\\mathcal L\'\'_{abc}', nm: 'Loop, imaginary part' }
  ];

  function rnd(i, k) { var s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

  function buildSky() {
    var sky = document.getElementById('sky'); if (!sky || sky.childElementCount) return;
    TILES.forEach(function (t, i) {
      var el = document.createElement('div'); el.className = 'el z' + t.z + ' ' + t.c;
      var r = (rnd(i, 1) * 14 - 7).toFixed(1);
      el.style.cssText = '--x:' + t.x + '%;--y:' + t.y + '%;--d:' + (0.15 + t.z * 0.22 + rnd(i, 2) * 0.7).toFixed(2) + 's;--T:' + (7 + rnd(i, 3) * 7).toFixed(1) +
        's;--r:' + r + 'deg;--r0:' + (r * 3) + 'deg;--fx:' + (rnd(i, 4) * 22 - 11).toFixed(0) + 'px;--fy:' + (-8 - rnd(i, 5) * 18).toFixed(0) + 'px;' +
        '--lx:' + ((t.x - 50) * 0.03 * innerWidth).toFixed(0) + 'px;--ly:' + ((t.y - 50) * 0.03 * innerHeight).toFixed(0) + 'px';
      var box = document.createElement('div');
      box.innerHTML = '<span class="no">' + (i + 1) + '</span><span class="sym"></span><span class="nm">' + t.nm + '</span>';
      if (window.katex) window.katex.render(t.tex, box.querySelector('.sym'), { throwOnError: false }); else box.querySelector('.sym').textContent = t.nm[0];
      el.appendChild(box); sky.appendChild(el);
    });
  }

  /* v32: animated sky. Stars fly towards the viewer; a wireframe torus (the Brillouin zone) turns behind the title;
     on leaving, the stars stretch into streaks. */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv, g, W = 0, H = 0, stars = [], raf = 0, last = 0, clock = 0, warp = 0, warpOn = false, pmx = 0, pmy = 0, tmx = 0, tmy = 0, shoot = null, nextShoot = 3;
  var ZMIN = 0.3, TU = 60, TV = 22;

  function newStar(s, far) {
    s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = far ? 1 : ZMIN + Math.random() * (1 - ZMIN);
    s.ph = Math.random() * 6.2832; s.tw = 0.6 + Math.random() * 2.2; s.px = null;
    var m = Math.random(); s.c = m < 0.2 ? '188,208,255' : (m > 0.9 ? '255,226,196' : '255,255,255'); s.big = Math.random() < 0.06;
    return s;
  }

  function sizeSky() {
    cv = document.getElementById('stars'); if (!cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(1100, Math.round(W * H / 1700)); stars = [];
    for (var i = 0; i < n; i++) stars.push(newStar({}, false));
  }

  function drawTorus(cx, cy) {
    var S = Math.min(W, H) * 0.46, a = 1.02 + 0.16 * Math.sin(clock * 0.11), b = clock * 0.16, c = clock * 0.07;
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    var P = [], u, v, i, j;
    for (i = 0; i < TU; i++) for (j = 0; j < TV; j++) {
      u = i / TU * 6.2832; v = j / TV * 6.2832;
      var r = 1 + 0.4 * Math.cos(v), x = r * Math.cos(u), y = r * Math.sin(u), z = 0.4 * Math.sin(v);
      var x1 = x * cb - y * sb, y1 = x * sb + y * cb;            /* spin about the axis */
      var y2 = y1 * ca - z * sa, z2 = y1 * sa + z * ca;          /* tilt */
      var x3 = x1 * cc + z2 * sc, z3 = -x1 * sc + z2 * cc;       /* slow precession */
      var k = 1 / (1 + z3 * 0.28);
      P.push([cx + x3 * k * S, cy + y2 * k * S, z3, Math.cos(2 * u + 3 * v - clock * 1.1)]);
    }
    var paths = [[], [], []];
    function seg(p, q) { var d = (p[2] + q[2]) / 2; paths[d > 0.45 ? 0 : (d > -0.45 ? 1 : 2)].push(p, q); }
    for (i = 0; i < TU; i++) for (j = 0; j < TV; j++) {
      var p0 = P[i * TV + j]; seg(p0, P[i * TV + (j + 1) % TV]); seg(p0, P[((i + 1) % TU) * TV + j]);
    }
    var al = [0.045, 0.085, 0.15]; g.lineWidth = 0.7;
    for (i = 0; i < 3; i++) {
      g.strokeStyle = 'rgba(140,165,255,' + (al[i] * (1 - warp)).toFixed(3) + ')'; g.beginPath();
      for (j = 0; j < paths[i].length; j += 2) { g.moveTo(paths[i][j][0], paths[i][j][1]); g.lineTo(paths[i][j + 1][0], paths[i][j + 1][1]); }
      g.stroke();
    }
    /* a wave of light running over the surface */
    for (i = 0; i < P.length; i++) {
      var w = P[i][3]; if (w < 0.72) continue;
      g.globalAlpha = (w - 0.72) / 0.28 * (0.5 - 0.3 * P[i][2]) * 0.55 * (1 - warp);
      g.fillStyle = P[i][2] < 0 ? '#cfe0ff' : '#c9a8ff'; g.beginPath(); g.arc(P[i][0], P[i][1], 1.25, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0; if (!root.classList.contains('intro-on') || !g) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; clock += dt;
    if (warpOn) warp = Math.min(1, warp + dt * 1.9);
    pmx += (tmx - pmx) * 0.06; pmy += (tmy - pmy) * 0.06;
    var cx = W / 2 + pmx * 46, cy = H / 2 + pmy * 46, sp = 0.012 + warp * warp * 1.5, i, s;
    g.clearRect(0, 0, W, H);
    drawTorus(W / 2 + pmx * 18, H * 0.47 + pmy * 18);
    g.lineCap = 'round';
    for (i = 0; i < stars.length; i++) {
      s = stars[i]; s.z -= dt * sp; if (s.z < ZMIN * (1 - 0.8 * warp)) newStar(s, true);
      var x = cx + s.x / s.z * W / 2, y = cy + s.y / s.z * H / 2, d = 1 - s.z;
      var rad = (s.big ? 1.5 : 0.35) + d * 1.5, al = Math.min(1, 0.16 + d * 1.5) * (0.62 + 0.38 * Math.sin(clock * s.tw + s.ph)) * Math.min(1, (1 - s.z) * 9);
      if (warp > 0.02 && s.px !== null) {
        g.strokeStyle = 'rgba(' + s.c + ',' + Math.min(1, al + warp * 0.4).toFixed(3) + ')'; g.lineWidth = rad * (1 + warp);
        g.beginPath(); g.moveTo(s.px, s.py); g.lineTo(x, y); g.stroke();
      } else {
        g.fillStyle = 'rgba(' + s.c + ',' + al.toFixed(3) + ')'; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill();
        if (s.big) { g.fillStyle = 'rgba(' + s.c + ',' + (al * 0.16).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, rad * 3.4, 0, 6.2832); g.fill(); }
      }
      s.px = x; s.py = y;
    }
    /* shooting star */
    nextShoot -= dt;
    if (!shoot && nextShoot < 0 && !warpOn) { shoot = { x: W * (0.1 + Math.random() * 0.8), y: H * Math.random() * 0.35, a: 0.35 + Math.random() * 0.5, t: 0, v: 900 + Math.random() * 500, dir: Math.random() < 0.5 ? -1 : 1 }; nextShoot = 4 + Math.random() * 6; }
    if (shoot) {
      shoot.t += dt; var L = 190, hx = shoot.x + shoot.dir * Math.cos(shoot.a) * shoot.v * shoot.t, hy = shoot.y + Math.sin(shoot.a) * shoot.v * shoot.t;
      var tx = hx - shoot.dir * Math.cos(shoot.a) * L, ty = hy - Math.sin(shoot.a) * L, life = 1 - shoot.t / 0.85;
      if (life <= 0) shoot = null; else {
        var gr = g.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(225,235,255,' + (0.9 * Math.sin(life * 3.1416)).toFixed(3) + ')');
        g.strokeStyle = gr; g.lineWidth = 1.6; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
      }
    }
    if (!reduce) raf = requestAnimationFrame(frame);
  }
  function startSky() { sizeSky(); warp = 0; warpOn = false; last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }

  var built = false, listening = false;
  function build() {
    if (built) return; built = true;
    buildSky(); startSky();
    if (window.katex) [].forEach.call(document.querySelectorAll('#intro [data-tex]'), function (e) { if (!e.firstChild) window.katex.render(e.getAttribute('data-tex'), e, { throwOnError: false }); });
    var intro = document.getElementById('intro');
    if (listening) return; listening = true;
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches && !reduce;
    if (fine) intro.addEventListener('mousemove', function (e) {
      tmx = 0.5 - e.clientX / innerWidth; tmy = 0.5 - e.clientY / innerHeight;
      intro.style.setProperty('--mx', tmx.toFixed(3)); intro.style.setProperty('--my', tmy.toFixed(3));
      /* the card under the pointer tilts towards it and carries a spot of light */
      var card = e.target.closest ? e.target.closest('button.mod') : null;
      if (card) {
        var r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--px', (px * 100).toFixed(1) + '%'); card.style.setProperty('--py', (py * 100).toFixed(1) + '%');
        card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg'); card.style.setProperty('--rx', ((0.5 - py) * 9).toFixed(2) + 'deg');
      }
    });
    /* once a card has arrived, drop its entrance animation so that hover transforms apply */
    intro.addEventListener('animationend', function (e) { if (e.animationName === 'up' && e.target.classList.contains('mod')) e.target.classList.add('in'); });
    window.addEventListener('resize', function () { if (root.classList.contains('intro-on')) { sizeSky(); if (reduce) frame(performance.now()); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && root.classList.contains('intro-on') && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  }

  function leave() {
    var intro = document.getElementById('intro'); if (intro.classList.contains('leaving')) return;
    intro.classList.add('leaving'); root.classList.add('intro-out'); warpOn = true;
    window.scrollTo(0, 0);
    setTimeout(function () { root.classList.remove('intro-on'); intro.classList.remove('leaving'); window.dispatchEvent(new Event('qg-enter')); }, 800);
    setTimeout(function () { root.classList.remove('intro-out'); }, 1600);
  }

  function show() {
    var intro = document.getElementById('intro'), sky = document.getElementById('sky');
    built = false; sky.innerHTML = ''; root.classList.remove('intro-out');
    /* restart the entrance animations */
    var hero = intro.querySelector('.hero'), clone = hero.cloneNode(true); hero.parentNode.replaceChild(clone, hero);
    [].forEach.call(clone.querySelectorAll('.mod.in'), function (m) { m.classList.remove('in'); });
    root.classList.add('intro-on'); history.replaceState(null, '', location.pathname + location.search); build(); wire();
    window.dispatchEvent(new Event('qg-home'));
  }

  function wire() {
    var b = document.getElementById('enter-transport'); if (b) b.addEventListener('click', leave);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wire();
    var home = document.getElementById('home'); if (home) home.addEventListener('click', show);
    if (root.classList.contains('intro-on')) build();
  });
})();
