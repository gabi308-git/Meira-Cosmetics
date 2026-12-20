/* Meira social studio: renders brand layouts to exact-size canvases.
   Tokens mirror SKILL.md (and the site's styles.css). */
(function () {
  'use strict';

  var C = {
    paper: '#FCFBF8', cream: '#F5F1EA', sand: '#ECE9DF', sageLight: '#E4E5D7', sage: '#A9AE95',
    sageDark: '#616650', greige: '#B4AEA4', walnut: '#7A5A43', walnutDark: '#5E4433',
    ink: '#2E2C27', muted: '#5B5850', champagne: '#D6C4A0', inkText: '#F2EEE6'
  };
  var THEMES = {
    paper: { bg: C.paper, title: C.ink, body: C.muted, label: C.sageDark, accent: C.walnut, deco: C.sage, line: C.greige },
    sand:  { bg: C.sand,  title: C.ink, body: C.muted, label: C.sageDark, accent: C.walnut, deco: C.sage, line: C.greige },
    cream: { bg: C.cream, title: C.ink, body: C.muted, label: C.sageDark, accent: C.walnut, deco: C.sage, line: C.greige },
    ink:   { bg: C.ink,   title: C.inkText, body: '#D9D3C7', label: C.champagne, accent: C.champagne, deco: C.champagne, line: 'rgba(214,196,160,.45)' }
  };
  var FORMATS = {
    post:   { w: 1080, h: 1350, m: 96, top: 110, bottom: 110 },
    square: { w: 1080, h: 1080, m: 96, top: 96,  bottom: 96 },
    story:  { w: 1080, h: 1920, m: 110, top: 270, bottom: 360 },
    gbp:    { w: 1200, h: 900,  m: 90,  top: 80,  bottom: 80 }
  };
  var F = { head: 'Heebo', body: 'Assistant', brand: 'Montserrat' };
  var SPRIG = [
    'M60 215 C58 160 62 110 60 10',
    'M60 180 C40 172 28 158 26 140 C44 146 56 160 60 180Z', 'M60 165 C80 157 92 143 94 125 C76 131 64 145 60 165Z',
    'M60 140 C42 132 32 118 31 100 C47 106 58 120 60 140Z', 'M60 122 C78 114 88 100 89 82 C73 88 62 102 60 122Z',
    'M60 98 C45 91 37 79 36 64 C50 69 59 81 60 98Z', 'M60 80 C75 73 83 61 84 46 C70 51 61 63 60 80Z',
    'M60 52 C50 46 45 36 45 25 C55 29 60 39 60 52Z', 'M60 40 C70 34 75 24 75 13 C65 17 60 27 60 40Z'
  ];

  // ---------- helpers ----------
  function font(weight, size, family) { return weight + ' ' + size + 'px "' + family + '", Arial, sans-serif'; }
  function wrap(ctx, text, maxW) {
    var out = [];
    String(text || '').split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  // Draw wrapped RTL text. align: 'right' | 'center'. Returns the y after the block.
  function text(ctx, str, o) {
    if (!str) return o.y;
    ctx.save();
    ctx.font = font(o.weight, o.size, o.family); ctx.fillStyle = o.color;
    ctx.direction = 'rtl'; ctx.textAlign = o.align === 'center' ? 'center' : 'right'; ctx.textBaseline = 'alphabetic';
    var lines = wrap(ctx, str, o.maxW), lh = o.size * (o.lh || 1.5), y = o.y + o.size;
    if (o.maxLines && lines.length > o.maxLines) { lines = lines.slice(0, o.maxLines); lines[lines.length - 1] += '…'; }
    lines.forEach(function (l, i) { ctx.fillText(l, o.x, y + i * lh); });
    ctx.restore();
    return o.y + o.size + (lines.length - 1) * lh + o.size * 0.35;
  }
  function measureBlock(ctx, str, o) {
    if (!str) return 0;
    ctx.save(); ctx.font = font(o.weight, o.size, o.family);
    var n = wrap(ctx, str, o.maxW).length; ctx.restore();
    if (o.maxLines) n = Math.min(n, o.maxLines);
    return o.size + (n - 1) * o.size * (o.lh || 1.5) + o.size * 0.35;
  }
  function spaced(ctx, str, x, y, spacing, align) {
    // letter-spaced Latin text (logo, kickers), LTR
    ctx.save(); ctx.direction = 'ltr'; ctx.textAlign = 'left';
    var chars = str.split(''), widths = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + spacing * (chars.length - 1);
    var start = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    chars.forEach(function (c, i) { ctx.fillText(c, start, y); start += widths[i] + spacing; });
    ctx.restore();
  }
  function logo(ctx, cx, y, color, scale) {
    scale = scale || 1; ctx.save(); ctx.fillStyle = color;
    ctx.font = font(300, 54 * scale, F.brand); spaced(ctx, 'ME', cx, y, 54 * scale * 0.22, 'center');
    ctx.font = font(400, 15 * scale, F.brand); spaced(ctx, 'SKIN AND SOUL CARE', cx, y + 34 * scale, 15 * scale * 0.4, 'center');
    ctx.restore();
  }
  function sprig(ctx, x, y, h, color, alpha, rot, flip) {
    var s = h / 220; ctx.save(); ctx.translate(x, y); ctx.rotate((rot || 0) * Math.PI / 180);
    if (flip) ctx.scale(-1, 1);
    ctx.scale(s, s); ctx.translate(-60, -110);
    ctx.globalAlpha = alpha == null ? 0.3 : alpha; ctx.strokeStyle = color; ctx.lineWidth = 1.4 / s * 1.6 * s; ctx.lineCap = 'round';
    ctx.lineWidth = 1.3;
    SPRIG.forEach(function (d) { ctx.stroke(new Path2D(d)); });
    ctx.restore();
  }
  function cover(ctx, img, x, y, w, h, posY) {
    var r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r;
    var sx = (img.width - sw) / 2, sy = (img.height - sh) * (posY == null ? 0.4 : posY);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function pill(ctx, label, cx, y, bg, fg) {
    ctx.save(); ctx.font = font(700, 40, F.body); ctx.direction = 'rtl';
    var w = ctx.measureText(label).width + 120, h = 100;
    roundRect(ctx, cx - w / 2, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx, y + h / 2 + 2);
    ctx.restore(); return y + h;
  }
  function counter(ctx, fmt, i, n, color) {
    if (n < 2) return;
    ctx.save(); ctx.font = font(400, 26, F.brand); ctx.fillStyle = color; ctx.globalAlpha = 0.75;
    ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.fillText((i + 1) + '/' + n, fmt.m, fmt.h - fmt.bottom + 56);
    ctx.restore();
  }
  function loadImg(src) {
    return new Promise(function (res, rej) {
      if (!src) return res(null);
      var im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('Image failed: ' + src)); }; im.src = src;
    });
  }

  // ---------- layouts ----------
  var L = {};

  L.cover = function (ctx, fmt, t, s, img) {
    var W = fmt.w, H = fmt.h, m = fmt.m, R = W - m, maxW = W - 2 * m;
    if (img) cover(ctx, img, 0, 0, W, H, s.photoY); else { ctx.fillStyle = C.sand; ctx.fillRect(0, 0, W, H); }
    var g = ctx.createLinearGradient(0, H * 0.35, 0, H);
    g.addColorStop(0, 'rgba(46,44,39,0)'); g.addColorStop(1, 'rgba(46,44,39,0.82)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var tO = { x: R, maxW: maxW, size: s.titleSize || 96, weight: 700, family: F.head, color: C.inkText, lh: 1.15, maxLines: 3 };
    var subO = { x: R, maxW: maxW, size: 42, weight: 400, family: F.body, color: '#E9E4DA', lh: 1.45, maxLines: 2 };
    var blockH = (s.label ? 62 : 0) + measureBlock(ctx, s.title, tO) + (s.sub ? 20 + measureBlock(ctx, s.sub, subO) : 0);
    var y = H - fmt.bottom - blockH - 40;
    if (s.label) { text(ctx, s.label, { x: R, y: y, maxW: maxW, size: 30, weight: 700, family: F.body, color: C.champagne }); y += 62; }
    y = text(ctx, s.title, Object.assign(tO, { y: y }));
    if (s.sub) text(ctx, s.sub, Object.assign(subO, { y: y + 20 }));
    logo(ctx, W / 2, fmt.top - 20, C.inkText, 0.8);
  };

  L.tip = function (ctx, fmt, t, s) {
    var W = fmt.w, H = fmt.h, m = fmt.m, R = W - m, maxW = W - 2 * m;
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    sprig(ctx, m + 40, H - fmt.bottom - 120, 380, t.deco, 0.35, -16);
    var y = fmt.top + 40;
    if (s.label) { y = text(ctx, s.label, { x: R, y: y, maxW: maxW, size: 30, weight: 700, family: F.body, color: t.label }) + 30; }
    if (s.num) {
      ctx.save(); ctx.font = font(300, 200, F.brand); ctx.fillStyle = t.accent; ctx.direction = 'ltr'; ctx.textAlign = 'right';
      ctx.fillText(s.num, R, y + 170); ctx.restore(); y += 230;
      ctx.fillStyle = t.line; ctx.fillRect(R - 120, y, 120, 3); y += 60;
    }
    y = text(ctx, s.title, { x: R, y: y, maxW: maxW, size: s.titleSize || 84, weight: 700, family: F.head, color: t.title, lh: 1.15, maxLines: 3 }) + 30;
    text(ctx, s.body, { x: R, y: y, maxW: maxW - 40, size: 40, weight: 400, family: F.body, color: t.body, lh: 1.55, maxLines: 6 });
  };

  L.treatment = function (ctx, fmt, t, s, img) {
    var W = fmt.w, H = fmt.h, m = fmt.m, R = W - m, maxW = W - 2 * m, ph = Math.round(H * 0.58);
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    if (img) cover(ctx, img, 0, 0, W, ph, s.photoY); else { ctx.fillStyle = C.sageLight; ctx.fillRect(0, 0, W, ph); }
    var y = ph + 70;
    if (s.label) { y = text(ctx, s.label, { x: R, y: y, maxW: maxW, size: 30, weight: 700, family: F.body, color: t.label }) + 18; }
    y = text(ctx, s.title, { x: R, y: y, maxW: maxW, size: s.titleSize || 80, weight: 700, family: F.head, color: t.title, lh: 1.15, maxLines: 2 }) + 18;
    text(ctx, s.body, { x: R, y: y, maxW: maxW, size: 38, weight: 400, family: F.body, color: t.body, lh: 1.5, maxLines: 3 });
  };

  L.quote = function (ctx, fmt, t, s) {
    var W = fmt.w, H = fmt.h, m = fmt.m, maxW = W - 2 * m - 40;
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    sprig(ctx, W - m - 30, fmt.top + 120, 300, t.deco, 0.3, 14, true);
    var qO = { x: W / 2, maxW: maxW, size: s.textSize || 54, weight: 500, family: F.head, color: t.title, lh: 1.45, align: 'center', maxLines: 8 };
    var bh = 150 + measureBlock(ctx, s.text, qO) + 110;
    var y = (H - bh) / 2;
    ctx.save(); ctx.font = font(400, 220, F.head); ctx.fillStyle = t.accent; ctx.globalAlpha = 0.5; ctx.textAlign = 'center';
    ctx.fillText('״', W / 2, y + 200); ctx.restore();
    y = text(ctx, s.text, Object.assign(qO, { y: y + 150 })) + 40;
    ctx.fillStyle = t.line; ctx.fillRect(W / 2 - 40, y, 80, 3);
    if (s.name) text(ctx, s.name, { x: W / 2, y: y + 30, maxW: maxW, size: 34, weight: 600, family: F.body, color: t.label, align: 'center' });
    logo(ctx, W / 2, H - fmt.bottom + 20, t.title, 0.6);
  };

  L.statement = function (ctx, fmt, t, s) {
    var W = fmt.w, H = fmt.h, m = fmt.m, maxW = W - 2 * m;
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    sprig(ctx, m + 60, H - fmt.bottom - 60, 340, t.deco, 0.3, -18);
    var tO = { x: W / 2, maxW: maxW, size: s.titleSize || 104, weight: 700, family: F.head, color: t.title, lh: 1.15, align: 'center', maxLines: 4 };
    var bO = { x: W / 2, maxW: maxW - 80, size: 40, weight: 400, family: F.body, color: t.body, lh: 1.5, align: 'center', maxLines: 4 };
    var bh = (s.label ? 70 : 0) + measureBlock(ctx, s.title, tO) + (s.body ? 30 + measureBlock(ctx, s.body, bO) : 0);
    var y = (H - bh) / 2;
    if (s.label) { text(ctx, s.label, { x: W / 2, y: y, maxW: maxW, size: 30, weight: 700, family: F.body, color: t.label, align: 'center' }); y += 70; }
    y = text(ctx, s.title, Object.assign(tO, { y: y }));
    if (s.body) text(ctx, s.body, Object.assign(bO, { y: y + 30 }));
    logo(ctx, W / 2, fmt.top - 10, t.title, 0.7);
  };

  L.cta = function (ctx, fmt, t, s) {
    var W = fmt.w, H = fmt.h, m = fmt.m, maxW = W - 2 * m;
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    // fine champagne frame like the gift card
    ctx.strokeStyle = t.line; ctx.lineWidth = 2; roundRect(ctx, 40, 40, W - 80, H - 80, 28); ctx.stroke();
    sprig(ctx, W - m - 10, H - fmt.bottom - 110, 300, t.deco, 0.28, 16, true);
    var tO = { x: W / 2, maxW: maxW, size: s.titleSize || 96, weight: 700, family: F.head, color: t.title, lh: 1.15, align: 'center', maxLines: 3 };
    var bO = { x: W / 2, maxW: maxW, size: 42, weight: 400, family: F.body, color: t.body, lh: 1.45, align: 'center', maxLines: 3 };
    var bh = 150 + measureBlock(ctx, s.title, tO) + (s.body ? 24 + measureBlock(ctx, s.body, bO) : 0) + 70 + 100 + 80;
    var y = (H - bh) / 2;
    logo(ctx, W / 2, y + 50, t.title, 1); y += 150;
    y = text(ctx, s.title, Object.assign(tO, { y: y }));
    if (s.body) y = text(ctx, s.body, Object.assign(bO, { y: y + 24 }));
    var dark = t.bg === C.ink;
    y = pill(ctx, s.button || 'לתיאום בוואטסאפ', W / 2, y + 70, dark ? C.inkText : C.ink, dark ? C.ink : C.inkText);
    text(ctx, s.contact || '054-307-0902 · הרצליה · \u2066@me_by_meira\u2069', { x: W / 2, y: y + 36, maxW: maxW, size: 32, weight: 400, family: F.body, color: t.body, align: 'center' });
  };

  // ---------- render ----------
  var lastSpec = null;
  async function renderSpec(spec) {
    if (typeof spec === 'string') spec = JSON.parse(spec);
    lastSpec = spec;
    var fmt = FORMATS[spec.format || 'post'] || FORMATS.post;
    await Promise.all([
      document.fonts.load(font(700, 80, F.head), 'אבג'), document.fonts.load(font(500, 80, F.head), 'אבג'),
      document.fonts.load(font(400, 40, F.body), 'אבג'), document.fonts.load(font(600, 40, F.body), 'אבג'),
      document.fonts.load(font(700, 40, F.body), 'אבג'),
      document.fonts.load(font(300, 54, F.brand), 'ME'), document.fonts.load(font(400, 20, F.brand), 'SKIN')
    ]).catch(function () {});
    var out = document.getElementById('out'); out.innerHTML = '';
    var slides = spec.slides || [], canvases = [];
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i], layout = L[s.layout];
      if (!layout) throw new Error('Unknown layout: ' + s.layout);
      var defTheme = s.layout === 'cta' ? 'ink' : (spec.theme || 'paper');
      var t = THEMES[s.theme || defTheme] || THEMES.paper;
      var c = document.createElement('canvas'); c.width = fmt.w; c.height = fmt.h;
      var ctx = c.getContext('2d');
      var img = await loadImg(s.photo);
      layout(ctx, fmt, t, s, img);
      counter(ctx, fmt, i, slides.length, s.layout === 'cover' ? C.inkText : t.body);
      var name = (spec.name || 'meira') + '-' + String(i + 1).padStart(2, '0') + '.png';
      c.dataset.name = name; canvases.push(c);
      var fig = document.createElement('figure'), cap = document.createElement('figcaption'), a = document.createElement('a');
      a.textContent = name; a.download = name; a.href = c.toDataURL('image/png');
      cap.appendChild(a); fig.appendChild(c); fig.appendChild(cap); out.appendChild(fig);
    }
    status(slides.length + ' slides rendered (' + fmt.w + '×' + fmt.h + ')');
    return canvases.map(function (c) { return c.dataset.name; });
  }
  async function saveAll() {
    var cs = document.querySelectorAll('#out canvas'), saved = [];
    for (var i = 0; i < cs.length; i++) {
      var blob = await new Promise(function (r) { cs[i].toBlob(r, 'image/png'); });
      var res = await fetch('/save/' + cs[i].dataset.name, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: blob });
      if (!res.ok) throw new Error('Save failed: ' + cs[i].dataset.name);
      saved.push(cs[i].dataset.name);
    }
    status('Saved ' + saved.length + ' files');
    return saved;
  }
  function status(s) { var el = document.getElementById('status'); if (el) el.textContent = s; }

  window.renderSpec = renderSpec; window.saveAll = saveAll; window.MEIRA = { colors: C, themes: THEMES, formats: FORMATS };

  var SAMPLE = {
    name: 'sample', format: 'post', theme: 'paper',
    slides: [
      { layout: 'cover', photo: '/media/treatments/pigmentation.jpg', label: 'טיפ מקצועי', title: '3 דברים שחשוב לדעת על פיגמנטציה' },
      { layout: 'tip', num: '01', title: 'הגנה מהשמש כל יום', body: 'גם בחורף וגם בימים מעוננים. בלי הגנה יומית, כל טיפול בפיגמנטציה עובד קשה יותר.' },
      { layout: 'treatment', photo: '/media/treatments/ipl.jpg', label: 'טיפולים', title: 'IPL', body: 'טיפול באור שמסייע לאיחוד גוון העור, לפי אבחון אישי.' },
      { layout: 'statement', theme: 'sand', label: 'קצת עליי', title: 'קשובה לעור שלך.', body: 'אבחון אישי, תוכנית מותאמת וליווי צמוד עד לתוצאה.' },
      { layout: 'cta', title: 'רוצים להתחיל?', body: 'פגישת ייעוץ ואבחון עור אישי' }
    ]
  };
  document.addEventListener('DOMContentLoaded', function () {
    var ta = document.getElementById('spec'); ta.value = JSON.stringify(SAMPLE, null, 2);
    document.getElementById('render').onclick = function () { renderSpec(ta.value).catch(function (e) { status(e.message); }); };
    document.getElementById('save').onclick = function () { saveAll().catch(function (e) { status(e.message); }); };
  });
})();
