/* QuadVision — app.js
   Ties the inputs, solver, tile visualizer, grapher, walkthrough and
   photo scanner together, and handles the language switch. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const num = MathCore.num;

  // ---- state ----
  let steps = [], stepIx = 0, playing = false, playTimer = null, lastRes = null;
  const PLAY_MS = 3800;   // time each step lingers during autoplay (reading time)

  // ---- elements ----
  const inA = $('#inA'), inB = $('#inB'), inC = $('#inC');
  const eqPreview = $('#eqPreview');
  const sumDisc = $('#sumDisc'), sumRoots = $('#sumRoots'), sumVertex = $('#sumVertex'), sumAxis = $('#sumAxis');
  const sumVForm = $('#sumVForm'), sumStdForm = $('#sumStdForm');
  const rootsBadge = $('#rootsBadge');
  const stepTitle = $('#stepTitle'), stepNote = $('#stepNote'), stepMath = $('#stepMath');
  const stepDots = $('#stepDots'), stepCounter = $('#stepCounter');
  const btnPlay = $('#btnPlay');

  // ---- equation preview ----
  function fmtTerm(coef, suffix, lead) {
    if (coef === 0 && !lead) return '';
    const a = Math.abs(coef);
    const mag = (a === 1 && suffix) ? '' : trimNum(a);
    const sign = lead ? (coef < 0 ? '−' : '') : (coef < 0 ? ' − ' : ' + ');
    return sign + mag + suffix;
  }
  function trimNum(x) { return Number.isFinite(x) ? num(x) : '0'; }

  function readVals() {
    const a = parseFloat(inA.value), b = parseFloat(inB.value), c = parseFloat(inC.value);
    return { a: Number.isFinite(a) ? a : 0, b: Number.isFinite(b) ? b : 0, c: Number.isFinite(c) ? c : 0 };
  }

  function renderPreview() {
    const { a, b, c } = readVals();
    const lead = fmtTerm(a, 'x²', true) || (a === 0 ? '' : '');
    let html;
    if (a === 0 && b === 0 && c === 0) html = '0 = 0';
    else html = (a === 0 ? (fmtTerm(b, 'x', true) || '') : fmtTerm(a, 'x²', true))
      + (a === 0 ? '' : fmtTerm(b, 'x'))
      + fmtTerm(c, '') + ' = 0';
    if (a === 0 && b === 0) html = trimNum(c) + ' = 0';
    eqPreview.innerHTML = html.replace(/^ \+ /, '');
  }

  // ---- summary ----
  function rootsLabel(res) {
    const map = { two: 'roots_two', double: 'roots_double', complex: 'roots_complex',
      linear: 'roots_linear', none: 'roots_none', all: 'roots_all' };
    return I18N.t(map[res.type] || 'roots_two');
  }
  function fmtRoots(res) {
    if (res.degenerate) {
      if (res.type === 'linear') return 'x = ' + num(res.roots[0]);
      if (res.type === 'none') return '—';
      if (res.type === 'all') return '∀ x';
    }
    const ex = MathCore.exactRoots(res.a, res.b, res.c);
    if (res.type === 'two') {
      let s = 'x = ' + num(res.roots[0]) + ' , ' + num(res.roots[1]);
      if (ex) s += ' <span class="exact">(' + ex.html + ')</span>';
      return s;
    }
    if (res.type === 'double') {
      let s = 'x = ' + num(res.roots[0]);
      return s;
    }
    const r = res.roots[1];
    let s = 'x = ' + num(r.re) + ' ± ' + num(Math.abs(r.im)) + '<em>i</em>';
    return s;
  }

  // a(x − h)² + k  — the vertex form, built from the solved result
  function vertexFormHtml(res) {
    const a = res.a, h = res.vertexX, k = res.vertexY;
    const aPart = (Math.abs(a - 1) < 1e-9) ? '' : (Math.abs(a + 1) < 1e-9 ? '−' : num(a));
    const inner = 'x ' + (h < 0 ? '+' : '−') + ' ' + num(Math.abs(h));
    let kPart = '';
    if (Math.abs(k) >= 1e-9) kPart = (k < 0 ? ' − ' : ' + ') + num(Math.abs(k));
    return aPart + '(' + inner + ')²' + kPart;
  }

  function renderSummary(res) {
    rootsBadge.textContent = rootsLabel(res);
    rootsBadge.className = 'badge ' + (res.type || 'two');
    if (sumStdForm) sumStdForm.innerHTML = eqPreview.innerHTML;
    if (res.degenerate) {
      sumDisc.textContent = '—';
      sumRoots.innerHTML = fmtRoots(res);
      sumVertex.textContent = '—'; sumAxis.textContent = '—';
      if (sumVForm) sumVForm.textContent = '—';
      return;
    }
    sumDisc.innerHTML = 'b² − 4ac = ' + num(res.D);
    sumRoots.innerHTML = fmtRoots(res);
    sumVertex.innerHTML = '(' + num(res.vertexX) + ', ' + num(res.vertexY) + ')';
    sumAxis.innerHTML = 'x = ' + num(res.axis);
    if (sumVForm) sumVForm.innerHTML = vertexFormHtml(res);
  }

  // ---- walkthrough ----
  function buildAll(opts) {
    const { a, b, c } = readVals();
    renderPreview();
    const res = MathCore.solve(a, b, c);
    lastRes = res;
    renderSummary(res);

    if (a === 0) {                   // not quadratic — clear the studio
      steps = []; stepDots.innerHTML = ''; stepCounter.textContent = '';
      stepTitle.textContent = I18N.t('roots_linear');
      stepNote.textContent = ''; stepMath.innerHTML = '';
      Visualizer.setProblem(1, 0, 0); Visualizer.show('intro');
      Grapher.setProblem(a, b, c);
      if (opts && opts.play && window.Squary) Squary.onInvalid();
      return;
    }

    steps = MathCore.buildSteps(a, b, c, I18N.labels());
    Visualizer.setProblem(a, b, c);
    Grapher.setProblem(a, b, c);
    renderDots();
    stepIx = 0;
    renderStep(false);
    if (opts && opts.play) { startPlay(); if (window.Squary) Squary.onSolveStart(res); }
    else stopPlay();
  }

  function renderDots() {
    stepDots.innerHTML = '';
    steps.forEach((s, i) => {
      const d = document.createElement('button');
      d.className = 'dot'; d.type = 'button';
      d.setAttribute('aria-label', 'Step ' + (i + 1));
      d.addEventListener('click', () => { stopPlay(); stepIx = i; renderStep(true); });
      stepDots.appendChild(d);
    });
  }

  function renderStep(animate) {
    if (!steps.length) return;
    stepIx = Math.max(0, Math.min(stepIx, steps.length - 1));
    const s = steps[stepIx], lang = I18N.current();
    stepTitle.textContent = s.title[lang] || s.title.en;
    stepNote.textContent = s.note[lang] || s.note.en;
    stepMath.innerHTML = s.math;
    stepCounter.textContent = I18N.t('step_of') + ' ' + (stepIx + 1) + ' / ' + steps.length;
    $$('.dot', stepDots).forEach((d, i) => {
      d.classList.toggle('on', i === stepIx);
      d.classList.toggle('done', i < stepIx);
    });
    Visualizer.show(s.phase);
    if (s.key === 'solve') Grapher.play();
    if (window.Squary) Squary.onStep(s.phase, lastRes);
  }

  function go(delta) { stopPlay(); stepIx += delta; renderStep(true); }

  function startPlay() {
    if (!steps.length) return;
    playing = true; btnPlay.classList.add('on'); setPlayLabel();
    if (stepIx >= steps.length - 1) { stepIx = 0; renderStep(true); }
    schedule();
  }
  function schedule() {
    clearTimeout(playTimer);
    playTimer = setTimeout(() => {
      if (!playing) return;
      if (stepIx < steps.length - 1) { stepIx++; renderStep(true); schedule(); }
      else stopPlay();
    }, PLAY_MS);
  }
  function stopPlay() { playing = false; clearTimeout(playTimer); btnPlay.classList.remove('on'); setPlayLabel(); }
  function togglePlay() { playing ? stopPlay() : startPlay(); }
  function setPlayLabel() {
    const span = $('.label', btnPlay);
    if (span) span.textContent = playing ? I18N.t('pause') : I18N.t('play');
    btnPlay.querySelector('.ico').textContent = playing ? '❚❚' : '►';
  }

  // ---- examples ----
  function setVals(a, b, c, play) {
    inA.value = a; inB.value = b; inC.value = c;
    buildAll({ play: !!play });
  }

  // ---- scanning ----
  const scanInput = $('#scanInput'), camInput = $('#camInput');
  const scanStatus = $('#scanStatus'), scanResult = $('#scanResult');
  const scanText = $('#scanText'), scanEq = $('#scanEq');
  const scanBar = $('#scanBar'), scanBarWrap = $('#scanBarWrap');
  let pendingEq = null;

  function resetScanUI() {
    scanResult.hidden = true; pendingEq = null;
    scanStatus.textContent = ''; scanBarWrap.hidden = true; scanBar.style.width = '0%';
  }

  async function handleImage(file) {
    if (!file) return;
    resetScanUI();
    scanStatus.textContent = I18N.t('scan_reading');
    scanBarWrap.hidden = false;
    try {
      const { text, eq } = await Scanner.recognise(file, (p) => { scanBar.style.width = Math.round(p * 100) + '%'; });
      scanBarWrap.hidden = true;
      scanText.textContent = text ? text.replace(/\n+/g, '  ') : '—';
      if (eq) {
        pendingEq = eq;
        scanEq.innerHTML = eqString(eq);
        scanStatus.textContent = I18N.t('scan_found');
        scanResult.hidden = false;
      } else {
        scanStatus.textContent = I18N.t('scan_none');
        scanResult.hidden = false;
        scanEq.textContent = '—';
        pendingEq = null;
      }
    } catch (e) {
      scanBarWrap.hidden = true;
      scanStatus.textContent = (e && e.message === 'ocr-load-failed')
        ? 'Could not load the reader. Check your connection and try again.'
        : 'Something went wrong reading that image. Try a clearer photo.';
    }
  }
  function eqString(eq) {
    const a = fmtTerm(eq.a, 'x²', true), b = fmtTerm(eq.b, 'x'), c = fmtTerm(eq.c, '');
    return (a + b + c + ' = 0').replace(/^ \+ /, '');
  }

  // ---- language ----
  function buildLangToggle() {
    const en = $('#langEN'), ms = $('#langMS');
    function sync() {
      const l = I18N.current();
      en.classList.toggle('on', l === 'en'); ms.classList.toggle('on', l === 'ms');
      en.setAttribute('aria-pressed', l === 'en'); ms.setAttribute('aria-pressed', l === 'ms');
    }
    en.addEventListener('click', () => I18N.set('en'));
    ms.addEventListener('click', () => I18N.set('ms'));
    I18N.onChange(() => { sync(); reLocalise(); });
    sync();
  }
  // ---- theme (light / dark) ----
  function buildThemeToggle() {
    const root = document.documentElement;
    const btn = $('#themeToggle');
    if (!btn) return;
    const isDark = () => root.getAttribute('data-theme') === 'dark';
    function sync() {
      btn.setAttribute('aria-checked', isDark() ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
    }
    function setTheme(next) {
      root.setAttribute('data-theme', next === 'dark' ? 'dark' : 'light');
      try { localStorage.setItem('qv-theme', next); } catch (e) {}
      sync();
      // the canvases cache colours from CSS variables — re-read them now
      Visualizer.refresh(); Grapher.refresh();
    }
    btn.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
    sync();
  }

  function reLocalise() {
    if (steps.length) { steps = MathCore.buildSteps(readVals().a, readVals().b, readVals().c, I18N.labels()); renderStep(false); }
    const res = MathCore.solve(readVals().a, readVals().b, readVals().c);
    renderSummary(res);
    setPlayLabel();
    if (pendingEq) { scanEq.innerHTML = eqString(pendingEq); scanStatus.textContent = I18N.t('scan_found'); }
  }

  // ---- init ----
  function init() {
    I18N.init();
    Visualizer.attach($('#vizCanvas'));
    Grapher.attach($('#graphCanvas'));
    buildLangToggle();
    buildThemeToggle();

    let deb;
    [inA, inB, inC].forEach((el) => el.addEventListener('input', () => {
      clearTimeout(deb); deb = setTimeout(() => buildAll({ play: false }), 280);
    }));
    $('#btnVisualise').addEventListener('click', () => {
      buildAll({ play: true });
      document.querySelector('#studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#btnReset').addEventListener('click', () => setVals(1, -5, 6, false));
    btnPlay.addEventListener('click', togglePlay);
    $('#btnPrev').addEventListener('click', () => go(-1));
    $('#btnNext').addEventListener('click', () => go(1));
    $$('.chip[data-ex]').forEach((ch) => ch.addEventListener('click', () => {
      const [a, b, c] = ch.getAttribute('data-ex').split(',').map(Number);
      setVals(a, b, c, true);
      document.querySelector('#solve').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    $('#btnUpload').addEventListener('click', () => scanInput.click());
    $('#btnCamera').addEventListener('click', () => camInput.click());
    scanInput.addEventListener('change', (e) => handleImage(e.target.files[0]));
    camInput.addEventListener('change', (e) => handleImage(e.target.files[0]));
    $('#btnUseScan').addEventListener('click', () => {
      if (!pendingEq) return;
      setVals(pendingEq.a, pendingEq.b, pendingEq.c, true);
      document.querySelector('#solve').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#btnRetry').addEventListener('click', () => { resetScanUI(); scanInput.value = ''; camInput.value = ''; });

    // keyboard arrows for the walkthrough
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });

    buildAll({ play: false });

    if (window.Squary) { Squary.init(); Squary.greet(); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
