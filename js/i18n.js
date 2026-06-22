/* QuadVision — i18n.js
   Bilingual strings (English / Bahasa Melayu) + a tiny apply engine.
   Mark elements with data-i18n="key" (textContent) or
   data-i18n-ph="key" (placeholder). */
window.I18N = (function () {
  'use strict';

  const DICT = {
    en: {
      nav_solve: 'Solve', nav_learn: 'Learn', nav_scan: 'Scan', nav_team: 'Team',
      tagline: 'See the square behind the equation',
      hero_title: 'Quadratics you can actually <em>see</em>',
      hero_lede: 'Type a quadratic and watch it solved step by step — with the real square forming, tile by tile, beside its parabola.',
      lab_a: 'a', lab_b: 'b', lab_c: 'c',
      visualise: 'Visualise', reset: 'Reset', try_example: 'Try an example',
      eq_preview: 'Your equation',
      sum_title: 'Solution',
      sum_disc: 'Discriminant', sum_roots: 'Roots', sum_vertex: 'Vertex', sum_axis: 'Axis of symmetry',
      sum_vform: 'Vertex form', sum_sform: 'Standard form',
      roots_two: 'Two real roots', roots_double: 'One repeated root', roots_complex: 'No real roots (complex)',
      roots_linear: 'Linear — one root', roots_none: 'No solution', roots_all: 'True for every x',
      studio_title: 'The square, forming',
      studio_sub: 'Completing the square, shown as area.',
      graph_title: 'On the graph',
      graph_sub: 'Where the curve meets the x-axis.',
      step_of: 'Step',
      play: 'Play', pause: 'Pause', prev: 'Back', next: 'Next',
      or: 'or', repeated: 'repeated root', exact: 'exact:',
      noReal: 'No real value squares to a negative — so the roots are complex.',
      legend_sq: 'x² square', legend_strip: 'half-strips (b⁄2 · x)', legend_corner: 'added corner (b⁄2)²',
      scan_title: 'Scan a question',
      scan_sub: 'Point your camera at a printed quadratic, or upload a photo. QuadVision reads it and fills a, b and c for you.',
      scan_upload: 'Upload photo', scan_camera: 'Use camera', scan_reading: 'Reading the image…',
      scan_found: 'Found this equation', scan_use: 'Use these values', scan_retry: 'Try another photo',
      scan_seen: 'Text detected', scan_none: 'No quadratic spotted. Try a clearer, straight-on photo — or type the numbers in.',
      scan_tip: 'Tip: clear printed text like 2x² + 3x − 5 = 0 works best.',
      learn_title: 'Why completing the square works',
      learn_p1: 'Every quadratic ax² + bx + c hides a perfect square. The x² term is a literal square of side x. The bx term is a strip of width b you can split in half and wrap around two sides of that square.',
      learn_p2: 'Wrapping leaves one empty corner. Fill it with a small (b⁄2)² square and the whole shape becomes a clean square of side (x + b⁄2). That single idea turns any quadratic into (x + b⁄2)² = a number — and from there, x is one square-root away.',
      learn_p3: 'It is also where the quadratic formula comes from: do this with letters instead of numbers and x = (−b ± √(b² − 4ac)) ⁄ 2a falls straight out.',
      team_title: 'The team', team_sub: 'Built for KMJ Innovation Expo 2026 · PdP subtheme',
      role_lecturer: 'Supervising lecturer', role_leader: 'Team leader', role_member: 'Member',
      foot_built: 'QuadVision · Inovasi Lestari ke Arah Pendidikan Terbilang',
      foot_made: 'A learning tool for completing the square.',
      placeholder_name: 'Name'
    },
    ms: {
      nav_solve: 'Selesai', nav_learn: 'Pelajari', nav_scan: 'Imbas', nav_team: 'Kumpulan',
      tagline: 'Lihat segi empat di sebalik persamaan',
      hero_title: 'Kuasa dua yang boleh anda <em>lihat</em>',
      hero_lede: 'Taip persamaan kuasa dua dan lihat ia diselesaikan langkah demi langkah — dengan segi empat sebenar terbentuk, jubin demi jubin, di sebelah parabolanya.',
      lab_a: 'a', lab_b: 'b', lab_c: 'c',
      visualise: 'Visualkan', reset: 'Set semula', try_example: 'Cuba contoh',
      eq_preview: 'Persamaan anda',
      sum_title: 'Penyelesaian',
      sum_disc: 'Pembeza', sum_roots: 'Punca', sum_vertex: 'Verteks', sum_axis: 'Paksi simetri',
      sum_vform: 'Bentuk verteks', sum_sform: 'Bentuk piawai',
      roots_two: 'Dua punca nyata', roots_double: 'Satu punca berulang', roots_complex: 'Tiada punca nyata (kompleks)',
      roots_linear: 'Linear — satu punca', roots_none: 'Tiada penyelesaian', roots_all: 'Benar untuk setiap x',
      studio_title: 'Segi empat sedang terbentuk',
      studio_sub: 'Menyempurnakan kuasa dua, ditunjukkan sebagai luas.',
      graph_title: 'Pada graf',
      graph_sub: 'Tempat lengkung menyentuh paksi-x.',
      step_of: 'Langkah',
      play: 'Main', pause: 'Jeda', prev: 'Undur', next: 'Seterusnya',
      or: 'atau', repeated: 'punca berulang', exact: 'tepat:',
      noReal: 'Tiada nilai nyata yang kuasa duanya negatif — jadi puncanya kompleks.',
      legend_sq: 'segi empat x²', legend_strip: 'jalur separuh (b⁄2 · x)', legend_corner: 'sudut ditambah (b⁄2)²',
      scan_title: 'Imbas soalan',
      scan_sub: 'Halakan kamera ke persamaan kuasa dua bercetak, atau muat naik foto. QuadVision membacanya dan mengisi a, b dan c untuk anda.',
      scan_upload: 'Muat naik foto', scan_camera: 'Guna kamera', scan_reading: 'Sedang membaca imej…',
      scan_found: 'Persamaan dijumpai', scan_use: 'Guna nilai ini', scan_retry: 'Cuba foto lain',
      scan_seen: 'Teks dikesan', scan_none: 'Tiada kuasa dua dikesan. Cuba foto yang lebih jelas dan lurus — atau taip nombornya.',
      scan_tip: 'Petua: teks bercetak jelas seperti 2x² + 3x − 5 = 0 paling sesuai.',
      learn_title: 'Mengapa menyempurnakan kuasa dua berkesan',
      learn_p1: 'Setiap kuasa dua ax² + bx + c menyembunyikan satu segi empat sama sempurna. Sebutan x² ialah segi empat bersisi x. Sebutan bx pula jalur berlebar b yang boleh dibahagi dua dan dililit pada dua sisi segi empat itu.',
      learn_p2: 'Lilitan itu meninggalkan satu sudut kosong. Isikan dengan segi empat kecil (b⁄2)² dan keseluruhan bentuk menjadi segi empat kemas bersisi (x + b⁄2). Idea tunggal ini menukar mana-mana kuasa dua kepada (x + b⁄2)² = satu nombor — dan dari situ, x hanya sepunca kuasa dua jauhnya.',
      learn_p3: 'Di sinilah juga asal rumus kuasa dua: lakukan ini dengan huruf dan bukan nombor, maka x = (−b ± √(b² − 4ac)) ⁄ 2a terhasil terus.',
      team_title: 'Kumpulan kami', team_sub: 'Dibina untuk KMJ Innovation Expo 2026 · Subtema PdP',
      role_lecturer: 'Pensyarah pembimbing', role_leader: 'Ketua kumpulan', role_member: 'Ahli',
      foot_built: 'QuadVision · Inovasi Lestari ke Arah Pendidikan Terbilang',
      foot_made: 'Alat pembelajaran untuk menyempurnakan kuasa dua.',
      placeholder_name: 'Nama'
    }
  };

  let lang = 'en';
  const subs = [];

  function t(key) { return (DICT[lang] && DICT[lang][key]) || (DICT.en[key]) || key; }

  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n'));
    });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    document.documentElement.lang = lang === 'ms' ? 'ms' : 'en';
  }

  function set(next) {
    lang = (next === 'ms') ? 'ms' : 'en';
    try { localStorage.setItem('qv-lang', lang); } catch (e) {}
    apply(document);
    subs.forEach((fn) => fn(lang));
  }

  function init() {
    let saved = null;
    try { saved = localStorage.getItem('qv-lang'); } catch (e) {}
    // English is the default; only an explicit saved choice switches to Malay.
    lang = saved === 'ms' ? 'ms' : 'en';
    apply(document);
  }

  function onChange(fn) { subs.push(fn); }
  function current() { return lang; }
  function labels() { return { or: t('or'), repeated: t('repeated'), exact: t('exact'), noReal: t('noReal') }; }

  return { init, set, apply, t, onChange, current, labels };
})();
