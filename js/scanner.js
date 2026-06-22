/* QuadVision — scanner.js
   Reads a photo of a printed quadratic with Tesseract.js (loaded from CDN)
   and parses it into a, b, c. Robust to common formats:
   2x^2+3x-5=0, x²-4x+4=0, -x^2 + 5 = 2x, etc. */
window.Scanner = (function () {
  'use strict';

  function coef(s) {
    if (s === '' || s === '+') return 1;
    if (s === '-' || s === '−') return -1;
    const v = parseFloat(s.replace('−', '-'));
    return Number.isFinite(v) ? v : 0;
  }

  function parseSide(side) {
    let a = 0, b = 0, c = 0;
    let s = side;
    let m, re2 = /([+-]?\d*\.?\d*)x\^2/g;
    while ((m = re2.exec(s))) a += coef(m[1]);
    s = s.replace(/([+-]?\d*\.?\d*)x\^2/g, ' ');
    let re1 = /([+-]?\d*\.?\d*)x(?!\^)/g;
    while ((m = re1.exec(s))) b += coef(m[1]);
    s = s.replace(/([+-]?\d*\.?\d*)x(?!\^)/g, ' ');
    let rc = /([+-]?\d+\.?\d*)/g;
    while ((m = rc.exec(s))) c += parseFloat(m[1]);
    return { a, b, c };
  }

  // returns {a,b,c} or null
  function parse(raw) {
    if (!raw) return null;
    let s = raw.toLowerCase();
    s = s.replace(/[×∗·•]/g, '*')
         .replace(/[−–—‒]/g, '-')
         .replace(/[^\w.\^=+\-x²\s]/g, ' ')   // strip stray punctuation
         .replace(/x\s*²/g, 'x^2')
         .replace(/x\s*2(?=\b|[^0-9])/g, 'x^2')  // OCR sometimes drops the caret
         .replace(/\^\s*2/g, '^2')
         .replace(/\s+/g, '');
    if (!/x/.test(s)) return null;

    let lhs = s, rhs = '0';
    if (s.includes('=')) { const parts = s.split('='); lhs = parts[0]; rhs = parts.slice(1).join('+'); }
    const L = parseSide(lhs), R = parseSide(rhs);
    const a = L.a - R.a, b = L.b - R.b, c = L.c - R.c;
    if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return null;   // no x at all
    const round = (v) => Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : +v.toFixed(3);
    return { a: round(a), b: round(b), c: round(c) };
  }

  // load Tesseract lazily
  let loading = null;
  function ensureTesseract() {
    if (window.Tesseract) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      sc.onload = res; sc.onerror = () => rej(new Error('ocr-load-failed'));
      document.head.appendChild(sc);
    });
    return loading;
  }

  // recognise a File/Blob/dataURL -> {text, eq}
  async function recognise(image, onProgress) {
    await ensureTesseract();
    const { data } = await window.Tesseract.recognize(image, 'eng', {
      logger: (msg) => { if (onProgress && msg.status === 'recognizing text') onProgress(msg.progress); },
      tessedit_char_whitelist: '0123456789xX²^=+-.()'
    });
    const text = (data.text || '').trim();
    return { text, eq: parse(text) };
  }

  return { parse, recognise };
})();
