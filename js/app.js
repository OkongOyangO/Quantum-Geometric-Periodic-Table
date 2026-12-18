/* Page logic: formalism picker -> periodic table -> layer detail. State lives in the URL hash. */
(function () {
  'use strict';
  var C = window.QGPT_CONTENT, E = window.QGPT_ENGINE, R = window.QGPT_REFS;
  var DEFAULTS = { f: 'adiabatic', N: 2, L: 2, nmax: 3, lmax: 3, geo: 0, tau: 0, tab: 'table' }, state = {};
  for (var kd in DEFAULTS) state[kd] = DEFAULTS[kd];
  var NMAX_CAP = 6, LMAX_CAP = 8; /* v16: rows and columns are added with the + buttons, removed with the x on the headers */

  function $(s, el) { return (el || document).querySelector(s); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function tex(s, display) {
    try { return katex.renderToString(s, { displayMode: !!display, throwOnError: false, strict: 'ignore' }); }
    catch (err) { return '<code>' + s + '</code>'; }
  }
  function prose(node) {
    renderMathInElement(node, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
  }
  function fById(id) { return C.formalisms.filter(function (f) { return f.id === id; })[0]; }
  /* v20: a formalism with sameAs takes the derivation text it does not define from that formalism */
  C.formalisms.forEach(function (f) { if (f.sameAs) { var t = fById(f.sameAs); for (var k in t) if (!(k in f)) f[k] = t[k]; } });
  /* v36: section numbers of the submitted paper (main text and Supplemental Material, as submitted 2026-12).
   * With window.QGPT_PUBLIC set (the "submitted" public build), derivations are replaced by these pointers. */
  var PUB = window.QGPT_PUBLIC || null;
  /* v38: PUB.noCells = the public build without the cell page and without the cells written in geometric quantities */
  var NOCELLS = !!(PUB && PUB.noCells);
  function smLayerRef(ing, fid) {
    var s = ['S2 (velocity and Berry connection)', 'S7 (layer coefficients)'];
    if (ing.cells.length) s.push('S3 (from the dressed projector to the dressed Berry connection)');
    if (ing.df.length) s.push(fid === 'rta' ? 'S6 (relaxation toward the bare state)' : 'S5 (coupling to a fermionic bath)');
    s.sort();   /* "S2 (", "S3 (", ... sort by section number */
    return 'Sec.\u00a0II of the paper and Supplemental Material, Secs.\u00a0' + s.join(', ');
  }
  var SM_CELL_REF = 'Sec.\u00a0III of the paper and Supplemental Material, Sec.\u00a0S3 (from the dressed projector to the dressed Berry connection)';
  function tauTex(k) { return k === 0 ? '\\tau^{0}' : k === 1 ? '\\tau' : '\\tau^{' + k + '}'; }

  var TABS = NOCELLS ? ['table', 'about'] : ['table', 'blocks', 'about'], cellSel = { N: 2, r: 0 }, CMAX = 4;
  /* ---------- hash ---------- */
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    /* v23: a setting the address leaves out is at its default, so back/forward restores the whole view */
    if (/(^|&)f=/.test(h)) { state.geo = 0; state.tau = 0; state.tab = 'table'; cellSel = { N: 2, r: 0 }; }
    h.split('&').forEach(function (kv) {
      var p = kv.split('=');
      if (p[0] === 'tab' && TABS.indexOf(p[1]) >= 0) state.tab = p[1];
      if (p[0] === 'cell') { var c = (p[1] || '').split(/,|%2C/i), cn = parseInt(c[0], 10), cr = parseInt(c[1], 10); if (cn >= 1 && cr >= 0 && cn + cr <= CMAX) cellSel = { N: cn, r: cr }; }
      if (p[0] === 'f' && fById(p[1]) && !fById(p[1]).disabled) state.f = p[1];
      if (p[0] === 'N' || p[0] === 'L' || p[0] === 'nmax' || p[0] === 'lmax' || p[0] === 'geo' || p[0] === 'tau') { var v = parseInt(p[1], 10); if (!isNaN(v)) state[p[0]] = v; }
    });
    state.nmax = Math.min(NMAX_CAP, Math.max(1, state.nmax));
    state.N = Math.min(state.nmax, Math.max(1, state.N));
    state.lmax = Math.min(LMAX_CAP, Math.max(1, state.lmax));
    state.L = Math.min(state.lmax, Math.max(0, state.L));
    if (NOCELLS) state.geo = 0;
  }
  function writeHash() {
    if (document.documentElement.classList.contains('intro-on')) return; /* the opening screen keeps the address bare */
    var h = '#f=' + state.f + '&N=' + state.N + '&L=' + state.L + '&nmax=' + state.nmax + '&lmax=' + state.lmax + (state.geo ? '&geo=1' : '') + (state.tau ? '&tau=1' : '')
      + (state.tab !== 'table' ? '&tab=' + state.tab : '') + (cellSel.N !== 2 || cellSel.r !== 0 ? '&cell=' + cellSel.N + ',' + cellSel.r : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  /* ---------- formalism picker ---------- */
  /* v20: three main formalisms as in Table II of the paper; the chosen one widens and shows its sub-options */
  var GROUPS = [{ g: 'Density matrix', nm: 'Density matrix' }, { g: 'Semiclassical', nm: 'Semiclassics' }, { g: 'Green\u2019s function', nm: 'Green\u2019s function' }];
  /* v23: the sub-option last used in each main formalism survives a reload (kept for this browser tab only) */
  var lastInGroup = {};
  try { var lg = JSON.parse(sessionStorage.getItem('qgpt-last') || '{}'); for (var k0 in lg) if (fById(lg[k0]) && !fById(lg[k0]).disabled && fById(lg[k0]).group === k0) lastInGroup[k0] = lg[k0]; } catch (e0) {}
  function renderFormalisms() {
    var box = $('#formalisms'), cur = fById(state.f); lastInGroup[cur.group] = cur.id;
    try { sessionStorage.setItem('qgpt-last', JSON.stringify(lastInGroup)); } catch (e1) {}
    if (!box.dataset.built) {
      box.dataset.built = '1'; box.innerHTML = '';
      GROUPS.forEach(function (G) {
        var fs = C.formalisms.filter(function (f) { return f.group === G.g; });
        var card = el('div', { class: 'gcard', 'data-g': G.g });
        var head = el('button', { type: 'button', class: 'ghead', 'aria-expanded': 'false' }, '<span class="gnm">' + G.nm + '</span><span class="gcount">' + fs.length + ' option' + (fs.length > 1 ? 's' : '') + '</span>');
        head.addEventListener('click', function () { if (cur && fById(state.f).group === G.g) return; state.f = lastInGroup[G.g] || fs[0].id; update(); });
        var subs = el('div', { class: 'subs', role: 'radiogroup', 'aria-label': G.nm });
        fs.forEach(function (f) {
          var b = el('button', { type: 'button', class: 'fcard' + (f.disabled ? ' off' : ''), role: 'radio', 'data-f': f.id }, '<span class="nm">' + f.name + '</span><span class="eq">' + f.eq + '</span>');
          if (f.disabled) { b.disabled = true; b.title = 'Only the second-order row of Table II is in the paper; not available at general order yet.'; }
          else b.addEventListener('click', function () { state.f = f.id; update(); });
          subs.appendChild(b);
        });
        card.appendChild(head); card.appendChild(subs); box.appendChild(card);
      });
      prose(box);
    }
    var was = box.querySelector('.gcard.on'), on = box.querySelector('.gcard[data-g="' + cur.group + '"]');
    box.querySelectorAll('.gcard').forEach(function (c) { var o = c === on; c.classList.toggle('on', o); c.querySelector('.ghead').setAttribute('aria-expanded', String(o)); });
    box.querySelectorAll('.fcard').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.f === state.f)); });
    if (was !== on) setTimeout(function () { fitEqs(box); }, 460); else fitEqs(box);
  }
  /* v19: each card's formula stays on one line; shrink it if the card is narrow */
  function fitEqs(box) {
    box.querySelectorAll('.gcard.on .fcard .eq').forEach(function (e) {
      e.style.fontSize = ''; var fs = parseFloat(getComputedStyle(e).fontSize);
      while (e.scrollWidth > e.clientWidth + 0.5 && fs > 9) { fs -= 0.5; e.style.fontSize = fs + 'px'; }
    });
  }

  /* ---------- motion ----------
   * Tiles slide from their old place to the new one (FLIP); new tiles and headers fade in.
   * Nothing moves when the reader asks for reduced motion. */
  var EASE = 'cubic-bezier(.22,.8,.24,1)', lastHeadKey = null, lastDetailKey = null, lastTau = null, lastF = null, lastRule = null, lastPeekNL = null;
  function still() { return !Element.prototype.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function snapshot(g) {
    var o = {}, r0 = { left: 0, top: 0 }; /* window coordinates: the grid itself may move when the axis is switched */
    g.querySelectorAll('.tile[data-n]').forEach(function (t) { var r = t.getBoundingClientRect(); o[t.dataset.n + ',' + t.dataset.l] = { x: r.left - r0.left, y: r.top - r0.top, off: t.classList.contains('off') }; });
    return o;
  }
  function flip(g, before, headKey) {
    var first = lastHeadKey === null, heads = headKey !== lastHeadKey; lastHeadKey = headKey;
    if (first || still()) return;
    var r0 = { left: 0, top: 0 };
    g.querySelectorAll('.tile[data-n]').forEach(function (t) {
      var b = before[t.dataset.n + ',' + t.dataset.l], r = t.getBoundingClientRect();
      if (!b) { var from = pendingReveal === 'L' ? 'translateX(-28px) scale(.9)' : pendingReveal === 'N' ? 'translateY(-24px) scale(.9)' : 'scale(.92)';
        var dl = pendingReveal === 'N' ? 45 * (+t.dataset.l) : 60 * (+t.dataset.n - 1);
        t.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, delay: dl, fill: 'backwards' }); return; }
      var dx = b.x - (r.left - r0.left), dy = b.y - (r.top - r0.top);
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) t.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 460, easing: EASE, delay: 25 * (+t.dataset.n - 1), fill: 'backwards' });
      else if (b.off !== t.classList.contains('off')) t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    });
    if (heads) g.querySelectorAll('.colhead .pill').forEach(function (h) { h.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE }); });
  }
  function reveal(node, dy) { if (node && !still()) node.animate([{ opacity: 0, transform: 'translateY(' + (dy || 0) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE }); }

  /* v14: the table shows four rows; more rows scroll inside it, under the pinned column headers */
  var ROWS_SHOWN = 4;
  function sizeScroller(g, nmax) {
    var sc = g.parentNode;
    g.style.gridTemplateRows = 'auto repeat(' + nmax + ', minmax(104px, auto))' + (state.nmax < NMAX_CAP ? ' 40px' : '');
    var t1 = g.querySelector('.tile[data-n="1"]'); if (!t1) return;
    var last = g.querySelector('.tile[data-n="' + Math.min(ROWS_SHOWN, nmax) + '"]'), rowH = t1.offsetHeight + 6;
    var h = last.offsetTop + last.offsetHeight + (ROWS_SHOWN - Math.min(ROWS_SHOWN, nmax)) * rowH + 4 + (sc.offsetHeight - sc.clientHeight);
    sc.style.height = h + 'px';
  }

  /* v16: add a row or a column; the new tiles cascade in, and the table scrolls to show them */
  var pendingReveal = null;
  function grow(which) {
    if (which === 'L') state.lmax = Math.min(LMAX_CAP, state.lmax + 1); else state.nmax = Math.min(NMAX_CAP, state.nmax + 1);
    pendingReveal = which; update();
  }
  /* remove rows N > to, or layers L > to: the doomed tiles shrink away first */
  function cut(which, to) {
    var g = $('#grid'), doomed = [];
    g.querySelectorAll('.tile[data-n]').forEach(function (t) { if (which === 'N' ? +t.dataset.n > to : +t.dataset.l > to) doomed.push(t); });
    g.querySelectorAll(which === 'N' ? '.rowhead[data-row]' : '.colhead[data-col]').forEach(function (h) {
      var v = which === 'N' ? +h.dataset.row : (state.tau ? 1 - (+h.dataset.col) : +h.dataset.col); if (v > to) doomed.push(h);
    });
    function done() {
      if (which === 'N') { state.nmax = to; state.N = Math.min(state.N, to); } else { state.lmax = to; state.L = Math.min(state.L, to); }
      update();
    }
    if (still() || !doomed.length) return done();
    var ran = false; function once() { if (!ran) { ran = true; done(); } }
    doomed.forEach(function (t, k) { t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }], { duration: 220, easing: 'ease-in', delay: 12 * (k % 8), fill: 'forwards' }); });
    setTimeout(once, 330); /* a timer, not onfinish: animations stall in a background tab */
  }
  /* the + buttons light up when the table is scrolled to their edge */
  function edgeState() {
    var sc = $('#gridscroll'); if (!sc) return;
    sc.classList.toggle('at-right', sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 48);
    sc.classList.toggle('at-bottom', sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 48);
  }
  function revealNew(which) {
    var sc = $('#gridscroll'); if (!sc) return;
    if (which === 'L') sc.scrollTo({ left: sc.scrollWidth, behavior: still() ? 'auto' : 'smooth' });
    else sc.scrollTo({ top: sc.scrollHeight, behavior: still() ? 'auto' : 'smooth' });
  }

  /* ---------- grid ---------- */
  function renderGrid() {
    var g = $('#grid'), nmax = state.nmax, lmax = state.lmax, dyn = E.FORMALISMS[state.f].dynamic;
    var before = snapshot(g), headKey = (state.tau ? 't' : 'l') + nmax + ',' + lmax;
    /* columns: layers L = 0..lmax, or powers of tau from tau^nmax down to tau^(1-lmax) */
    var byTau = !!state.tau, cols = [], c;
    if (byTau) for (c = nmax; c >= 1 - lmax; c--) cols.push(c); else for (c = 0; c <= lmax; c++) cols.push(c);
    var selOld = g.querySelector('.tile[aria-selected="true"]'), selAt = selOld && lastTau !== null && lastTau !== state.tau ? selOld.getBoundingClientRect() : null;
    /* v33: where the selection ring was, so that it can glide to the new tile */
    var ringFrom = selOld ? { x: selOld.offsetLeft, y: selOld.offsetTop, w: selOld.offsetWidth, h: selOld.offsetHeight } : null;
    var sameLayout = headKey === lastHeadKey, fChanged = lastF !== null && lastF !== state.f; lastF = state.f;
    /* v10: one tile width for both alignments, set by the wider one (nmax + lmax columns) */
    var maxCols = 8, avail = g.parentNode.clientWidth - 44 - 40 - 6 * (maxCols + 1); /* v16: fixed reference, so adding a row or a column never resizes the tiles */
    var colw = Math.max(152, Math.min(220, Math.floor(avail / maxCols)));
    var addL = state.lmax < LMAX_CAP, addN = state.nmax < NMAX_CAP;
    g.style.gridTemplateColumns = '44px repeat(' + cols.length + ', ' + colw + 'px)' + (addL ? ' 40px' : '');
    lastTau = state.tau; g.innerHTML = '';
    g.appendChild(el('div', { class: 'colhead' }, ''));
    cols.forEach(function (c) {
      /* x on a column: drop this column and every column after it. Aligned by tau only the negative powers can go (they belong to L alone) */
      var cutL = byTau ? (c <= -1 ? -c : null) : (c >= 2 ? c - 1 : null);
      var x = cutL !== null ? '<button type="button" class="cut" data-cut="L" data-to="' + cutL + '" aria-label="Remove this column and the ones after it">\u00d7</button>' : '';
      /* v18: the x sits inside the pill */
      g.appendChild(el('div', { class: 'colhead', 'data-col': c }, '<span class="pill ' + (byTau ? 'tau' : 'g' + Math.min(c, 7)) + (x ? ' hascut' : '') + '">'
        + tex(byTau ? tauTex(c) : 'L=' + c) + x + '</span>'));
    });
    for (var N = 1; N <= nmax; N++) {
      g.appendChild(el('div', { class: 'rowhead', 'data-row': N }, '<span class="pill rowpill' + (N >= 2 ? ' hascut' : '') + '">' + tex('N=' + N)
        + (N >= 2 ? '<button type="button" class="cut" data-cut="N" data-to="' + (N - 1) + '" aria-label="Remove this row and the ones below it">\u00d7</button>' : '') + '</span>'));
      for (var q = 0; q < cols.length; q++) {
        var L = byTau ? N - cols[q] : cols[q], corner = tex(byTau ? 'L=' + L : tauTex(N - L));
        if (L < 0 || L > lmax) { g.appendChild(el('div', { class: 'tile empty' }, '')); continue; }
        if (L > N && !dyn) {
          g.appendChild(el('div', { class: 'tile off', 'data-n': N, 'data-l': L, title: 'Not fixed by the relaxation equation of this formalism' }, '<span class="pow">' + corner + '</span><span class="sum">' + tex('\\mathcal O(' + tauTex(N - L) + ')') + '</span>'));
          continue;
        }
        var terms = E.layer(state.f, N, L), sum = E.summary(terms);
        var named = C.named[N + ',' + L];
        var t = el('button', {
          type: 'button', class: 'tile g' + Math.min(L, 7), role: 'gridcell', 'data-n': N, 'data-l': L,
          'aria-selected': String(N === state.N && L === state.L),
          'aria-label': 'Order E^' + N + ', tau^' + (N - L) + (named ? ', ' + named.name : '')
        }, '<span class="pow">' + corner + '</span>' + /* v18: no star for named responses */
          '<span class="sum">' + (sum.length ? sum.map(function (s, q) { return tex((q ? '+' : '') + s); }).join('<br>') : tex('0')) + '</span>');
        (function (N, L) { t.addEventListener('click', function () { state.N = N; state.L = L; update(); }); })(N, L);
        g.appendChild(t);
      }
    }
    if (addL) { var bl = el('button', { type: 'button', class: 'addbtn addL', 'aria-label': 'Add a layer' }, '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="lbl">+&thinsp;' + tex('L') + '</span>'); bl.style.gridColumn = (cols.length + 2) + ''; bl.style.gridRow = '1 / span ' + (nmax + 1); g.appendChild(bl); }
    if (addN) { var bn = el('button', { type: 'button', class: 'addbtn addN', 'aria-label': 'Add an order in E' }, '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="lbl">+&thinsp;' + tex('N') + '</span>'); bn.style.gridColumn = '2 / span ' + cols.length; bn.style.gridRow = (nmax + 2) + ''; g.appendChild(bn); }
    g.querySelectorAll('.addbtn').forEach(function (b) { b.addEventListener('click', function () { grow(b.classList.contains('addL') ? 'L' : 'N'); }); });
    g.querySelectorAll('.cut').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); cut(b.dataset.cut, parseInt(b.dataset.to, 10)); }); });
    document.querySelectorAll('#align button').forEach(function (b) { b.setAttribute('aria-pressed', String(parseInt(b.dataset.ax, 10) === (byTau ? 1 : 0))); });
    sizeScroller(g, nmax);
    edgeState();
    /* v10: on a switch of the axis, keep the selected tile where it was in the window */
    var selNew = selAt && g.querySelector('.tile[aria-selected="true"]');
    if (selNew) {
      var board = g.parentNode; g.style.marginLeft = '0px'; g.style.paddingRight = '0px'; board.scrollLeft = 0;
      var shift = selNew.getBoundingClientRect().left - selAt.left;
      if (shift < 0) g.style.marginLeft = (-shift) + 'px'; else { g.style.paddingRight = shift + 'px'; board.scrollLeft = shift; }
      var dy = selNew.getBoundingClientRect().top - selAt.top; if (Math.abs(dy) > 0.5) window.scrollBy(0, dy);
    }
    /* v33: one ring marks the selection. It glides from the old tile to the new one, and the new tile gives a little */
    var selT = g.querySelector('.tile[aria-selected="true"]');
    if (selT) {
      var ring = el('div', { class: 'selring', 'aria-hidden': 'true' }, ''), to = { x: selT.offsetLeft, y: selT.offsetTop, w: selT.offsetWidth, h: selT.offsetHeight };
      var box4 = function (b) { return { left: (b.x - 4) + 'px', top: (b.y - 4) + 'px', width: (b.w + 8) + 'px', height: (b.h + 8) + 'px' }; }, t4 = box4(to);
      ring.style.cssText = 'left:' + t4.left + ';top:' + t4.top + ';width:' + t4.width + ';height:' + t4.height;
      g.appendChild(ring);
      if (!still() && lastHeadKey !== null) {
        if (sameLayout && ringFrom && (ringFrom.x !== to.x || ringFrom.y !== to.y)) {
          ring.animate([box4(ringFrom), t4], { duration: 380, easing: 'cubic-bezier(.3,1.32,.5,1)' });
          selT.animate([{ transform: 'scale(.965)' }, { transform: 'scale(1.03)', offset: 0.55 }, { transform: 'none' }], { duration: 400, easing: 'ease-out' });
        } else if (!sameLayout) ring.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 560 });
      }
    }
    flip(g, before, headKey);
    /* v33: on a change of formalism the contents of the tiles come in as a wave from the left */
    if (fChanged && sameLayout && !still()) g.querySelectorAll('.tile[data-n] .sum').forEach(function (x) {
      x.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE, delay: 28 * (+x.parentNode.dataset.l), fill: 'backwards' });
    });
    /* v17: legend under the table removed at the human's request */
  }

  /* ---------- references ---------- */
  function refHtml(key) {
    var r = R[key]; if (!r) return key;
    var au = r.author.split(' and ').map(function (a) { return a.split(',')[0].trim(); });
    var names = au.length > 3 ? au[0] + ' et al.' : au.join(', ');
    var where = r.journal ? '<em>' + r.journal + '</em> ' + (r.volume ? '<b>' + r.volume + '</b>, ' : '') + (r.pages || '') : (r.eprint ? 'arXiv:' + r.eprint : '');
    var url = r.doi ? 'https://doi.org/' + r.doi : (r.eprint ? 'https://arxiv.org/abs/' + r.eprint : null);
    var s = names + ', \u201c' + r.title + ',\u201d ' + where + ' (' + r.year + ')';
    return url ? s + ' <a href="' + url + '" target="_blank" rel="noopener">link</a>' : s;
  }
  function refList(keys) {
    var seen = {}, out = '';
    keys.forEach(function (k) { if (!seen[k] && R[k]) { seen[k] = 1; out += '<li>' + refHtml(k) + '</li>'; } });
    return out ? '<ol class="refs">' + out + '</ol>' : '<p class="muted">No reference attached to this layer in the paper.</p>';
  }

  /* ---------- detail ---------- */
  function cellInfo(j, r) {
    var c = C.cells[j + ',' + r];
    if (c) return c;
    /* @cells-begin */
    if (j === 1) return { tex: '\\tilde{\\mathcal A}^{(1,' + r + ')}_{a;b}=2\\,\\mathrm{Re}\\bigl[(-i)^{' + r + '}\\mathcal Q^{(' + (r + 1) + ')}_{ab}\\bigr]\\propto ' + (r % 2 ? '\\Omega' : 'g') + '^{(' + (r + 1) + ')}_{ab}' };
    /* @cells-end */
    return null;
  }
  /* v12: small box that stays in the window and shows the expression of the selected tile */
  var lastPeekKey = null;
  /* shrink the expression until its widest line fits the box (not below 0.62 of the normal size; past that it scrolls) */
  function fitPeek(box) {
    var e = box.querySelector('.expr'); if (!e) return; e.style.fontSize = '';
    var cw = e.clientWidth, sw = e.scrollWidth; if (!cw || sw <= cw + 1) return;
    e.style.fontSize = Math.max(0.7, 0.9 * cw / sw).toFixed(3) + 'em';
  }
  /* lhs = t1 + t2 ...: one term per line, the = and the signs in one column. A term whose outermost
   * \bigl[ ... \bigr] holds a sum is broken inside the bracket, one summand per line, indented. */
  function splitTop(x) {
    var out = [], depth = 0, big = 0, cur = '', k = 0;
    while (k < x.length) {
      if (x.substr(k, 6) === '\\bigl[') { big++; cur += '\\bigl['; k += 6; continue; }
      if (x.substr(k, 6) === '\\bigr]') { big--; cur += '\\bigr]'; k += 6; continue; }
      var ch = x.charAt(k);
      if (ch === '{') depth++; else if (ch === '}') depth--;
      if ((ch === '+' || ch === '-') && !depth && !big && cur.length && !/[\^_{(]$/.test(cur)) { out.push(cur); cur = ''; }
      cur += ch; k++;
    }
    if (cur) out.push(cur);
    return out;
  }
  function termLines(p) {
    var a = p.indexOf('\\bigl['); if (a < 0) return [p];
    var depth = 0, k = a + 6, b = -1;
    for (; k < p.length; k++) {
      if (p.substr(k, 6) === '\\bigl[') { depth++; k += 5; continue; }
      if (p.substr(k, 6) === '\\bigr]') { if (!depth) { b = k; break; } depth--; k += 5; }
    }
    if (b < 0) return [p];
    var inner = splitTop(p.slice(a + 6, b)); if (inner.length < 2) return [p];
    var lines = [p.slice(0, a + 6) + inner[0]];
    for (var q = 1; q < inner.length; q++) lines.push('\\qquad{}' + inner[q] + (q === inner.length - 1 ? p.slice(b) : ''));
    return lines;
  }
  function peekTex(lhs, parts) {
    var l = lhs.replace(/=$/, ''), rows = [];
    parts.forEach(function (p, k) {
      var ls = termLines(p);
      ls.forEach(function (x, q) {
        if (q) { rows.push('&' + x); return; }
        if (!k) { rows.push(l + '&=' + x); return; }
        var sign = x.charAt(0) === '-' ? '-' : '+';
        rows.push('&{}' + sign + x.replace(/^[+-]/, ''));
      });
    });
    return '\\begin{aligned}' + rows.join('\\\\') + '\\end{aligned}';
  }

  function renderPeek() {
    var box = $('#peek'); if (!box) return;
    var f = fById(state.f), N = state.N, L = state.L, k = N - L, terms = E.layer(state.f, N, L), ing = E.ingredients(terms), named = C.named[N + ',' + L];
    var fam = L === 0 ? 'Nonlinear Drude' : L === 1 ? 'Berry curvature multipole' : 'Dressed Berry connection multipoles';
    var lhs = '\\sigma^{(' + N + ')}_{a;' + (N === 1 ? 'c_1' : N === 2 ? 'c_1c_2' : 'c_1\\cdots c_{' + N + '}') + '}\\Big\\rvert_{' + tauTex(k) + '}=';
    var hasCell = ing.cells.length > 0, geo = state.geo && hasCell ? E.layerTexGeo(terms, lhs) : null;
    var h = '<div class="peekhead"><span class="peekname">' + (named ? named.name : fam) + '</span><span class="tag">' + f.name + '</span>' +
      (hasCell && !NOCELLS ? '<div class="seg" role="group" aria-label="Form of the expression">' +
        '<button type="button" data-geo="0" aria-pressed="' + (!state.geo) + '">In cells ' + tex('\\tilde{\\mathcal A}^{(N,r)}') + '</button>' +
        '<button type="button" data-geo="1" aria-pressed="' + (!!state.geo) + '">Geometric quantities</button></div>' : '') +
      '<a class="more" href="#detail">Details &darr;</a></div>';
    h += '<div class="expr">' + (terms.length ? tex(peekTex(lhs, E.layerParts(terms, !!geo)), true) : '<span class="muted">' + (L > N ? 'Not fixed by the relaxation equation of this formalism.' : 'No contribution in this formalism.') + '</span>') + '</div>';
    if (geo && geo.missing.length) h += '<p class="note">Not tabulated in the paper, left as cells: ' + geo.missing.map(function (m) { return tex('\\tilde{\\mathcal A}^{(' + m + ')}'); }).join(', ') + '.</p>';
    var hOld = box.offsetHeight;
    box.innerHTML = h;
    prose(box.querySelector('.peekhead .tag')); /* v20: names such as Relaxation to \\(f_0\\) carry math */
    fitPeek(box);
    box.querySelectorAll('[data-geo]').forEach(function (b) { b.addEventListener('click', function () { state.geo = parseInt(b.dataset.geo, 10); update(); }); });
    box.querySelector('.more').addEventListener('click', function (e) { e.preventDefault(); $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    var key = state.f + '|' + N + '|' + L + '|' + (state.geo ? 1 : 0);
    if (lastPeekKey !== null && key !== lastPeekKey && !still()) {
      reveal(box.querySelector('.expr'), 6);
      /* v33: the box grows or shrinks to its new height instead of jumping */
      var hNew = box.offsetHeight;
      if (Math.abs(hNew - hOld) > 2) {
        box.style.overflow = 'hidden'; box.animate([{ height: hOld + 'px' }, { height: hNew + 'px' }], { duration: 300, easing: EASE });
        setTimeout(function () { box.style.overflow = ''; }, 340);
      }
      /* and it answers the click in the colour of the tile */
      if (lastPeekNL !== N + ',' + L) {
        reveal(box.querySelector('.peekname'), -4);
        var col = getComputedStyle(document.documentElement).getPropertyValue('--g' + Math.min(L, 7) + 'b').trim() || '#888';
        box.animate([{ boxShadow: '0 0 0 0 ' + col }, { boxShadow: '0 0 0 4px ' + col, offset: 0.3 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 560, easing: 'ease-out' });
      }
    }
    lastPeekNL = N + ',' + L;
    lastPeekKey = key;
  }


  /* v31: quantum geometric Madelung rule, after Fig. 2(b) of the paper. The cells of the dressed Berry connection,
   * rows N', columns r, one arrow per anti-diagonal N'+r = K; the cells used by the selected layer are lit. */
  function renderRule() {
    var box = $('#rule'); if (!box) return;
    var N = state.N, L = state.L, terms = E.layer(state.f, N, L), ing = E.ingredients(terms), used = {};
    ing.cells.forEach(function (c) { used[c.j + ',' + c.r] = 1; });
    var D = Math.max(4, L - 1), big = D <= 4;
    var avail = Math.max(180, box.clientWidth - 28 - 30), gap = 4;
    var w = Math.min(54, Math.floor((avail - gap * (D - 1)) / D)), hh = Math.round(w * (big ? 0.66 : 0.8)), padT = 20, padL = 26, padB = 12;
    var W = padL + D * w + (D - 1) * gap + 10, H = padT + D * hh + (D - 1) * gap + padB;
    var X = function (r) { return padL + r * (w + gap); }, Y = function (n) { return padT + (n - 1) * (hh + gap); };
    var svg = '<svg class="rulearrows" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
    for (var K = 1; K <= D; K++) {
      var x1 = X(K - 1) + w + gap / 2, y1 = Y(1) - gap / 2, x2 = X(0) - gap / 2, y2 = Y(K) + hh + gap / 2;
      var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len, e = 9;
      var ax = x1 - ux * e, ay = y1 - uy * e, bx = x2 + ux * e, by = y2 + uy * e, on = K === L - 1;
      var hx = bx - ux * 7, hy = by - uy * 7, px = -uy * 3.2, py = ux * 3.2;
      svg += '<g class="arr g' + Math.min(K + 1, 7) + (on ? ' on' : '') + '" data-k="' + K + '"><line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '"/>' +
        '<polygon points="' + bx.toFixed(1) + ',' + by.toFixed(1) + ' ' + (hx + px).toFixed(1) + ',' + (hy + py).toFixed(1) + ' ' + (hx - px).toFixed(1) + ',' + (hy - py).toFixed(1) + '"/></g>';
    }
    svg += '</svg>';
    var cells = '';
    for (var r = 0; r < D; r++) cells += '<span class="rlab col" style="left:' + X(r) + 'px;width:' + w + 'px;top:0">' + tex('r{=}' + r) + '</span>';
    for (var n = 1; n <= D; n++) {
      cells += '<span class="rlab row" style="top:' + Y(n) + 'px;height:' + hh + 'px;left:0">' + tex((n === 1 ? 'N\'{=}' : '') + n) + '</span>';
      for (r = 0; r + n <= D; r++) {
        var u = used[n + ',' + r], link = n + r <= CMAX;
        cells += '<' + (link ? 'button type="button"' : 'span') + ' class="rcell g' + Math.min(n + r + 1, 7) + (u ? ' used' : '') + '" data-n="' + n + '" data-r="' + r + '" style="left:' + X(r) + 'px;top:' + Y(n) + 'px;width:' + w + 'px;height:' + hh + 'px"' +
          ' title="Cell (' + n + ',' + r + ')' + (u ? ', used by this layer' : '') + (link ? '. Click for its expression and derivation' : '') + '">' +
          (big ? tex('\\tilde{\\mathcal A}^{(' + n + ',' + r + ')}') : '<span class="plain">' + n + ',' + r + '</span>') + '</' + (link ? 'button' : 'span') + '>';
      }
    }
    var nUsed = ing.cells.length, msg;
    if (!terms.length) msg = 'This layer is empty in this formalism.';
    else if (L === 0) msg = tex('L=0') + ' uses no cell, only ' + tex('\\partial^{' + (N + 1) + '}\\varepsilon') + '.';
    else if (L === 1) msg = tex('L=1') + ' uses no cell, only ' + tex(N > 1 ? '\\partial' + (N > 2 ? '^{' + (N - 1) + '}' : '') + '\\Omega' : '\\Omega') + '.';
    else {
      var onDiag = ing.cells.filter(function (c) { return c.j + c.r === L - 1; }).length;
      msg = tex('L=' + L) + ' uses the ' + (onDiag === 1 ? 'cell' : onDiag + ' cells') + ' with ' + tex('N\'+r=' + (L - 1) + ',\\ N\'\\le ' + N) +
        (onDiag < nUsed ? ' and, through ' + tex('\\delta f') + ', ' + (nUsed - onDiag) + ' below this diagonal' : (E.FORMALISMS[state.f].dynamic ? '' : ', ' + tex('r=0') + ' (static cells only)')) + '.';
    }
    box.innerHTML = '<div class="rulehead"><span class="rulename">Quantum geometric Madelung rule</span></div>' +
      '<div class="rulemap" style="width:' + W + 'px;height:' + H + 'px">' + svg + cells + '</div><p class="rulemsg">' + msg + '</p>';
    /* v33: only what changed moves. New cells light up one after another along the arrow, which is drawn afresh */
    var prev = lastRule; lastRule = { used: used, K: L - 1, D: D };
    if (prev && prev.D === D && !still()) {
      var order = 0, changed = false;
      box.querySelectorAll('.rcell').forEach(function (c) {
        var k = c.dataset.n + ',' + c.dataset.r;
        if (used[k] && !prev.used[k]) { changed = true; c.animate([{ opacity: 0.3, transform: 'scale(.8)', boxShadow: '0 0 0 0 transparent' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, delay: 140 + 90 * order++, fill: 'backwards' }); }
        else if (!used[k] && prev.used[k]) { changed = true; c.animate([{ opacity: 1 }, { opacity: 0.3 }], { duration: 300, easing: 'ease-out' }); }
      });
      if (prev.K !== L - 1) {
        var onA = box.querySelector('.arr.on'), oldA = box.querySelector('.arr[data-k="' + prev.K + '"]');
        if (onA) {
          var ln = onA.querySelector('line'), len = Math.sqrt(Math.pow(ln.x2.baseVal.value - ln.x1.baseVal.value, 2) + Math.pow(ln.y2.baseVal.value - ln.y1.baseVal.value, 2));
          onA.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200 });
          ln.animate([{ strokeDasharray: len + ' ' + len, strokeDashoffset: len }, { strokeDasharray: len + ' ' + len, strokeDashoffset: 0 }], { duration: 520, easing: 'ease-out' });
          onA.querySelector('polygon').animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 560 });
        }
        if (oldA && oldA !== onA) oldA.animate([{ opacity: 1 }, { opacity: 0.3 }], { duration: 320, easing: 'ease-out' });
      }
      if (changed || prev.K !== L - 1) reveal(box.querySelector('.rulemsg'), 4);
    }
    if (!NOCELLS) box.querySelectorAll('button.rcell').forEach(function (b) {
      b.addEventListener('click', function () { cellSel = { N: +b.dataset.n, r: +b.dataset.r }; renderCells(); showTab('blocks'); writeHash(); });
    });
  }

  function renderDetail() {
    var f = fById(state.f), N = state.N, L = state.L, k = N - L;
    var terms = E.layer(state.f, N, L), ing = E.ingredients(terms), named = C.named[N + ',' + L];
    var fam = L === 0 ? 'Nonlinear Drude' : L === 1 ? 'Berry curvature multipole' : 'Dressed Berry connection multipoles';
    var sea = (N === 1 && L === 1) || L > N || (state.f === 'rta' && ing.df.length > 0);
    var h = '';
    h += '<header><h3>' + tex('\\sigma^{(' + N + ')}\\big\\rvert_{' + tauTex(k) + '}') + (named ? ' &nbsp;' + named.name : ' &nbsp;' + fam) + '</h3>' +
      '<span class="tag">' + f.group + ': ' + f.name + '</span>' +
      '<span class="tag' + (sea ? ' sea' : '') + '">' + (sea ? (L > N || N === 1 ? 'Fermi sea' : 'contains a Fermi-sea term') : 'Fermi surface') + '</span></header>';
    if (named && named.note) h += '<p class="note">' + named.note + '</p>';

    var lhs = '\\sigma^{(' + N + ')}_{a;' + (N === 1 ? 'c_1' : N === 2 ? 'c_1c_2' : 'c_1\\cdots c_{' + N + '}') + '}\\Big\\rvert_{' + tauTex(k) + '}=';
    var hasCell = ing.cells.length > 0, geo = state.geo && hasCell ? E.layerTexGeo(terms, lhs) : null;
    h += '<h4>Expression</h4>';
    if (hasCell && !NOCELLS) h += '<div class="seg" role="group" aria-label="Form of the expression">' +
      '<button type="button" data-geo="0" aria-pressed="' + (!state.geo) + '">In cells ' + tex('\\tilde{\\mathcal A}^{(N,r)}') + '</button>' +
      '<button type="button" data-geo="1" aria-pressed="' + (!!state.geo) + '">Geometric quantities substituted</button></div>';
    h += '<div class="expr">' + tex(geo ? geo.tex : lhs + E.layerTex(terms), true) + '</div>';
    if (geo) h += '<p class="note">Cells replaced by their Table I expressions (' + tex('G_{ab}=2g^{(1)}_{ab}') + '; symbols under “Geometric quantities”). The average over the permutations of the field indices is still to be taken.' +
      (geo.missing.length ? ' Not tabulated in the paper and left as cells: ' + geo.missing.map(function (m) { return tex('\\tilde{\\mathcal A}^{(' + m + ')}'); }).join(', ') + '.' : '') + '</p>';
    if (!terms.length) h += '<p class="note">' + (L > N ? 'A negative power of \\(\\tau\\). The relaxation equation of this formalism is exact only up to corrections of order \\(\\tau^{-1}\\), so this layer is not fixed by it. Adiabatic switching gives it at every order.' : 'This formalism has no contribution in this layer.') + '</p>';
    if (L > N && terms.length) h += '<p class="note">A negative power of \\(\\tau\\): the polarization current of the Fermi sea, which in the clean limit oscillates at the driving frequency. It comes only from the pumping \\(\\partial_t\\tilde{\\bm{\\mathcal A}}_n\\) of the dynamic cells.</p>';

    /* Table II decomposition at N = 2, tau^0 */
    if (PUB && N === 2 && L === 2) h += '<h4>By velocity and occupation</h4><p class="note seesm">See Table\u00a0II of the paper.</p>';
    if (!PUB && N === 2 && L === 2 && f.tau0) {
      h += '<h4>By velocity and occupation (indices \\(a;bc\\))</h4><div class="tablewrap"><table class="t2"><thead><tr><th>' + tex('\\nabla_{\\mathbf k}\\tilde\\varepsilon') + '</th><th>' + tex('\\mathbf E\\times\\tilde{\\bm\\Omega}') + '</th><th>' + tex('\\partial_t\\tilde{\\bm{\\mathcal A}}') + '</th><th>' + tex('\\delta f') + '</th></tr></thead><tbody><tr>' +
        ['eps', 'omega', 'pump', 'df'].map(function (c) { return '<td>' + tex(f.tau0[c]) + '</td>'; }).join('') + '</tr></tbody></table></div>' +
        '<p class="note">Here \\(G_{bc}=2g^{(1)}_{bc}\\), \\(g_{bc}=g^{(0)}_{bc}\\), \\(\\Delta^a_{mn}=\\partial_a\\varepsilon_m-\\partial_a\\varepsilon_n\\); an entry \\(X\\) stands for \\(\\langle X\\rangle\\), with \\(f\'\\) or \\(f\'\'\\) in place of \\(f_n\\) where written.' + (f.tau0note ? ' ' + f.tau0note : '') + '</p>';
    }

    /* geometric quantities */
    h += '<h4>Geometric quantities</h4><div class="chips">';
    if (ing.eps) h += '<div class="chip"><b>Band dispersion</b>' + tex('\\varepsilon_n') + '</div>';
    if (ing.omega) h += '<div class="chip"><b>Berry curvature</b>' + tex('\\Omega^{ab}_n=\\partial_a\\xi^b_n-\\partial_b\\xi^a_n') + '</div>';
    var crefs = [];
    ing.cells.forEach(function (c) {
      var info = cellInfo(c.j, c.r);
      h += '<div class="chip"><b>Cell (' + c.j + ',' + c.r + ')' + (info && info.name ? ': ' + info.name : '') + '</b>' +
        (info && info.tex ? tex(info.tex, true) : tex('\\tilde{\\mathcal A}^{(' + c.j + ',' + c.r + ')}') + (NOCELLS ? ' &nbsp;dressed Berry connection at order ' + tex('E^{' + c.j + '}\\tau^{-' + c.r + '}') + ' (Sec.\u00a0III of the paper).' : ' &nbsp;not tabulated in the paper; it follows from the projector recursion.')) + '</div>';
      if (info && info.refs) crefs = crefs.concat(info.refs);
    });
    ing.df.forEach(function (i) {
      h += '<div class="chip"><b>Shifted quasi-equilibrium, order ' + tex('E^{' + i + '}') + '</b>' +
        (!PUB && i === 2 && f.df2 ? tex(f.df2, true) : tex('\\delta f^{(' + i + ')}_n') + ' &nbsp;' + (state.f === 'rta' ? 'of the RTA (Supplemental Material, Sec.\u00a0S6).' : 'from the energy spectrum of the dressed state (Supplemental Material, Sec.\u00a0S5).')) + '</div>';
    });
    if (!ing.eps && !ing.omega && !ing.cells.length) h += '<span class="muted">None.</span>';
    h += '</div>';

    /* derivation */
    if (PUB) h += '<h4>Derivation</h4><p class="note seesm">See ' + smLayerRef(ing, state.f) + '.</p>';
    else {
    /* derivation: see the paper */
    }

    /* comparison */
    h += '<h4>The same layer in every formalism</h4><div class="tablewrap"><table class="cmp"><tbody>';
    C.formalisms.forEach(function (g) {
      if (g.disabled) return;
      var gt = E.layer(g.id, N, L);
      var gtex = state.geo ? E.layerTexGeo(gt).tex : E.layerTex(gt);
      h += '<tr class="' + (g.id === state.f ? 'cur' : '') + '"><td>' + g.name + '</td><td>' + (L > N && !gt.length ? '<span class="muted">' + tex('\\mathcal O(' + tauTex(N - L) + ')') + ', not fixed by the relaxation equation</span>' : tex(gtex)) + '</td></tr>';
    });
    h += '</tbody></table></div>';

    /* references */
    var keys = (named ? named.refs : []).concat(crefs);
    if (L >= 2 || (named && N === 2)) keys = keys.concat(f.refs);
    h += '<h4>References</h4>' + refList(keys);

    var d = $('#detail'), hOld = d.offsetHeight; d.innerHTML = h; prose(d);
    var dk = state.f + ',' + N + ',' + L, gk = dk + ',' + (state.geo ? 1 : 0);
    if (lastDetailKey !== null && !still()) {
      if (dk !== lastDetailKey.d) reveal(d, 8);
      else if (gk !== lastDetailKey.g) {
        d.querySelectorAll('.expr, .expr + p.note, table.cmp tbody').forEach(function (x) { reveal(x, 4); });
        var hNew = d.offsetHeight;
        if (Math.abs(hNew - hOld) > 2) {
          d.style.overflow = 'hidden';
          d.animate([{ height: hOld + 'px' }, { height: hNew + 'px' }], { duration: 300, easing: EASE });
          setTimeout(function () { d.style.overflow = ''; }, 340);   /* a timer, so the clip is lifted even if the animation is paused or cancelled */
        }
      }
    }
    lastDetailKey = { d: dk, g: gk };
    d.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { state.geo = parseInt(b.dataset.geo, 10); renderDetail(); writeHash(); }); });
  }


  /* @cells-begin */
  /* ---------- v22: cell page (Geometric quantities): grid of (N, r) as Fig. 2(b), peek with the geometric form, derivation ---------- */
  var CL = window.QGPT_CELLS;
  function cellKey(N, r) { return N === 1 ? '1,r' : N + ',' + r; }
  function cellTabulated(N, r) { return N === 1 || !!C.cells[N + ',' + r]; }
  function cellHint(N, r) {
    if (N === 1) return r === 0 ? 'G_{ab}' : (r % 2 ? '\\Omega^{(' + (r + 1) + ')}_{ab}' : 'g^{(' + (r + 1) + ')}_{ab}');
    return CL.hint[N + ',' + r] || null;
  }
  /* the cell written in geometric quantities, one term group per line */
  function cellPeekTex(N, r) {
    var lhs = '\\tilde{\\mathcal A}^{(' + N + ',' + r + ')}_{a;' + ['b', 'bc', 'bcd', 'bcde'][N - 1] + '}';
    if (N === 1) {
      var f = E.cellForm(1, r, 'a', ['b']), co = f.num === 1 ? '' : f.num === -1 ? '-' : String(f.num);
      return '\\begin{aligned}' + lhs + '&=2\\,\\mathrm{Re}' + (r === 0 ? '\\,' : '\\bigl[') + (r === 0 ? '' : r === 1 ? '-i' : '(-i)^{' + r + '}') + '\\mathcal Q^{(' + (r + 1) + ')}_{ab}' + (r === 0 ? '' : '\\bigr]') + '\\\\&=' + co + f.tex.replace('a b', 'ab') + '\\end{aligned}';
    }
    var k = N + ',' + r;
    if (k === '2,0') return '\\begin{aligned}' + lhs + '={}&3\\bigl[\\mathcal C\'\'^{(1)}-\\mathcal L\'^{(1)}\\bigr]_{(abc)}\\\\&+\\tfrac12\\partial_c\\Omega^{(2)}_{ab}\\end{aligned}';
    if (k === '2,1') return '\\begin{aligned}' + lhs + '={}&-6\\bigl[\\mathcal C\'^{(2)}_{abc}-\\mathcal C\'^{(2)}_{(abc)}\\bigr]\\\\&+3\\,\\partial_{(a}g^{(3)}_{bc)}\\\\&-6\\bigl[\\mathcal L\'\'^{(2)}_{abc}-\\mathcal L\'\'^{(2)}_{(abc)}\\bigr]\\end{aligned}';
    if (k === '3,0') return '\\begin{aligned}' + lhs + '={}&-\\tfrac43\\,\\partial_a\\mathcal C\'^{(2)}_{bcd}-8\\,\\mathcal C\'\'^{(1)}_{(abc;d)}\\\\&-2\\bigl[\\mathcal D\'^{(1)}_{ab;cd}+\\mathcal D\'^{(1)}_{bc;da}\\bigr]\\\\&+\\tfrac23\\,\\partial_a\\mathcal L\'\'^{(2)}_{bcd}+2\\,\\partial_d\\mathcal L\'\'^{(2)}_{abc}\\\\&-4\\,g^{(2)}_{(ab}g^{(1)}_{cd)}+4\\,\\mathcal L\'^{(1)}_{(abcd)}\\end{aligned}';
    return null;
  }
  function cellName(N, r) {
    if (N === 1 && r === 0) return C.cells['1,0'].name;
    if (N === 1) return 'Band-normalized ' + (r % 2 ? 'Berry curvature' : 'quantum metric') + ' of order ' + (r + 1);
    var c = C.cells[N + ',' + r]; return c && c.name ? c.name : 'Cell (' + N + ',' + r + ')';
  }
  function renderCells() {
    var g = $('#cgrid'); if (!g) return; g.innerHTML = '';
    g.style.gridTemplateColumns = 'auto repeat(' + CMAX + ', minmax(128px, 1fr))';
    g.appendChild(el('div', { class: 'colhead' }, ''));
    for (var r = 0; r < CMAX; r++) g.appendChild(el('div', { class: 'colhead' }, '<span class="pill tau">' + tex('r=' + r) + '</span>'));
    for (var N = 1; N <= CMAX; N++) {
      g.appendChild(el('div', { class: 'rowhead' }, '<span class="pill rowpill">' + tex('N=' + N) + '</span>'));
      for (r = 0; r < CMAX; r++) {
        if (N + r > CMAX) { g.appendChild(el('div', { class: 'tile empty' }, '')); continue; }
        var h = cellHint(N, r), L = N + r + 1;
        var t = el('button', { type: 'button', class: 'tile ctile g' + Math.min(L, 7) + (cellTabulated(N, r) ? '' : ' untab'), role: 'gridcell', 'data-n': N, 'data-r': r,
          'aria-selected': String(N === cellSel.N && r === cellSel.r), 'aria-label': 'Cell (' + N + ',' + r + ')' },
          '<span class="pow">' + tex('L=' + L) + '</span><span class="sum"><span class="csym">' + tex('\\tilde{\\mathcal A}^{(' + N + ',' + r + ')}') + '</span>'
          + '<span class="chint">' + (h ? tex(h) : 'not tabulated') + '</span></span>');
        (function (N, r) { t.addEventListener('click', function () { cellSel = { N: N, r: r }; renderCells(); writeHash(); }); })(N, r);
        g.appendChild(t);
      }
    }
    renderCellPeek(); renderCellDetail();
  }
  function renderCellPeek() {
    var box = $('#cpeek'), N = cellSel.N, r = cellSel.r, x = cellPeekTex(N, r);
    var h = '<div class="peekhead"><span class="peekname">' + cellName(N, r) + '</span><span class="tag">Cell ' + tex('(' + N + ',' + r + ')') + ', enters ' + tex('L=' + (N + r + 1)) + '</span>'
      + '<a class="more" href="#cdetail">Derivation &darr;</a></div>';
    h += '<div class="expr">' + (x ? tex(x, true) : '<span class="muted">Not tabulated in the paper; it follows from the recursion of the dressed projector (' + (PUB ? 'Supplemental Material, Sec.\u00a0S3' : 'see the derivation') + ').</span>') + '</div>';
    box.innerHTML = h; prose(box.querySelector('.peekname')); fitPeek(box);
    box.querySelector('.more').addEventListener('click', function (e) { e.preventDefault(); $('#cdetail').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    reveal(box.querySelector('.expr'), 6);
  }
  function renderCellDetail() {
    var box = $('#cdetail'), N = cellSel.N, r = cellSel.r, key = cellKey(N, r), steps = CL.steps[key];
    var h = '<header><h3>' + tex('\\tilde{\\mathcal A}^{(' + N + ',' + r + ')}') + ' &nbsp;' + cellName(N, r) + '</h3></header>';
    var stepHtml = function (list, start) {
      return '<ol class="steps" start="' + start + '">' + list.map(function (s) { return '<li>' + s.text + (s.tex ? '<div class="eq">' + tex(s.tex, true) + '</div>' : '') + '</li>'; }).join('') + '</ol>';
    };
    if (PUB) h += '<h4>Derivation</h4><p class="note seesm">See ' + SM_CELL_REF + '.</p>';
    else {
    /* derivation: see the paper */
    }
    var uses = (C.cells[N === 1 ? '1,r' : key] || {}).uses || [];
    if (uses.length) {
      h += '<h4>Building blocks used</h4><div class="tablewrap"><table class="blocks"><tbody>' + C.blocks.filter(function (b) { return uses.indexOf(b.id) >= 0 || b.id === 'A' || b.id === 'bn' || (b.id === 'cov' && N > 1); })
        .map(function (b) { return '<tr><td>' + tex(b.sym) + '</td><td>' + tex(b.def) + '</td><td>' + b.name + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (!PUB) h += '<p class="note">Source: ' + SM_CELL_REF + '.</p>';
    box.innerHTML = h; prose(box);
  }
  /* @cells-end */

  /* ---------- static tabs ---------- */
  function renderStatic() {
    renderCells();
    var tb = $('#blocks tbody');   /* v34: the overall table was removed from the page; each cell lists the blocks it uses */
    if (tb) C.blocks.forEach(function (b) { tb.appendChild(el('tr', null, '<td>' + tex(b.sym) + '</td><td>' + tex(b.def) + '</td><td>' + b.name + '</td>')); });
    var cv = $('#conventions'); if (cv) C.conventions.forEach(function (s) { cv.appendChild(el('li', null, s)); });
    var all = $('#allrefs'); Object.keys(R).sort().forEach(function (k) { all.appendChild(el('li', null, refHtml(k))); });
    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () { showTab(b.dataset.tab); writeHash(); });
    });
    $('#gridscroll').addEventListener('scroll', edgeState, { passive: true });
    var pl = $('#paperlink'); if (pl) { var u = pl.getAttribute('data-href'); if (u) pl.href = u; else if (pl.getAttribute('data-cite-href')) { /* v38: point to the work to cite; v45: the label shows it, "Cite: arXiv:2612.25307" */ pl.href = pl.getAttribute('data-cite-href'); pl.classList.add('cite'); pl.title = 'Please cite: ' + (pl.getAttribute('data-cite-title') || ''); pl.textContent = 'Cite: ' + (pl.getAttribute('data-cite') || '') + ' '; pl.insertAdjacentHTML('beforeend', '<span aria-hidden="true">&#8599;</span>'); } else { pl.classList.add('soon'); pl.setAttribute('aria-disabled', 'true'); pl.title = 'The paper is not public yet'; pl.innerHTML = 'Paper &middot; coming soon'; } }
    document.querySelectorAll('#align button').forEach(function (b) { b.addEventListener('click', function () { state.tau = parseInt(b.dataset.ax, 10); update(); }); });
    starCount([$('#starlink'), $('#introstar')]);
    fitStar(); window.addEventListener('resize', fitStar); window.addEventListener('qg-enter', fitStar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStar);
    prose(document.body);
  }

  /* v46: the Star link shows how many stars the public repository has, read from the GitHub API
   * (no key needed; cached for an hour so a visitor makes at most one call an hour). Nothing is shown
   * while the count is zero, and any failure (offline, rate limit, blocked) leaves the plain "Star".
   * v47: one call serves every Star link (the header's #starlink and the opening screen's #introstar). */
  function starCount(list) {
    list = (list || []).filter(Boolean);
    if (!list.length || !window.fetch) return;
    var m = /github\.com\/([^\/?#]+\/[^\/?#]+)/.exec(list[0].getAttribute('href') || ''); if (!m) return;
    var key = 'qgpt-stars', now = Date.now(), c = null;
    function show(n) {
      if (typeof n !== 'number' || !(n > 0)) return;
      var txt = n < 1000 ? String(n) : (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
      list.forEach(function (a) {
        var s = a.querySelector('.cnt'); if (!s) return;
        s.textContent = txt; s.hidden = false;
        a.setAttribute('aria-label', 'Star this repository on GitHub (' + n + (n === 1 ? ' star)' : ' stars)'));
      });
      fitStar();
    }
    try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { c = null; }
    if (c && c.repo === m[1] && now - c.t < 3600e3) { show(c.n); return; }
    fetch('https://api.github.com/repos/' + m[1])
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.stargazers_count !== 'number') return;
        try { localStorage.setItem(key, JSON.stringify({ repo: m[1], t: now, n: d.stargazers_count })); } catch (e) {}
        show(d.stargazers_count);
      })
      .catch(function () {});
  }

  /* v46: the Cite / Star / Home pills must fit on one line. While the row is wider than the header, the Star
   * link drops its count, then its word, and on the narrowest screens itself. Checked again on resize, after the opening
   * screen closes and once the fonts have loaded; the pills themselves never wrap (css: .toplinks > *). */
  function fitStar() {
    var a = $('#starlink'), row = a && a.parentElement, w = row && row.parentElement; if (!w) return;
    var cs = getComputedStyle(w), avail = w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    function over() { return row.getBoundingClientRect().width > avail + 0.5; }
    a.classList.remove('nocnt', 'nolbl', 'nostar');
    if (over()) a.classList.add('nocnt');
    if (over()) a.classList.add('nolbl');
    if (over()) a.classList.add('nostar');
  }

  /* v23: one place that shows a tab. Each tab keeps its own scroll position, and the layout that is
   * measured from the page (table height, formula sizes) is redone when its tab comes back into view. */
  var tabScroll = {}, shownTab = null;
  function layoutTab() {
    if (state.tab === 'table') { renderGrid(); fitPeek($('#peek')); renderRule(); fitEqs($('#formalisms')); }
    else if (state.tab === 'blocks') fitPeek($('#cpeek'));
  }
  function showTab(t) {
    if (shownTab && shownTab !== t) tabScroll[shownTab] = window.scrollY;
    state.tab = t;
    document.querySelectorAll('.tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x.dataset.tab === t)); });
    document.querySelectorAll('.tabpanel').forEach(function (p) { p.hidden = p.id !== 'tab-' + t; });
    if (shownTab !== t) { layoutTab(); if (shownTab) window.scrollTo(0, tabScroll[t] || 0); }
    shownTab = t;
  }

  function update() {
    renderFormalisms(); if (state.tab === 'table') renderGrid(); renderPeek(); renderRule(); renderDetail(); writeHash();
    if (pendingReveal) { revealNew(pendingReveal); pendingReveal = null; }
  }

  document.addEventListener('DOMContentLoaded', function () {
    readHash(); renderStatic(); showTab(state.tab); update();
    window.addEventListener('hashchange', function () { if (!/(^|&)f=/.test(location.hash.replace(/^#/, ''))) return; readHash(); renderCells(); showTab(state.tab); update(); });
    window.addEventListener('qg-enter', function () { writeHash(); layoutTab(); });
    /* v26: going back to the opening screen forgets the settings made in the module */
    window.addEventListener('qg-home', function () {
      for (var k in DEFAULTS) state[k] = DEFAULTS[k];
      cellSel = { N: 2, r: 0 }; tabScroll = {}; lastPeekKey = null;
      for (var g in lastInGroup) delete lastInGroup[g];
      try { sessionStorage.removeItem('qgpt-last'); } catch (e2) {}
      var sc = $('#gridscroll'); if (sc) { sc.scrollTop = 0; sc.scrollLeft = 0; }
      renderCells(); showTab('table'); update(); window.scrollTo(0, 0);
    });
    window.addEventListener('resize', layoutTab); /* a hidden tab is laid out when it is shown again */
  });
})();
