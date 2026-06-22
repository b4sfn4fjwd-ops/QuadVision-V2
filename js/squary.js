/* QuadVision — squary.js
   Squary: a friendly square-shaped learning companion (NOT a chatbot).
   Pure vanilla JS + injected CSS + inline SVG. It greets, narrates the
   completing-the-square steps, points at the graph, drops confetti on a
   solve, hands out achievements, offers progressive hints when a student
   is stuck, and shares short tips. No dependencies, no build step. */
window.Squary = (function () {
  'use strict';

  const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHAR = 104;                       // mascot box size (px)

  // ---- bilingual helpers ------------------------------------------------
  function lang() { return (window.I18N && I18N.current && I18N.current() === 'ms') ? 'ms' : 'en'; }
  function L(en, ms) { return (lang() === 'ms' && ms) ? ms : en; }

  // ---- message pools (English; 100+ for the click feature) --------------
  const CLICKS = [
    "Mathematics is easier when you can see it!",
    "Every expert once solved their first quadratic.",
    "Practice makes progress.",
    "I believe in you!",
    "Let's complete another square!",
    "A square is just four equal sides — and a little patience.",
    "Mistakes are proof that you're trying.",
    "Half of b, then square it. That's the secret.",
    "You're sharper than you think.",
    "Every parabola has a turning point — its vertex.",
    "Completing the square turns chaos into a tidy box.",
    "Curiosity is your best calculator.",
    "Slow is smooth, and smooth is fast.",
    "The discriminant tells you how many roots to expect.",
    "b² − 4ac — small numbers, big secrets.",
    "You don't have to be perfect, just persistent.",
    "Vertex form shows you exactly where the curve turns.",
    "Math is a language, and you're becoming fluent.",
    "One step at a time builds the whole square.",
    "When in doubt, draw it out.",
    "The x² tile is always a perfect square of side x.",
    "Great mathematicians ask 'why', not just 'how'.",
    "Roots are where the curve kisses the x-axis.",
    "What you add to one side, add to the other.",
    "You just got a little smarter — I felt it!",
    "A parabola is a smile (or a frown) made of math.",
    "Symmetry is everywhere, even in equations.",
    "Keep going — the square is almost complete.",
    "Numbers are friends once you get to know them.",
    "The axis of symmetry splits the parabola in half.",
    "Today's struggle is tomorrow's skill.",
    "Squaring a number means multiplying it by itself.",
    "Focus on the next step, not the whole mountain.",
    "Negative b over 2a points you straight to the vertex.",
    "Any quadratic can become a perfect square plus a number.",
    "Learning is just leveling up your brain.",
    "The corner tile (b⁄2)² completes the picture.",
    "Be patient with yourself — growth takes time.",
    "Every quadratic hides a square inside it.",
    "Confidence comes from repetition.",
    "Think of x as the side length of a square.",
    "Two roots, one root, or none — the discriminant decides.",
    "You're not stuck, you're loading.",
    "The graph and the algebra always agree.",
    "Divide out 'a' first to keep things simple.",
    "Small wins add up to big understanding.",
    "Completing the square is where the quadratic formula is born.",
    "Trust the process — and the parabola.",
    "Your brain grows every time you try something hard.",
    "Square it, balance it, solve it.",
    "The vertex is the turning point of the whole story.",
    "Even Pythagoras started somewhere.",
    "Read the equation like a sentence.",
    "Halve, square, add, balance — your four magic moves.",
    "You're allowed to think slowly.",
    "A perfect square trinomial folds neatly into (x + h)².",
    "Curves have feelings too — the vertex is their heart.",
    "Progress, not perfection.",
    "If a > 0 the parabola smiles upward.",
    "If a < 0 the parabola frowns downward.",
    "Each tile you place reveals the pattern.",
    "You and math make a great team.",
    "The number you add must keep both sides equal.",
    "Visualize first, calculate second.",
    "Completing the square is just reshaping area.",
    "One good question beats ten memorized rules.",
    "The roots add up to −b⁄a. Neat, right?",
    "The roots multiply to c⁄a. Another secret!",
    "You're doing better than you realize.",
    "A square has no rough edges — like a finished solution.",
    "Take a breath, then take the square root.",
    "Don't just memorize — understand.",
    "The parabola never lies about its vertex.",
    "Effort today, mastery tomorrow.",
    "Every '±' gives you two paths to a root.",
    "Geometry and algebra are old friends.",
    "Keep your signs in check — they love to flip.",
    "You turned an equation into a picture. That's power.",
    "The middle term tells you the strip's width.",
    "A little courage solves a lot of math.",
    "Squares are stable — so is steady practice.",
    "When the corner fits, the square is complete.",
    "You're closer to the answer than you feel.",
    "Math rewards the curious.",
    "Completing the square is tidying your room, for numbers.",
    "Vertex form whispers the maximum or minimum.",
    "Brains, like muscles, grow with use.",
    "A graph is just an equation wearing a costume.",
    "Halving b is step one of the magic.",
    "You've got this — one square at a time.",
    "Patterns are math's way of saying hello.",
    "The sign under the root decides what's real.",
    "Add the corner, keep the balance, claim the square.",
    "Learning math is learning to see.",
    "Be brave enough to be a beginner.",
    "A finished square is a tiny victory.",
    "The same square trick works for any quadratic — that's the beauty.",
    "Your future self will thank you for practicing today.",
    "Solve it once, understand it forever.",
    "Squares everywhere — that's why they call me Squary!",
    "Take the leap; the square root will catch you.",
    "You make hard things look possible.",
    "From standard form to vertex form in four moves.",
    "Keep stacking those tiny wins.",
    "Drawing the square makes the algebra obvious."
  ];

  const TIPS = [
    "Did you know? Completing the square is how the vertex form of a quadratic is created.",
    "Tip: the coefficient of x is always divided by two before squaring.",
    "Remember: the value you add must also be added to the opposite side to keep the equation balanced.",
    "Tip: if a ≠ 1, divide every term by a before completing the square.",
    "Did you know? The vertex of y = a(x − h)² + k is exactly (h, k).",
    "Tip: the discriminant b² − 4ac tells you how many real roots there are.",
    "Did you know? Doing this with letters instead of numbers gives the quadratic formula.",
    "Tip: a positive 'a' opens the parabola upward; a negative 'a' opens it downward.",
    "Did you know? The axis of symmetry is the vertical line x = −b⁄2a.",
    "Tip: a perfect square trinomial factors into (x + b⁄2)².",
    "Did you know? The two roots always add up to −b⁄a.",
    "Tip: the corner tile you add has area (b⁄2)².",
    "Did you know? Completing the square reshapes the equation into pure area.",
    "Tip: taking a square root means remembering the ± sign.",
    "Did you know? The product of the roots equals c⁄a.",
    "Tip: the y-intercept of the parabola is simply c."
  ];

  const ENCOURAGE = [
    "Almost! Let's try that step again.",
    "You're very close!",
    "Remember to divide the coefficient by 2 first.",
    "So close — keep the equation balanced on both sides.",
    "Not quite yet — but you're on the right track!",
    "Give it another go; you've nearly got it."
  ];

  const HINTS = [
    () => L("Start by writing it as ax² + bx + c = 0. If a isn't 1, divide every term by a.",
            "Mulakan dengan ax² + bx + c = 0. Jika a bukan 1, bahagi setiap sebutan dengan a."),
    () => L("Take half of the x-coefficient, then square it — that's the number you'll add.",
            "Ambil separuh pekali x, kemudian kuasa duakannya — itulah nombor yang akan ditambah."),
    () => L("Add that squared number to BOTH sides, then write the left side as (x + b⁄2)².",
            "Tambah nombor kuasa dua itu pada KEDUA-DUA belah, kemudian tulis sebelah kiri sebagai (x + b⁄2)².")
  ];

  const ACH = {
    first:   () => L("🎉 First Equation Solved!", "🎉 Persamaan Pertama Selesai!"),
    streak5: () => L("🔥 Five Correct in a Row!", "🔥 Lima Betul Berturut-turut!"),
    accuracy:() => L("⭐ Perfect Accuracy!", "⭐ Ketepatan Sempurna!"),
    master:  () => L("🏆 Completing Square Master!", "🏆 Master Menyempurnakan Kuasa Dua!")
  };

  // ---- tiny utilities ---------------------------------------------------
  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let clickBag = [];
  function nextClick() {
    if (!clickBag.length) clickBag = CLICKS.slice().sort(() => Math.random() - 0.5);
    return clickBag.pop();
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---- DOM scaffolding --------------------------------------------------
  let root, charEl, bubbleEl, bubbleText, bubbleActions, confettiLayer, achEl;
  let busy = false, bubbleTimer = null, stateTimer = null, hintTimer = null, tipTimer = null;
  let curState = 'idle';

  const CSS = `
  #squary{position:fixed;left:0;top:0;width:${CHAR}px;height:${CHAR}px;z-index:70;pointer-events:none;
    transition:transform .9s cubic-bezier(.5,.08,.3,1);will-change:transform;}
  .squary-char{position:absolute;inset:0;cursor:pointer;pointer-events:auto;transform-origin:bottom center;outline:none;}
  .squary-char svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 14px rgba(40,30,90,.22));}
  .squary-char:focus-visible{outline:none;}
  .squary-char:focus-visible .sq-body{stroke:var(--lav-strong,#7a5cf0);stroke-width:3;}
  .sq-foot,.sq-arm,.sq-cheek{transform-box:fill-box;transform-origin:center;}
  .sq-arm-l{transform-origin:right center;}
  .sq-arm-r{transform-origin:left center;}
  .sq-eyes{transform-box:fill-box;transform-origin:center;animation:sq-blink 4.4s infinite;}
  .sq-cheek{opacity:0;transition:opacity .25s;}

  /* idle / state machine */
  .squary-char[data-state="idle"]{animation:sq-idle 2.9s ease-in-out infinite;}
  .squary-char[data-state="walk"]{animation:sq-walk .5s ease-in-out infinite;}
  .squary-char[data-state="jump"]{animation:sq-jump .7s ease;}
  .squary-char[data-state="happy"]{animation:sq-happy .7s ease;}
  .squary-char[data-state="celebrate"]{animation:sq-celebrate 1.05s ease;}
  .squary-char[data-state="think"]{animation:sq-think 1.7s ease-in-out infinite;}
  .squary-char[data-state="wave"]{animation:sq-idle 2.9s ease-in-out infinite;}

  .squary-char[data-state="walk"] .sq-foot-l{animation:sq-step .5s ease-in-out infinite;}
  .squary-char[data-state="walk"] .sq-foot-r{animation:sq-step .5s ease-in-out infinite .25s;}
  .squary-char[data-state="wave"] .sq-arm-r{animation:sq-wave .5s ease-in-out infinite;}
  .squary-char[data-state="point"] .sq-arm-r{transform:rotate(-26deg) translateX(4px);}
  .squary-char[data-state="think"] .sq-arm-r{transform:rotate(-72deg) translate(1px,7px);}
  .squary-char[data-state="clap"] .sq-arm-l{animation:sq-clapL .26s ease-in-out 5 alternate;}
  .squary-char[data-state="clap"] .sq-arm-r{animation:sq-clapR .26s ease-in-out 5 alternate;}
  .squary-char[data-state="happy"] .sq-cheek,
  .squary-char[data-state="celebrate"] .sq-cheek,
  .squary-char[data-state="clap"] .sq-cheek{opacity:.9;}

  @keyframes sq-idle{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(-1.5deg)}}
  @keyframes sq-walk{0%,100%{transform:translateY(0) rotate(-2.5deg)}50%{transform:translateY(-3px) rotate(2.5deg)}}
  @keyframes sq-step{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes sq-jump{0%{transform:translateY(0) scaleY(1)}22%{transform:translateY(-3px) scaleY(.85)}55%{transform:translateY(-36px) scaleY(1.06)}80%{transform:translateY(0) scaleY(.88)}100%{transform:translateY(0) scaleY(1)}}
  @keyframes sq-happy{0%,100%{transform:scale(1)}30%{transform:scale(1.12,.9)}60%{transform:scale(.95,1.08)}}
  @keyframes sq-celebrate{0%{transform:translateY(0) rotate(0)}25%{transform:translateY(-28px) rotate(9deg)}50%{transform:translateY(0) rotate(-9deg)}72%{transform:translateY(-15px) rotate(6deg)}100%{transform:translateY(0) rotate(0)}}
  @keyframes sq-think{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}}
  @keyframes sq-wave{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-40deg)}}
  @keyframes sq-clapL{to{transform:rotate(30deg) translateX(11px)}}
  @keyframes sq-clapR{to{transform:rotate(-30deg) translateX(-11px)}}
  @keyframes sq-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.12)}}

  /* speech bubble (--sq-bx keeps it inside the viewport; --sq-tail re-aims the tail) */
  .squary-bubble{position:absolute;left:${CHAR / 2}px;bottom:${CHAR + 12}px;transform:translate(calc(-50% + var(--sq-bx,0px)),8px) scale(.92);
    width:max-content;max-width:248px;background:var(--card,#fff);color:var(--ink,#243b53);
    border:1px solid var(--hair,rgba(36,59,83,.12));border-radius:18px;padding:11px 14px;
    box-shadow:0 16px 40px -18px rgba(40,30,90,.5);opacity:0;pointer-events:none;
    transition:opacity .25s ease,transform .3s cubic-bezier(.3,1.4,.5,1);
    font-family:var(--body,system-ui);font-size:.92rem;line-height:1.45;font-weight:600;z-index:2;}
  .squary-bubble.show{opacity:1;transform:translate(calc(-50% + var(--sq-bx,0px)),0) scale(1);pointer-events:auto;}
  .squary-bubble::after{content:"";position:absolute;left:var(--sq-tail,50%);bottom:-7px;width:14px;height:14px;
    background:var(--card,#fff);border-right:1px solid var(--hair,rgba(36,59,83,.12));
    border-bottom:1px solid var(--hair,rgba(36,59,83,.12));transform:translateX(-50%) rotate(45deg);}
  .squary-bubble .sq-actions{display:flex;gap:8px;margin-top:10px;}
  .squary-bubble .sq-btn{border:0;border-radius:999px;padding:7px 13px;font-family:var(--body,system-ui);
    font-weight:800;font-size:.82rem;cursor:pointer;transition:transform .12s,box-shadow .18s,background .18s;}
  .squary-bubble .sq-btn:active{transform:translateY(1px);}
  .squary-bubble .sq-btn.primary{background:linear-gradient(120deg,var(--lav-strong,#7a5cf0),var(--pink-strong,#e0609a));color:#fff;}
  .squary-bubble .sq-btn.ghost{background:var(--card-2,#f4f4fb);color:var(--ink-soft,#3d566e);border:1px solid var(--hair,rgba(36,59,83,.12));}

  /* confetti + achievement toast */
  #squary-confetti{position:fixed;inset:0;pointer-events:none;z-index:66;overflow:hidden;}
  .sq-confetti-bit{position:absolute;top:-16px;border-radius:3px;will-change:transform,opacity;animation:sq-fall linear forwards;}
  @keyframes sq-fall{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(108vh) rotate(720deg);opacity:.15}}
  #squary-ach{position:fixed;top:84px;left:50%;transform:translate(-50%,-16px);z-index:80;opacity:0;
    pointer-events:none;background:var(--card,#fff);color:var(--ink,#243b53);
    border:1px solid var(--hair,rgba(36,59,83,.12));border-radius:16px;padding:12px 18px;
    box-shadow:0 18px 44px -16px rgba(40,30,90,.5);font-family:var(--display,system-ui);font-weight:600;
    font-size:1.02rem;transition:opacity .3s ease,transform .35s cubic-bezier(.3,1.4,.5,1);}
  #squary-ach.show{opacity:1;transform:translate(-50%,0);}
  #squary-ach .sq-ach-sub{display:block;font-family:var(--body,system-ui);font-weight:700;font-size:.76rem;
    letter-spacing:.08em;text-transform:uppercase;color:var(--muted,rgba(36,59,83,.6));margin-bottom:2px;}

  @media (max-width:560px){#squary{width:84px;height:84px;}.squary-bubble{max-width:200px;font-size:.86rem;}}
  `;

  const SVG = `
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <linearGradient id="sqBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8f7bf0"/><stop offset="1" stop-color="#62a6ef"/>
      </linearGradient>
      <linearGradient id="sqFace" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eaf1ff"/>
      </linearGradient>
    </defs>
    <rect class="sq-foot sq-foot-l" x="42" y="101" width="14" height="9" rx="4.5" fill="#5b54b8"/>
    <rect class="sq-foot sq-foot-r" x="64" y="101" width="14" height="9" rx="4.5" fill="#5b54b8"/>
    <rect class="sq-arm sq-arm-l" x="5" y="64" width="22" height="11" rx="5.5" fill="#7a68e6"/>
    <rect class="sq-arm sq-arm-r" x="93" y="64" width="22" height="11" rx="5.5" fill="#7a68e6"/>
    <rect class="sq-body" x="22" y="26" width="76" height="76" rx="22" fill="url(#sqBody)" stroke="transparent"/>
    <rect class="sq-top" x="54" y="13" width="12" height="12" rx="3.5" fill="#ffd27a" transform="rotate(45 60 19)"/>
    <rect class="sq-face" x="33" y="41" width="54" height="42" rx="15" fill="url(#sqFace)"/>
    <g class="sq-eyes">
      <circle cx="49" cy="60" r="7.6" fill="#2b2f55"/>
      <circle cx="71" cy="60" r="7.6" fill="#2b2f55"/>
      <circle cx="51.4" cy="57.6" r="2.5" fill="#fff"/>
      <circle cx="73.4" cy="57.6" r="2.5" fill="#fff"/>
    </g>
    <path class="sq-mouth" d="M51 72 q9 8 18 0" fill="none" stroke="#2b2f55" stroke-width="3.4" stroke-linecap="round"/>
    <circle class="sq-cheek" cx="41" cy="70" r="4.2" fill="#ff8fc0"/>
    <circle class="sq-cheek" cx="79" cy="70" r="4.2" fill="#ff8fc0"/>
  </svg>`;

  // ---- state + speech ---------------------------------------------------
  const ONE_SHOT = { jump: 800, happy: 760, celebrate: 1100, clap: 1500 };
  function setState(s) {
    if (!charEl) return;
    clearTimeout(stateTimer);
    curState = s;
    charEl.setAttribute('data-state', s);
    if (ONE_SHOT[s]) stateTimer = setTimeout(() => { if (curState === s) setState('idle'); }, ONE_SHOT[s]);
  }

  function say(text, opts) {
    opts = opts || {};
    if (!bubbleEl) return;
    bubbleActions.innerHTML = '';
    bubbleActions.style.display = 'none';
    bubbleText.textContent = text;
    bubbleEl.classList.add('show');
    clampBubble();
    clearTimeout(bubbleTimer);
    if (opts.state) setState(opts.state);
    if (!opts.hold) {
      const dur = opts.duration || Math.min(7000, Math.max(2600, text.length * 55));
      bubbleTimer = setTimeout(hideBubble, dur);
    }
    return bubbleEl;
  }
  function hideBubble() { if (bubbleEl) bubbleEl.classList.remove('show'); }

  // keep the speech bubble fully inside the viewport, re-aiming its tail at Squary
  function clampBubble() {
    if (!bubbleEl || !root) return;
    bubbleEl.style.setProperty('--sq-bx', '0px');
    bubbleEl.style.setProperty('--sq-tail', '50%');
    const w = bubbleEl.offsetWidth;                    // layout width (transform-independent)
    const center = root.getBoundingClientRect().left + CHAR / 2;
    const pad = 10;
    let shift = 0;
    if (center - w / 2 < pad) shift = pad - (center - w / 2);
    else if (center + w / 2 > window.innerWidth - pad) shift = (window.innerWidth - pad) - (center + w / 2);
    if (shift) {
      shift = Math.round(shift);
      bubbleEl.style.setProperty('--sq-bx', shift + 'px');
      bubbleEl.style.setProperty('--sq-tail', 'calc(50% - ' + shift + 'px)');
    }
  }

  // ---- movement ---------------------------------------------------------
  function place(x, y, animate) {
    if (!root) return;
    if (!animate) root.style.transition = 'none';
    root.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    if (!animate) { root.offsetWidth; root.style.transition = ''; }   // reflow to re-enable
  }
  function homeXY() { return { x: 24, y: Math.max(80, window.innerHeight - CHAR - 18) }; }

  function targetFor(sel, side) {
    const el = (typeof sel === 'string') ? document.querySelector(sel) : sel;
    if (!el) return homeXY();
    const r = el.getBoundingClientRect();
    let x, y = r.top + r.height / 2 - CHAR / 2;
    if (side === 'right') x = r.right + 14;
    else if (side === 'below') x = r.left + r.width / 2 - CHAR / 2, y = r.bottom + 12;
    else x = r.left - CHAR - 14;                       // default: to the left
    x = Math.max(12, Math.min(window.innerWidth - CHAR - 12, x));
    y = Math.max(78, Math.min(window.innerHeight - CHAR - 12, y));
    return { x, y };
  }

  function moveTo(sel, opts) {
    opts = opts || {};
    const side = opts.side || 'left';
    const { x, y } = (sel && typeof sel === 'object' && 'x' in sel) ? sel : targetFor(sel, side);
    if (REDUCE) { place(x, y, false); if (opts.then) setState(opts.then); else setState('idle'); if (opts.done) opts.done(); return; }
    setState('walk');
    place(x, y, true);
    clearTimeout(moveTo._t);
    moveTo._t = setTimeout(() => { setState(opts.then || 'idle'); if (opts.done) opts.done(); }, 940);
  }

  // ---- confetti ---------------------------------------------------------
  const COLORS = ['#7a5cf0', '#e0609a', '#62a6ef', '#2f8f86', '#ffd27a', '#ff8fc0', '#8f7bf0'];
  function confetti(n) {
    if (REDUCE || !confettiLayer) return;
    n = n || 90;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const b = document.createElement('div');
      b.className = 'sq-confetti-bit';
      const sz = 7 + Math.random() * 8;
      b.style.left = Math.random() * 100 + 'vw';
      b.style.width = sz + 'px'; b.style.height = (sz * (0.5 + Math.random())) + 'px';
      b.style.background = rnd(COLORS);
      b.style.opacity = '0.95';
      b.style.animationDuration = (1.8 + Math.random() * 1.7) + 's';
      b.style.animationDelay = (Math.random() * 0.5) + 's';
      frag.appendChild(b);
      setTimeout(() => b.remove(), 4200);
    }
    confettiLayer.appendChild(frag);
  }

  // ---- achievements -----------------------------------------------------
  let lastSolvedSig = null, sessionInvalids = 0;
  function unlocked() { return (store('qv-sq-ach') || '').split(',').filter(Boolean); }
  function unlock(id) {
    const set = unlocked();
    if (set.indexOf(id) !== -1) return false;
    set.push(id); store('qv-sq-ach', set.join(','));
    return true;
  }
  function showAch(id) {
    if (!achEl) return;
    achEl.innerHTML = '<span class="sq-ach-sub">' + L('Achievement', 'Pencapaian') + '</span>' + ACH[id]();
    achEl.classList.add('show');
    confetti(60);
    clearTimeout(showAch._t);
    showAch._t = setTimeout(() => achEl.classList.remove('show'), 3400);
  }
  function queueAch(ids) {
    ids.forEach((id, i) => setTimeout(() => showAch(id), 600 + i * 1700));
  }

  // ---- public hooks (called by app.js) ----------------------------------
  let lastPhase = null;

  function greet() {
    const h = homeXY();
    place(-150, h.y, false);                 // start off-screen left
    setTimeout(() => {
      moveTo({ x: h.x, y: h.y }, { then: 'wave' });
      setTimeout(() => { say(L("Hi! I'm Squary! Let's learn Completing the Square together!",
        "Hai! Saya Squary! Jom belajar Menyempurnakan Kuasa Dua bersama!"), { state: 'wave', duration: 5200 }); }, REDUCE ? 50 : 700);
    }, 500);
  }

  function onSolveStart(res) {
    lastPhase = null;
    clearTimeout(hintTimer);                 // they took action
    if (!res || res.degenerate) return;
    busy = true;
    say(L("Great! Let's solve it step by step.", "Bagus! Mari selesaikan langkah demi langkah."), { state: 'clap', duration: 3200 });
    setTimeout(() => { busy = false; }, 3200);
  }

  function onInvalid() {
    sessionInvalids++;
    store('qv-sq-streak', 0);
    setState('think');
    say(L("Almost! For a square we need an x² term — set 'a' to a non-zero number.",
          "Hampir! Untuk segi empat kita perlukan sebutan x² — tetapkan 'a' kepada nombor bukan sifar."),
        { duration: 4200 });
  }

  function onStep(phase, res) {
    if (!phase || phase === lastPhase) { if (phase !== 'solved') return; }
    if (phase === 'tiles1') {
      lastPhase = phase;
      moveTo('.panel.feature', { side: 'left' });
      setTimeout(() => say(L("Notice how these rectangles almost form a perfect square.",
        "Perhatikan bagaimana segi empat tepat ini hampir membentuk segi empat sama."), { state: 'think', duration: 4200 }), REDUCE ? 0 : 700);
    } else if (phase === 'tiles3') {
      lastPhase = phase;
      say(L("We're filling the missing corner so the shape becomes a complete square.",
        "Kita isi sudut yang hilang supaya bentuknya menjadi segi empat sama lengkap."), { state: 'happy', duration: 4400 });
    } else if (phase === 'tiles4') {
      lastPhase = phase;
      say(L("Now we have a perfect square!", "Sekarang kita ada segi empat sama sempurna!"), { state: 'happy', duration: 3400 });
    } else if (phase === 'solved') {
      solvedSequence(res);
    }
  }

  function solvedSequence(res) {
    const sig = res ? [res.a, res.b, res.c].join(',') : null;
    const replay = (sig && sig === lastSolvedSig);
    lastPhase = 'solved';

    moveTo('#graphCanvas', { side: 'left', then: 'point' });
    setTimeout(() => say(L("The graph changes too! Watch how the vertex shows up in vertex form.",
      "Graf turut berubah! Lihat bagaimana verteks muncul dalam bentuk verteks."), { state: 'point', duration: 4200 }), REDUCE ? 0 : 900);

    setTimeout(() => {
      setState('celebrate'); confetti(replay ? 40 : 95);
      say(L("Excellent work!", "Kerja yang cemerlang!"), { state: 'celebrate', duration: 3000 });
      if (!replay) award(res, sig);
    }, REDUCE ? 400 : 2400);

    setTimeout(() => { const h = homeXY(); moveTo({ x: h.x, y: h.y }, { then: 'idle' }); }, REDUCE ? 1200 : 6200);
  }

  function award(res, sig) {
    lastSolvedSig = sig;
    let solved = parseInt(store('qv-sq-solved') || '0', 10) + 1;
    let streak = parseInt(store('qv-sq-streak') || '0', 10) + 1;
    store('qv-sq-solved', solved); store('qv-sq-streak', streak);
    const fresh = [];
    if (solved === 1 && unlock('first')) fresh.push('first');
    if (streak >= 5 && unlock('streak5')) fresh.push('streak5');
    if (streak >= 3 && sessionInvalids === 0 && unlock('accuracy')) fresh.push('accuracy');
    if (solved >= 10 && unlock('master')) fresh.push('master');
    if (fresh.length) queueAch(fresh);
  }

  // ---- ambient behaviour (self-wired) -----------------------------------
  let lastHover = 0;
  function wireAmbient() {
    charEl.addEventListener('click', () => {
      if (curState === 'celebrate') return;
      say(nextClick(), { state: Math.random() < 0.5 ? 'happy' : 'jump', duration: 4200 });
    });
    charEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); charEl.click(); }
    });

    const inputs = document.querySelector('.coef-row');
    if (inputs) inputs.addEventListener('mouseenter', () => {
      const now = Date.now();
      if (busy || now - lastHover < 14000) return;
      lastHover = now;
      say(L("Type your quadratic equation here!  e.g. x² + 6x + 5",
            "Taip persamaan kuasa dua anda di sini!  cth. x² + 6x + 5"), { state: 'point', duration: 4200 });
    });

    // hint timer: arm when a student touches the inputs but hasn't solved
    ['#inA', '#inB', '#inC'].forEach((id) => {
      const el = document.querySelector(id);
      if (el) { el.addEventListener('focus', armHint); el.addEventListener('input', armHint); }
    });

    // gentle concept tips while idle
    tipTimer = setInterval(() => {
      if (busy || (bubbleEl && bubbleEl.classList.contains('show'))) return;
      if (document.hidden) return;
      if (Math.random() < 0.55) say(rnd(TIPS), { state: 'idle', duration: 5200 });
    }, 32000);

    window.addEventListener('resize', () => {
      if (curState === 'idle') { const h = homeXY(); place(h.x, h.y, false); }
      if (bubbleEl && bubbleEl.classList.contains('show')) clampBubble();
    });
  }

  let hintLevel = 0;
  function armHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(offerHint, 20000);
  }
  function offerHint() {
    if (busy) { armHint(); return; }
    moveTo('.solver', { side: 'left' });
    setTimeout(showHintPrompt, REDUCE ? 0 : 900);
  }
  function showHintPrompt() {
    setState('think');
    say(L("Need a hint?", "Perlukan petunjuk?"), { hold: true });
    bubbleActions.style.display = 'flex';
    bubbleActions.innerHTML = '';
    const yes = document.createElement('button');
    yes.className = 'sq-btn primary'; yes.textContent = L('Show hint', 'Tunjuk petunjuk');
    yes.addEventListener('click', revealHint);
    const no = document.createElement('button');
    no.className = 'sq-btn ghost'; no.textContent = L('Not yet', 'Belum lagi');
    no.addEventListener('click', () => { hideBubble(); setState('idle'); armHint(); });
    bubbleActions.appendChild(yes); bubbleActions.appendChild(no);
    clampBubble();
  }
  function revealHint() {
    const fn = HINTS[Math.min(hintLevel, HINTS.length - 1)];
    say(fn(), { state: 'point', duration: 6000 });
    hintLevel = Math.min(hintLevel + 1, HINTS.length);
    if (hintLevel < HINTS.length) {
      // keep the bubble open with a "next hint" affordance
      setTimeout(() => {
        if (!bubbleEl.classList.contains('show')) return;
        bubbleActions.style.display = 'flex';
        bubbleActions.innerHTML = '';
        const more = document.createElement('button');
        more.className = 'sq-btn primary'; more.textContent = L('Another hint', 'Petunjuk lagi');
        more.addEventListener('click', revealHint);
        bubbleActions.appendChild(more);
        clampBubble();
      }, 1400);
    } else { hintLevel = 0; }
  }

  // ---- init -------------------------------------------------------------
  let started = false;
  function init() {
    if (started) return; started = true;

    const style = document.createElement('style');
    style.id = 'squary-css'; style.textContent = CSS;
    document.head.appendChild(style);

    confettiLayer = document.createElement('div');
    confettiLayer.id = 'squary-confetti';
    achEl = document.createElement('div');
    achEl.id = 'squary-ach';

    root = document.createElement('div');
    root.id = 'squary';
    charEl = document.createElement('div');
    charEl.className = 'squary-char';
    charEl.setAttribute('data-state', 'idle');
    charEl.setAttribute('role', 'button');
    charEl.setAttribute('tabindex', '0');
    charEl.setAttribute('aria-label', 'Squary, your learning buddy. Click for a tip.');
    charEl.innerHTML = SVG;
    bubbleEl = document.createElement('div');
    bubbleEl.className = 'squary-bubble';
    bubbleEl.setAttribute('aria-live', 'polite');
    bubbleText = document.createElement('span');
    bubbleActions = document.createElement('div');
    bubbleActions.className = 'sq-actions';
    bubbleActions.style.display = 'none';
    bubbleEl.appendChild(bubbleText); bubbleEl.appendChild(bubbleActions);
    root.appendChild(bubbleEl); root.appendChild(charEl);

    document.body.appendChild(confettiLayer);
    document.body.appendChild(achEl);
    document.body.appendChild(root);

    const h = homeXY(); place(h.x, h.y, false);
    wireAmbient();
  }

  return { init, greet, onSolveStart, onStep, onInvalid, say, setState, moveTo, confetti, _msgs: { CLICKS, TIPS } };
})();
