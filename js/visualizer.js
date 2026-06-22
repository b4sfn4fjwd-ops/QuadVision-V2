/* QuadVision — visualizer.js
   The signature view: completing the square shown as area (algebra tiles).
   Stages: intro → tiles1 (x²+bx) → tiles2 (cut in half) →
           tiles3 (relocate + add corner) → tiles4 (full square) → solved. */
window.Visualizer = (function () {
  'use strict';

  const STAGE = { intro: 0, tiles1: 1, tiles2: 2, tiles3: 3, tiles4: 4, solved: 5 };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;

  let canvas, ctx, dpr = 1, W = 0, H = 0;
  let pal = {};
  let prob = { a: 1, b: 0, c: 0, p: 0, ap: 0, pSq: 0, sign: '+' };
  let curStage = 0, fromStage = 0, t = 1, raf = null, animStart = 0, DUR = 1300;
  let labels = { sq: 'x²' };

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n, f) => (cs.getPropertyValue(n).trim() || f);
    pal = {
      sq: g('--viz-sq', '#6aa9e9'),
      sqEdge: g('--viz-sq-edge', '#2f6fb0'),
      strip: g('--viz-strip', '#7fd1bf'),
      stripEdge: g('--viz-strip-edge', '#2f8f86'),
      corner: g('--viz-corner', '#ff9ec7'),
      cornerEdge: g('--viz-corner-edge', '#e0609a'),
      line: g('--viz-line', '#243b53'),
      ghost: g('--viz-ghost', 'rgba(36,59,83,.18)'),
      ink: g('--ink', '#243b53'),
      tint: g('--viz-tint', 'rgba(123,209,191,.16)')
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
    const p = b / (2 * a);
    prob = { a, b, c, p, ap: Math.abs(p), pSq: p * p, sign: p < 0 ? '−' : '+' };
    labels = { sq: 'x²' };
  }

  function show(stageName) {
    const target = STAGE[stageName] != null ? STAGE[stageName] : 0;
    fromStage = curStage; curStage = target;
    t = 0; animStart = performance.now();
    if (raf) cancelAnimationFrame(raf);
    loop();
  }

  function loop() {
    const now = performance.now();
    t = Math.min(1, (now - animStart) / DUR);
    draw();
    if (t < 1) raf = requestAnimationFrame(loop);
    else raf = null;
  }

  // --- geometry --------------------------------------------------------
  function geom() {
    const pad = 64;
    const hf = 0.34;                       // strip width as fraction of x²-side
    const avail = Math.min(W, H) - pad * 2;
    const S = Math.max(60, avail / (1 + hf));
    const h = (prob.ap < 1e-9) ? 0 : hf * S;
    const big = S + h;
    const ox = (W - big) / 2;
    const oy = (H - big) / 2 + 6;
    return { S, h, ox, oy, big };
  }

  function tile(x, y, w, h, fill, edge, alpha) {
    if (w <= 0.5 || h <= 0.5 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const r = Math.min(10, w / 2, h / 2);
    rr(x, y, w, h, r);
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = edge; ctx.stroke();
    ctx.restore();
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function label(text, x, y, opt) {
    opt = opt || {};
    ctx.save();
    ctx.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
    ctx.fillStyle = opt.color || pal.ink;
    ctx.font = (opt.size || 15) + 'px Nunito, system-ui, sans-serif';
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  function dim(text, x1, y1, x2, y2, color) {            // a small dimension bracket label
    ctx.save();
    ctx.strokeStyle = color; ctx.globalAlpha = .9; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  // --- main draw -------------------------------------------------------
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    const stage = curStage, from = fromStage, tt = t;
    const g = geom();

    if (stage === STAGE.intro) { drawIntro(g, tt); return; }
    if (prob.ap < 1e-9) { drawNoMiddle(g, tt); return; }

    // x² square — always
    const sqA = 1;
    tile(g.ox, g.oy, g.S, g.S, pal.sq, pal.sqEdge, sqA);
    label('x²', g.ox + g.S / 2, g.oy + g.S / 2, { size: Math.min(34, g.S * 0.3), color: '#10406e' });
    // side labels for x
    label('x', g.ox + g.S / 2, g.oy - 16, { color: pal.sqEdge, size: 14 });
    label('x', g.ox - 16, g.oy + g.S / 2, { color: pal.sqEdge, size: 14 });

    if (stage === STAGE.tiles1) {
      const sx = easeOut(from < STAGE.tiles1 ? tt : 1);
      const w = 2 * g.h * sx;
      tile(g.ox + g.S, g.oy, w, g.S, pal.strip, pal.stripEdge, 1);
      if (sx > 0.6) label('b · x', g.ox + g.S + g.h, g.oy + g.S / 2, { color: '#1d6b62', size: 15, alpha: (sx - .6) / .4 });
      label(pretty('b', prob.b), g.ox + g.S + g.h, g.oy - 16, { color: pal.stripEdge, size: 13 });
      return;
    }

    if (stage === STAGE.tiles2) {
      const a2 = easeOut(tt);
      tile(g.ox + g.S, g.oy, 2 * g.h, g.S, pal.strip, pal.stripEdge, 1);
      // dashed cut line down the middle
      ctx.save();
      ctx.globalAlpha = a2; ctx.strokeStyle = pal.line; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(g.ox + g.S + g.h, g.oy - 4); ctx.lineTo(g.ox + g.S + g.h, g.oy + g.S + 4); ctx.stroke();
      ctx.restore();
      label('½', g.ox + g.S + g.h / 2, g.oy + g.S / 2, { color: '#1d6b62', size: 16, alpha: a2 });
      label('½', g.ox + g.S + g.h * 1.5, g.oy + g.S / 2, { color: '#1d6b62', size: 16, alpha: a2 });
      // hint arrow: move outer half down
      arrow(g.ox + g.S + g.h * 1.5, g.oy + g.S + 6, g.ox + g.S / 2, g.oy + g.S + g.h + 22, a2);
      return;
    }

    // stages 3,4,5 share the L-shape + corner
    const settled = (stage > STAGE.tiles3) ? 1 : easeIO(from === STAGE.tiles2 ? tt : 1);
    // right half (inner) — stays
    tile(g.ox + g.S, g.oy, g.h, g.S, pal.strip, pal.stripEdge, 1);
    label(prettyHalf(), g.ox + g.S + g.h / 2, g.oy + g.S / 2, { color: '#1d6b62', size: 13 });
    // bottom half — flies in from the outer-right position
    const fx = lerp(g.ox + g.S + g.h, g.ox, settled);
    const fy = lerp(g.oy, g.oy + g.S, settled);
    const fw = lerp(g.h, g.S, settled);
    const fh = lerp(g.S, g.h, settled);
    tile(fx, fy, fw, fh, pal.strip, pal.stripEdge, 1);
    if (settled > 0.7) label(prettyHalf(), g.ox + g.S / 2, g.oy + g.S + g.h / 2, { color: '#1d6b62', size: 13, alpha: (settled - .7) / .3 });
    // corner (added) — scales in
    const cs = (stage === STAGE.tiles3 && from === STAGE.tiles2) ? easeOut(Math.max(0, (tt - .4) / .6)) : 1;
    const cw = g.h * cs, cx = g.ox + g.S + (g.h - cw) / 2, cy = g.oy + g.S + (g.h - cw) / 2;
    tile(cx, cy, cw, cw, pal.corner, pal.cornerEdge, cs);
    if (cs > 0.6) label('(' + MathCore.num(prob.ap) + ')²', g.ox + g.S + g.h / 2, g.oy + g.S + g.h / 2, { color: '#a83d75', size: 12, alpha: (cs - .6) / .4 });

    // labels for the half segment along outer edges
    label(MathCore.num(prob.ap), g.ox + g.S + g.h / 2, g.oy - 16, { color: pal.stripEdge, size: 12 });

    if (stage >= STAGE.tiles4) {
      const oA = (stage === STAGE.tiles4 && from === STAGE.tiles3) ? easeOut(tt) : 1;
      ctx.save();
      ctx.globalAlpha = oA; ctx.strokeStyle = pal.ink; ctx.lineWidth = 3; ctx.setLineDash([]);
      rr(g.ox - 1, g.oy - 1, g.big + 2, g.big + 2, 12); ctx.stroke();
      ctx.restore();
      // big-square side label  (x + p)
      label('x ' + prob.sign + ' ' + MathCore.num(prob.ap),
        g.ox + g.big / 2, g.oy + g.big + 22, { color: pal.ink, size: 15, alpha: oA });
      label('( x ' + prob.sign + ' ' + MathCore.num(prob.ap) + ' )²',
        g.ox + g.big / 2, g.oy - 38, { color: pal.ink, size: 17, alpha: oA });
    }

    if (stage === STAGE.solved) {
      ctx.save(); ctx.globalAlpha = easeOut(tt) * 0.9; ctx.fillStyle = pal.tint;
      rr(g.ox, g.oy, g.big, g.big, 12); ctx.fill(); ctx.restore();
    }
  }

  function drawIntro(g, tt) {
    const a = 0.25 + 0.15 * Math.sin(performance.now() / 600);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = pal.sqEdge; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    rr(g.ox, g.oy, g.S, g.S, 10); ctx.stroke(); ctx.restore();
    label('x²', g.ox + g.S / 2, g.oy + g.S / 2, { size: Math.min(30, g.S * 0.28), color: pal.ghost });
    if (raf == null) raf = requestAnimationFrame(() => { raf = null; draw(); });   // gentle pulse
  }

  function drawNoMiddle(g, tt) {
    tile(g.ox, g.oy, g.S, g.S, pal.sq, pal.sqEdge, 1);
    label('x²', g.ox + g.S / 2, g.oy + g.S / 2, { size: Math.min(34, g.S * 0.3), color: '#10406e' });
    label('b = 0', g.ox + g.S / 2, g.oy + g.S + 26, { color: pal.ink, size: 14 });
  }

  function arrow(x1, y1, x2, y2, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = pal.line; ctx.fillStyle = pal.line; ctx.lineWidth = 2;
    const mx = (x1 + x2) / 2;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(mx, y1 + 14, mx, y2 - 14, x2, y2); ctx.stroke();
    const ang = Math.atan2(y2 - (y2 - 14), x2 - mx);
    ctx.translate(x2, y2); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, -4); ctx.lineTo(-9, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function pretty(name, v) { return MathCore.num(Math.abs(v)); }
  function prettyHalf() { return MathCore.num(prob.ap) + '·x'; }

  function setLang() { draw(); }     // labels are math-symbolic; redraw is enough
  function refresh() { readPalette(); draw(); }   // re-read CSS colours (theme change)

  return { attach, resize, setProblem, show, setLang, refresh, STAGE, draw };
})();
