/* Layer engine of the quantum geometric periodic table.
 *
 * Implements SM Sec. "Layer coefficients" (Eq. layersum and Table "twomodels") of
 * "Quantum Geometric Periodic Table in Dressed State Formalism":
 *
 *   sigma^(N) = tau^N NLD + tau^(N-1) BCM + sum_j tau^(N-j-1) BCPM_{j,0}
 *               + { sum_{j,r>=1} tau^(N-j-r-1) BCPM_{j,r}      adiabatic switching
 *                 { sum_{i=2}^N  delta sigma_i                 relaxation toward a quasi-equilibrium
 *
 * A layer is the coefficient of tau^(N-L).  Every term is returned as data
 * {family, num, den, i, derivs, cell, kind}, and rendered to TeX separately,
 * so the page and the node self-test use the same numbers.
 */
(function (root) {
  'use strict';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fact(n) { var f = 1; for (var k = 2; k <= n; k++) f *= k; return f; }
  function frac(num, den) { var g = gcd(num, den); if (den < 0) { num = -num; den = -den; } return { num: num / g, den: den / g }; }

  var FORMALISMS = {
    adiabatic: { weights: 'adiabatic', dynamic: true, df: null },
    /* omega -> omega + i eta in the velocity gauge is adiabatic switching (main text, Table II) */
    continuation: { weights: 'adiabatic', dynamic: true, df: null },
    bath: { weights: 'unit', dynamic: false, df: 'qe' },
    sc_dressed: { weights: 'unit', dynamic: false, df: 'eps' },
    sc_bare: { weights: 'unit', dynamic: false, df: null },
    /* bare f_0 and no grad of the dressed energy: v^(j) = E x Omega~^(j-1) for j >= 1 (v21) */
    sc_nograd: { weights: 'noeps', dynamic: false, df: null },
    rta: { weights: 'unit', dynamic: false, df: 'rta' }
  };

  /* One family of order Np (= N - i), paired with the occupation part delta f^(i).
   * N is the full order: the field slots are c_1..c_N, <.>_i carries c_1..c_i. */
  function nld(N, i, mode) {
    var Np = N - i, c = frac(Np % 2 ? -1 : 1, mode === 'adiabatic' ? fact(Np) : 1);
    return [{ family: 'NLD', num: c.num, den: c.den, i: i, kind: 'eps', nd: Np, N: N }];
  }
  function bcm(N, i, mode) {
    var Np = N - i, c = frac((Np - 1) % 2 ? -1 : 1, mode === 'adiabatic' ? fact(Np - 1) : 1);
    return [{ family: 'BCM', num: c.num, den: c.den, i: i, kind: 'omega', nd: Np - 1, N: N }];
  }
  function bcpm(N, i, j, r, mode) {
    var Np = N - i, s = (Np - j) % 2 ? -1 : 1;
    var w1 = mode === 'adiabatic' ? frac(s * Np, fact(Np - j)) : frac(s, 1);
    /* (E x Omega~^(j))_a + d_a eps~^(j+1) = -(E.grad) A~^(j)_a + d_a(E.A~^(j))/(j+1)   [SM, eps~^(j+1) = -j/(j+1) E.A~^(j)];
     * without the gradient of the dressed energy the last weight 1/(j+1) becomes 1 */
    var w2 = j === Np ? null : (mode === 'adiabatic' ? frac(-s, (j + 1) * fact(Np - j - 1)) : mode === 'noeps' ? frac(-s, 1) : frac(-s, j + 1));
    var first = { family: 'BCPM', num: w1.num, den: w1.den, i: i, kind: 'cell', j: j, r: r, nd: Np - j, grad: false, N: N };
    /* j = Np: only the pumping of v^(Np) carries the cell; v^(Np+1) is of higher order in E */
    if (j === Np) return [first];
    return [first, { family: 'BCPM', num: w2.num, den: w2.den, i: i, kind: 'cell', j: j, r: r, nd: Np - j - 1, grad: true, N: N }];
  }

  /* Families of the layer Lp of order Np = N - i (static cells only when dyn is false). */
  function layerOfOrder(N, i, Lp, mode, dyn) {
    var Np = N - i, out = [];
    /* Lp > Np is a negative power of tau: only the dynamic cells (r >= 1 pumping) reach it */
    if (Lp < 0 || (Lp > Np && !dyn)) return out;
    if (Lp === 0) return nld(N, i, mode);
    if (Lp === 1) return Np >= 1 ? bcm(N, i, mode) : out;
    for (var j = 1; j <= Lp - 1; j++) {
      var r = Lp - 1 - j;
      if (j > (dyn ? Np : Np - 1)) continue;
      if (r > 0 && !dyn) continue;
      out = out.concat(bcpm(N, i, j, r, mode));
    }
    return out;
  }

  /* All terms of sigma^(N) at tau^(N-L).  0 <= L <= N in every formalism; L > N (negative powers of tau)
   * only in adiabatic switching, where the layer formula holds at every order (main text Eq. count). */
  function layer(fid, N, L) {
    var F = FORMALISMS[fid];
    if (!F) throw new Error('unknown formalism ' + fid);
    var terms = layerOfOrder(N, 0, L, F.weights, F.dynamic);
    if (F.df) {
      for (var i = 2; i <= L; i++) terms = terms.concat(layerOfOrder(N, i, L - i, F.weights, false));
    }
    return terms;
  }

  /* ---------- TeX ---------- */
  function idx(a, b) { var s = []; for (var k = a; k <= b; k++) s.push('c_{' + k + '}'); return s; }
  function coefTex(t, first) {
    var neg = t.num < 0, n = Math.abs(t.num), s;
    if (t.den === 1) s = n === 1 ? '' : String(n);
    else s = '\\tfrac{' + n + '}{' + t.den + '}';
    return (neg ? '-' : (first ? '' : '+')) + s;
  }
  function bodyTex(t) {
    var N = t.N, i = t.i, d = idx(i + 1, i + t.nd).map(function (c) { return '\\partial_{' + c + '}'; }).join('');
    var inner;
    if (t.kind === 'eps') inner = d + '\\partial_a\\varepsilon_n';
    else if (t.kind === 'omega') inner = d + '\\Omega^{a c_{' + N + '}}_n';
    else {
      var cellIdx = idx(N - t.j + 1, N).join(' ');
      var sup = '(' + t.j + ',' + t.r + ')';
      if (!t.grad) inner = d + '\\tilde{\\mathcal A}^{' + sup + '}_{n,a;' + cellIdx + '}';
      else inner = d + '\\partial_a\\tilde{\\mathcal A}^{' + sup + '}_{n,c_{' + (N - t.j) + '};' + cellIdx + '}';
    }
    return '\\langle ' + inner + '\\rangle' + (i ? '_{' + i + '}' : '');
  }
  function layerTex(terms) {
    if (!terms.length) return '0';
    return terms.map(function (t, k) { return coefTex(t, k === 0) + bodyTex(t); }).join('\\,');
  }

  /* @cells-begin */
  /* ---------- cells written in geometric quantities (Table I of the paper) ----------
   * form(x, ys): the cell A~^(j,r)_{x; ys...} with x the current index and ys the field indices.
   * (1,r): 2 Re[(-i)^r Q^(r+1)_{xy}], Q = g - (i/2) Omega  =>  r even: (-1)^(r/2) 2 g^(r+1),  r odd: (-1)^((r+1)/2) Omega^(r+1).
   * Returns {num, den, tex, multi}; multi = a sum that needs brackets under a derivative. */
  function cellForm(j, r, x, ys) {
    var y = ys[0], z = ys[1], w = ys[2];
    if (j === 1) {
      if (r === 0) return { num: 1, den: 1, tex: 'G_{' + x + ' ' + y + '}', multi: false };
      if (r % 2 === 0) return { num: (r / 2) % 2 ? -2 : 2, den: 1, tex: 'g^{(' + (r + 1) + ')}_{' + x + ' ' + y + '}', multi: false };
      return { num: ((r + 1) / 2) % 2 ? -1 : 1, den: 1, tex: '\\Omega^{(' + (r + 1) + ')}_{' + x + ' ' + y + '}', multi: false };
    }
    if (j === 2 && r === 0) return { num: 1, den: 1, multi: true,
      tex: '3\\bigl[\\mathcal C\'\'^{(1)}-\\mathcal L\'^{(1)}\\bigr]_{(' + x + ' ' + y + ' ' + z + ')}+\\tfrac12\\partial_{' + z + '}\\Omega^{(2)}_{' + x + ' ' + y + '}' };
    if (j === 2 && r === 1) { var i3 = x + ' ' + y + ' ' + z; return { num: 1, den: 1, multi: true,
      tex: '-6\\bigl[\\mathcal C\'^{(2)}_{' + i3 + '}-\\mathcal C\'^{(2)}_{(' + i3 + ')}\\bigr]+3\\,\\partial_{(' + x + '}g^{(3)}_{' + y + ' ' + z + ')}-6\\bigl[\\mathcal L\'\'^{(2)}_{' + i3 + '}-\\mathcal L\'\'^{(2)}_{(' + i3 + ')}\\bigr]' }; }
    if (j === 3 && r === 0) return { num: 1, den: 1, multi: true,
      tex: '-\\tfrac43\\partial_{' + x + '}\\mathcal C\'^{(2)}_{' + y + ' ' + z + ' ' + w + '}-8\\,\\mathcal C\'\'^{(1)}_{(' + x + ' ' + y + ' ' + z + ';' + w + ')}-2\\bigl[\\mathcal D\'^{(1)}_{' + x + ' ' + y + ';' + z + ' ' + w + '}+\\mathcal D\'^{(1)}_{' + y + ' ' + z + ';' + w + ' ' + x + '}\\bigr]' +
        '+\\tfrac23\\partial_{' + x + '}\\mathcal L\'\'^{(2)}_{' + y + ' ' + z + ' ' + w + '}+2\\,\\partial_{' + w + '}\\mathcal L\'\'^{(2)}_{' + x + ' ' + y + ' ' + z + '}-4\\,g^{(2)}_{(' + x + ' ' + y + '}g^{(1)}_{' + z + ' ' + w + ')}+4\\,\\mathcal L\'^{(1)}_{(' + x + ' ' + y + ' ' + z + ' ' + w + ')}' };
    return null;
  }
  /* @cells-end */
  /* A term with its cell replaced; terms without a tabulated cell are returned unchanged. */
  function substitute(t) {
    if (t.kind !== 'cell') return { num: t.num, den: t.den, tex: bodyTex(t), done: true };
    var N = t.N, i = t.i, ys = idx(N - t.j + 1, N), x = t.grad ? 'c_{' + (N - t.j) + '}' : 'a';
    var f = cellForm(t.j, t.r, x, ys);
    if (!f) return { num: t.num, den: t.den, tex: bodyTex(t), done: false };
    var d = idx(i + 1, i + t.nd).map(function (c) { return '\\partial_{' + c + '}'; }).join('') + (t.grad ? '\\partial_a' : '');
    var c = frac(t.num * f.num, t.den * f.den);
    var inner = d + (f.multi && d ? '\\bigl[' + f.tex + '\\bigr]' : f.tex);
    return { num: c.num, den: c.den, tex: '\\langle ' + inner + '\\rangle' + (i ? '_{' + i + '}' : ''), done: true };
  }
  /* TeX of a layer in geometric quantities; lines = true puts one term per line. */
  /* v13: one TeX string per term (with its sign), in cells or with the cells substituted */
  function layerParts(terms, geo) {
    return terms.map(function (t, k) { if (geo) { var u = substitute(t); return coefTex(u, k === 0) + u.tex; } return coefTex(t, k === 0) + bodyTex(t); });
  }
  function layerTexGeo(terms, lhs) {
    var subs = terms.map(substitute), missing = {};
    terms.forEach(function (t, k) { if (!subs[k].done) missing[t.j + ',' + t.r] = 1; });
    var parts = subs.map(function (u, k) { return coefTex(u, k === 0) + u.tex; });
    var long = parts.join('').length > 150;
    var tex = !parts.length ? (lhs || '') + '0' : long
      ? '\\begin{aligned}' + (lhs || '') + '{}&' + parts.join('\\\\&') + '\\end{aligned}'
      : (lhs || '') + parts.join('\\,');
    return { tex: tex, missing: Object.keys(missing), terms: subs };
  }

  /* Short content of a tile: which quantities, with how many derivatives. */
  function summary(terms) {
    var seen = {}, out = [];
    terms.forEach(function (t) {
      if (t.grad) return;
      var p = t.nd > 1 ? '\\partial^{' + t.nd + '}' : (t.nd === 1 ? '\\partial' : '');
      var q = t.kind === 'eps' ? '\\partial\\varepsilon' : t.kind === 'omega' ? '\\Omega' : '\\tilde{\\mathcal A}^{(' + t.j + ',' + t.r + ')}';
      if (t.kind === 'eps') { var m = t.nd + 1; p = m > 1 ? '\\partial^{' + m + '}' : '\\partial'; q = '\\varepsilon'; }
      var s = p + q + (t.i ? '\\rvert_{\\delta f^{(' + t.i + ')}}' : '');
      if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    return out;
  }

  function ingredients(terms) {
    var cells = {}, dfs = {}, eps = false, omega = false;
    terms.forEach(function (t) {
      if (t.kind === 'eps') eps = true; else if (t.kind === 'omega') omega = true; else cells[t.j + ',' + t.r] = { j: t.j, r: t.r };
      if (t.i) dfs[t.i] = true;
    });
    return {
      eps: eps, omega: omega,
      cells: Object.keys(cells).sort().map(function (k) { return cells[k]; }),
      df: Object.keys(dfs).map(Number).sort()
    };
  }

  var api = { FORMALISMS: FORMALISMS, layer: layer, layerTex: layerTex, summary: summary, ingredients: ingredients, cellForm: cellForm, substitute: substitute, layerTexGeo: layerTexGeo, layerParts: layerParts, coefTex: coefTex, bodyTex: bodyTex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.QGPT_ENGINE = api;
})(typeof window !== 'undefined' ? window : this);
