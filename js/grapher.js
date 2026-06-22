/* QuadVision — grapher.js
   Plots y = ax² + bx + c with auto-fit axes and marks roots, vertex,
   y-intercept and the axis of symmetry. The curve draws itself on Play. */
window.Grapher = (function () {
  'use strict';

  let canvas, ctx, dpr = 1, W = 0, H = 0, pal = {};
  let prob = null, view = null, drawT = 1, raf = null, animStart = 0;
  const DUR = 900;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n, f) => (cs.getPropertyValue(n).trim() || f);
    pal = {
      grid: g('--g-grid', 'rgba(36,59,83,.08)'),
      axis: g('--g-axis', 'rgba(36,59,83,.45)'),
      curve: g('--brand', '#1f5fa8'),
      curve2: g('--brand-2', '#2f8f86'),
      root: g('--pink-strong', '#e0609a'),
      vertex: g('--lav-strong', '#7a5cf0'),
      ink: g('--ink', '#243b53'),
      soft: g('--muted', 'rgba(36,59,83,.6)')
    };
  }

  function attach(el) {
    canvas = el; ctx = canvas.getContext('2d');
    readPalette(); resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(rect.width, 240); H = Math.max(rect.height, 240);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function setProblem(a, b, c) {
    prob = { a: +a, b: +b, c: +c };
    computeView();
    draw();
  }

  function computeView() {
    if (!prob || prob.a === 0) { view = null; return; }
    const { a, b, c } = prob;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    const D = b * b - 4 * a * c;
    const xs = [vx, 0];
    if (D >= 0) { const s = Math.sqrt(D); xs.push((-b - s) / (2 * a), (-b + s) / (2 * a)); }
    let xmin = Math.min(...xs), xmax = Math.max(...xs);
    let span = Math.max(xmax - xmin, 2);
    xmin -= span * 0.45; xmax += span * 0.45;
    // sample y over x-range
    const N = 80; let ymin = Math.min(vy, c, 0), ymax = Math.max(vy, c, 0);
    for (let i = 0; i <= N; i++) {
      const x = xmin + (xmax - xmin) * i / N;
      const y = a * x * x + b * x + c;
      if (y < ymin) ymin = y; if (y > ymax) ymax = y;
    }
    const yspan = Math.max(ymax - ymin, 2);
    ymin -= yspan * 0.12; ymax += yspan * 0.12;
    view = { xmin, xmax, ymin, ymax, vx, vy, D };
  }

  function play() {
    if (!view) return;
    drawT = 0; animStart = performance.now();
    if (raf) cancelAnimationFrame(raf);
    loop();
  }
  function loop() {
    drawT = Math.min(1, (performance.now() - animStart) / DUR);
    draw();
    if (drawT < 1) raf = requestAnimationFrame(loop); else raf = null;
  }

  const sx = (x) => pad.l + (x - view.xmin) / (view.xmax - view.xmin) * (W - pad.l - pad.r);
  const sy = (y) => pad.t + (1 - (y - view.ymin) / (view.ymax - view.ymin)) * (H - pad.t - pad.b);
  const pad = { l: 18, r: 18, t: 16, b: 18 };

  function niceStep(range, target) {
    const raw = range / target;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    const step = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
    return step * mag;
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    if (!view) { msg(); return; }
    const { a, b, c } = prob;

    // grid
    const stepX = niceStep(view.xmax - view.xmin, 8);
    const stepY = niceStep(view.ymax - view.ymin, 6);
    ctx.lineWidth = 1; ctx.strokeStyle = pal.grid;
    for (let x = Math.ceil(view.xmin / stepX) * stepX; x <= view.xmax; x += stepX) {
      ctx.beginPath(); ctx.moveTo(sx(x), pad.t); ctx.lineTo(sx(x), H - pad.b); ctx.stroke();
    }
    for (let y = Math.ceil(view.ymin / stepY) * stepY; y <= view.ymax; y += stepY) {
      ctx.beginPath(); ctx.moveTo(pad.l, sy(y)); ctx.lineTo(W - pad.r, sy(y)); ctx.stroke();
    }

    // axes
    ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.5;
    if (view.ymin < 0 && view.ymax > 0) { ctx.beginPath(); ctx.moveTo(pad.l, sy(0)); ctx.lineTo(W - pad.r, sy(0)); ctx.stroke(); }
    if (view.xmin < 0 && view.xmax > 0) { ctx.beginPath(); ctx.moveTo(sx(0), pad.t); ctx.lineTo(sx(0), H - pad.b); ctx.stroke(); }

    // axis of symmetry
    ctx.save(); ctx.strokeStyle = pal.vertex; ctx.globalAlpha = .5; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx(view.vx), pad.t); ctx.lineTo(sx(view.vx), H - pad.b); ctx.stroke(); ctx.restore();

    // parabola (progressive)
    const N = 220, end = Math.floor(N * easeOut(drawT));
    const grad = ctx.createLinearGradient(pad.l, 0, W - pad.r, 0);
    grad.addColorStop(0, pal.curve); grad.addColorStop(1, pal.curve2);
    ctx.strokeStyle = grad; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= end; i++) {
      const x = view.xmin + (view.xmax - view.xmin) * i / N;
      const y = a * x * x + b * x + c;
      const px = sx(x), py = sy(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (drawT < 0.6) return;       // wait for the curve before placing markers
    const mA = (drawT - 0.6) / 0.4;

    // y-intercept
    dot(sx(0), sy(c), pal.curve2, 4.5, mA);

    // roots
    if (view.D >= 0) {
      const s = Math.sqrt(view.D);
      const r1 = (-b - s) / (2 * a), r2 = (-b + s) / (2 * a);
      [r1, r2].forEach((r) => { dot(sx(r), sy(0), pal.root, 5.5, mA); });
      tag(MathCore.num(r1), sx(r1), sy(0) + (a > 0 ? 16 : -16), pal.root, mA);
      if (Math.abs(r1 - r2) > 1e-6) tag(MathCore.num(r2), sx(r2), sy(0) + (a > 0 ? 16 : -16), pal.root, mA);
    }

    // vertex
    dot(sx(view.vx), sy(view.vy), pal.vertex, 5.5, mA);
    tag('(' + MathCore.num(view.vx) + ', ' + MathCore.num(view.vy) + ')',
      sx(view.vx), sy(view.vy) + (a > 0 ? 18 : -18), pal.vertex, mA);
  }

  function dot(x, y, color, r, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  }
  function tag(text, x, y, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.font = '600 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 10;
    ctx.globalAlpha = alpha * .9; ctx.fillStyle = 'rgba(255,255,255,.82)';
    rrect(x - w / 2, y - 9, w, 18, 6); ctx.fill();
    ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillText(text, x, y);
    ctx.restore();
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function msg() {
    ctx.save(); ctx.fillStyle = pal.soft; ctx.font = '15px Nunito, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Enter a, b, c with a ≠ 0', W / 2, H / 2); ctx.restore();
  }

  function refresh() { readPalette(); draw(); }   // re-read CSS colours (theme change)

  return { attach, resize, setProblem, play, refresh, draw };
})();
