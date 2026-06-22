/* QuadVision — math-core.js
   Pure math: solving, exact surd/fraction simplification, and the
   step-by-step "completing the square" walkthrough.
   No DOM here. Everything returns plain data / HTML strings. */
window.MathCore = (function () {
  'use strict';

  const EPS = 1e-9;
  const isInt = (x) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < EPS;

  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { [a, b] = [b, a % b]; }
    return a || 1;
  }

  // simplify n/d -> [n,d] (lowest terms, positive denominator)
  function simplifyFraction(n, d) {
    if (d === 0) return [n, 0];
    if (d < 0) { n = -n; d = -d; }
    if (isInt(n) && isInt(d)) { const g = gcd(n, d); return [Math.round(n) / g, Math.round(d) / g]; }
    return [n, d];
  }

  // sqrt(n) = k*sqrt(m)  (n >= 0 integer)
  function simplifySqrt(n) {
    n = Math.round(n);
    if (n < 0) return [0, 0];
    let k = 1, m = n;
    for (let i = 2; i * i <= m; i++) { while (m % (i * i) === 0) { m /= (i * i); k *= i; } }
    return [k, m];
  }

  function num(x, dp = 3) {
    if (!Number.isFinite(x)) return '—';
    if (isInt(x)) return String(Math.round(x));
    let s = x.toFixed(dp).replace(/\.?0+$/, '');
    return s;
  }

  // ---- HTML fragments -------------------------------------------------
  function frac(n, d) {                       // pretty fraction
    if (d === 1) return num(n);
    return `<span class="mfrac"><span class="mnum">${num(n)}</span><span class="mden">${num(d)}</span></span>`;
  }
  function surd(k, m) {                       // k√m
    if (m === 1) return num(k);
    const coef = (k === 1) ? '' : num(k);
    return `${coef}<span class="msqrt">√<span class="mrad">${num(m)}</span></span>`;
  }

  // leading term "x²", following terms "+ 3x", "− 3"
  function term(coef, suffix, lead) {
    if (Math.abs(coef) < EPS && !lead) return '';
    const a = Math.abs(coef);
    const mag = (a === 1 && suffix) ? '' : num(a);
    if (lead) return `${coef < 0 ? '−' : ''}${mag}${suffix}`;
    return ` ${coef < 0 ? '−' : '+'} ${mag}${suffix}`;
  }

  // ---- Solver ---------------------------------------------------------
  function solve(a, b, c) {
    a = +a; b = +b; c = +c;
    const r = { a, b, c, valid: [a, b, c].every(Number.isFinite) };
    if (!r.valid) return r;

    if (Math.abs(a) < EPS) {                  // not quadratic
      r.degenerate = true;
      if (Math.abs(b) < EPS) { r.type = Math.abs(c) < EPS ? 'all' : 'none'; return r; }
      r.type = 'linear'; r.roots = [-c / b]; return r;
    }

    const D = b * b - 4 * a * c;
    r.D = D;
    r.vertexX = -b / (2 * a);
    r.vertexY = a * r.vertexX * r.vertexX + b * r.vertexX + c;
    r.axis = r.vertexX;
    r.p = b / (2 * a);                         // a(x + p)² + k
    r.k = r.vertexY;
    r.opens = a > 0 ? 'up' : 'down';

    if (D > EPS) {
      const s = Math.sqrt(D);
      r.type = 'two';
      r.roots = [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((m, n) => m - n);
    } else if (D > -EPS) {
      r.type = 'double';
      r.roots = [-b / (2 * a)];
    } else {
      r.type = 'complex';
      r.roots = [{ re: -b / (2 * a), im: -Math.sqrt(-D) / (2 * Math.abs(a)) },
                 { re: -b / (2 * a), im: Math.sqrt(-D) / (2 * Math.abs(a)) }];
    }
    return r;
  }

  // exact roots as HTML when a,b,c are integers; else null
  function exactRoots(a, b, c) {
    if (!(isInt(a) && isInt(b) && isInt(c)) || a === 0) return null;
    const D = b * b - 4 * a * c;
    const denom = 2 * a;

    if (D >= 0) {
      const [k, m] = simplifySqrt(D);
      if (m === 1) {                           // rational roots
        const [n1, d1] = simplifyFraction(-b - k, denom);
        const [n2, d2] = simplifyFraction(-b + k, denom);
        if (k === 0) return { html: frac(n1, d1) };
        return { html: `${frac(n1, d1)},&nbsp; ${frac(n2, d2)}` };
      }
      // (-b ± k√m) / (2a) — reduce common factor
      const g = gcd(gcd(b, k), denom) * (denom < 0 ? -1 : 1);
      const bb = -b / Math.abs(g), kk = k / Math.abs(g), dd = denom / Math.abs(g);
      const core = `${bb === 0 ? '' : num(bb) + ' '}± ${surd(kk, m)}`;
      return { html: dd === 1 ? core : `<span class="mfrac"><span class="mnum">${core}</span><span class="mden">${num(dd)}</span></span>` };
    }
    // complex exact
    const [k, m] = simplifySqrt(-D);
    const g = Math.abs(gcd(gcd(b, k), denom));
    const bb = -b / g, kk = k / g, dd = Math.abs(denom) / g;
    const real = dd === 1 ? num(bb) : frac(bb, dd);
    const imag = dd === 1 ? `${surd(kk, m)}` : `<span class="mfrac"><span class="mnum">${surd(kk, m)}</span><span class="mden">${num(dd)}</span></span>`;
    return { complex: true, html: `${real} ± ${imag}<em>i</em>` };
  }

  // ---- Walkthrough steps ---------------------------------------------
  // Returns array of { key, title:{en,ms}, note:{en,ms}, math (HTML), phase }
  // L = localized micro labels {or, repeated, exact, noReal}
  function buildSteps(a, b, c, L) {
    L = L || { or: 'or', repeated: 'repeated root', exact: 'exact:', noReal: 'No real value squares to a negative — the roots are complex.' };
    const steps = [];
    const T = (en, ms) => ({ en, ms });
    const B = b / a, K = c / a, p = b / (2 * a), pSq = p * p, rhs = pSq - K;

    // line: x² + Bx + C
    const quadLine = `${term(a, 'x²', true)}${term(b, 'x')}${term(c, '')} = 0`;
    steps.push({
      key: 'write', phase: 'intro',
      title: T('Write it in standard form', 'Tulis dalam bentuk piawai'),
      note: T('Identify a, b and c from ax² + bx + c = 0.',
              'Kenal pasti a, b dan c daripada ax² + bx + c = 0.'),
      math: `<div class="meq">${quadLine}</div>
             <div class="msub">a = ${num(a)},&nbsp; b = ${num(b)},&nbsp; c = ${num(c)}</div>`
    });

    if (Math.abs(a - 1) > EPS) {
      steps.push({
        key: 'divide', phase: 'intro',
        title: T('Make the x² coefficient 1', 'Jadikan pekali x² bersamaan 1'),
        note: T(`Divide every term by a = ${num(a)} so the square starts from a clean x².`,
                `Bahagi setiap sebutan dengan a = ${num(a)} supaya bermula dengan x² tulen.`),
        math: `<div class="meq">${term(1, 'x²', true)}${term(B, 'x')}${term(K, '')} = 0</div>`
      });
    }

    steps.push({
      key: 'move', phase: 'tiles1',
      title: T('Move the constant aside', 'Pindahkan pemalar'),
      note: T('Keep the x terms together — picture x² as a square and the x term as a strip beside it.',
              'Kumpulkan sebutan x — bayangkan x² sebagai segi empat sama dan sebutan x sebagai jalur di sebelahnya.'),
      math: `<div class="meq">${term(1, 'x²', true)}${term(B, 'x')} = ${num(-K)}</div>`
    });

    steps.push({
      key: 'halve', phase: 'tiles2',
      title: T('Halve the middle number', 'Bahagi dua nombor tengah'),
      note: T(`Take half of ${num(B)} to get ${num(p)}. Cut the strip in two and move half underneath.`,
              `Ambil separuh daripada ${num(B)} iaitu ${num(p)}. Potong jalur kepada dua dan alih separuh ke bawah.`),
      math: `<div class="meq"><span class="mfrac"><span class="mnum">${num(B)}</span><span class="mden">2</span></span> = ${num(p)}</div>`
    });

    steps.push({
      key: 'complete', phase: 'tiles3',
      title: T('Complete the square', 'Sempurnakan kuasa dua'),
      note: T(`Add the missing corner (${num(p)})² = ${num(pSq)} to both sides. The L-shape becomes a full square.`,
              `Tambah sudut yang hilang (${num(p)})² = ${num(pSq)} pada kedua-dua belah. Bentuk L menjadi segi empat penuh.`),
      math: `<div class="meq">${term(1, 'x²', true)}${term(B, 'x')} + ${num(pSq)} = ${num(-K)} + ${num(pSq)}</div>
             <div class="meq mhi">(x ${p < 0 ? '−' : '+'} ${num(Math.abs(p))})² = ${num(rhs)}</div>`
    });

    steps.push({
      key: 'root', phase: 'tiles4',
      title: T('Square-root both sides', 'Punca kuasa dua kedua-dua belah'),
      note: T('The square has side (x + b⁄2a). Taking the root undoes the square — remember the ± .',
              'Sisi segi empat ialah (x + b⁄2a). Punca kuasa dua membatalkan kuasa dua — ingat tanda ± .'),
      math: rhs >= 0
        ? `<div class="meq">x ${p < 0 ? '−' : '+'} ${num(Math.abs(p))} = ± √${num(rhs)}</div>`
        : `<div class="meq">x ${p < 0 ? '−' : '+'} ${num(Math.abs(p))} = ± √(${num(rhs)})</div>
           <div class="msub">${L.noReal}</div>`
    });

    // final
    const res = solve(a, b, c);
    const ex = exactRoots(a, b, c);
    let finalMath;
    if (res.type === 'two') {
      finalMath = `<div class="meq">x = ${num(res.roots[0])}&nbsp; ${L.or}&nbsp; x = ${num(res.roots[1])}</div>`;
      if (ex) finalMath += `<div class="msub">${L.exact} ${ex.html}</div>`;
    } else if (res.type === 'double') {
      finalMath = `<div class="meq">x = ${num(res.roots[0])} &nbsp;(${L.repeated})</div>`;
      if (ex) finalMath += `<div class="msub">${L.exact} ${ex.html}</div>`;
    } else {
      const r = res.roots[1];
      finalMath = `<div class="meq">x = ${num(r.re)} ± ${num(Math.abs(r.im))}<em>i</em></div>`;
      if (ex) finalMath += `<div class="msub">${L.exact} ${ex.html}</div>`;
    }
    steps.push({
      key: 'solve', phase: 'solved',
      title: T('Read off the solutions', 'Baca penyelesaian'),
      note: T('These x-values are exactly where the parabola meets the x-axis.',
              'Nilai x ini ialah tempat parabola menyentuh paksi-x.'),
      math: finalMath
    });

    return steps;
  }

  return { solve, exactRoots, buildSteps, simplifyFraction, simplifySqrt, num, frac, surd, isInt };
})();
