/* Client forms: fill in, sign, produce a PDF in the browser, send it to Meira.
   Nothing is stored by the site. The PDF is built here (canvas pages -> JPEG -> PDF) and the client
   sends it with the share sheet (WhatsApp / mail) or downloads it.
   Optional: when business.endpoint (forms-data.js) is set (Google Apps Script web app, see tools/forms-drive.gs),
   a copy is also saved automatically to Meira's Google Drive and emailed to her. */
(function () {
  'use strict';


  var DATA = window.MEIRA_FORMS;
  var root = document.getElementById('form-root');
  var chooser = document.getElementById('form-chooser');
  if (!DATA || !root || !chooser) return;
  var B = DATA.business;
  var FORMS_ENDPOINT = '', MEIRA_EMAIL = '';
  function config() { FORMS_ENDPOINT = B.endpoint || ''; MEIRA_EMAIL = B.email || ''; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* ---------------- Rendering the form ---------------- */
  function field(id, label, type, opts) {
    opts = opts || {};
    return '<label class="ff' + (opts.wide ? ' ff-wide' : '') + '"><span class="ff-label">' + esc(label) + (opts.req ? ' <b aria-hidden="true">*</b>' : ' <small>(לא חובה)</small>') + '</span>' +
      '<input id="f-' + id + '" name="' + id + '" type="' + type + '"' + (opts.req ? ' required' : '') +
      (opts.ac ? ' autocomplete="' + opts.ac + '"' : '') + (opts.im ? ' inputmode="' + opts.im + '"' : '') + (opts.dir ? ' dir="' + opts.dir + '"' : '') + '></label>';
  }

  function yesNo(q, prefix) {
    var name = prefix + q.id;
    return '<div class="yn" data-q="' + name + '">' +
      '<fieldset><legend class="yn-q">' + esc(q.q) + '</legend>' +
      '<div class="yn-opts">' +
      '<label><input type="radio" name="' + name + '" value="yes" required><span>כן</span></label>' +
      '<label><input type="radio" name="' + name + '" value="no"><span>לא</span></label>' +
      '</div></fieldset>' +
      (q.detail ? '<label class="yn-detail" hidden><span class="ff-label">' + esc(q.detail) + '</span><textarea name="' + name + '_d" rows="2"></textarea></label>' : '') +
      '</div>';
  }

  function infoBlock(b) {
    var h = '<h3>' + esc(b.h) + '</h3>';
    (b.p || []).forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
    if (b.ul) h += '<ul>' + b.ul.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (b.ol) h += '<ol>' + b.ol.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    return h;
  }

  function sigPad(id, label) {
    return '<div class="sig" data-sig="' + id + '"><span class="ff-label">' + esc(label) + '</span>' +
      '<div class="sig-box"><canvas aria-label="' + esc(label) + ' – יש לחתום עם האצבע או העכבר"></canvas><span class="sig-hint" aria-hidden="true">חתימה כאן</span></div>' +
      '<button type="button" class="sig-clear">ניקוי החתימה</button></div>';
  }

  function renderForm(F) {
    var n = 0;
    function sec(title, body, cls) { n++; return '<section class="fsec' + (cls ? ' ' + cls : '') + '"><h2><span class="fsec-n">' + n + '</span>' + esc(title) + '</h2>' + body + '</section>'; }

    var html = '<div class="form-head"><p class="label">' + esc(F.subtitle) + '</p><h1>' + esc(F.title) + '</h1>' +
      '<p class="form-lead">' + (FORMS_ENDPOINT ? 'ממלאים, חותמים, ובלחיצה על סיום הטופס החתום נשלח אליי אוטומטית.' : 'ממלאים, חותמים, ובסוף נוצר קובץ PDF לשליחה אליי. הפרטים לא נשמרים באתר.') + '</p>' +
      '<a class="text-link form-switch" href="#' + (F.key === 'ipl' ? 'hair' : 'ipl') + '">למעבר לטופס ' + esc(F.key === 'ipl' ? 'הסרת שיער' : 'IPL') + '</a></div>';

    html += '<form id="client-form" novalidate>';

    html += sec('פרטים אישיים', '<div class="ff-grid">' +
      field('firstName', 'שם פרטי', 'text', { req: 1, ac: 'given-name' }) +
      field('lastName', 'שם משפחה', 'text', { req: 1, ac: 'family-name' }) +
      field('idNum', 'תעודת זהות', 'text', { req: 1, im: 'numeric', dir: 'ltr' }) +
      field('birthDate', 'תאריך לידה', 'date', { req: 1, ac: 'bday' }) +
      '<fieldset class="ff ff-gender"><legend class="ff-label">מין <b aria-hidden="true">*</b></legend><div class="yn-opts">' +
      '<label><input type="radio" name="gender" value="נקבה" required><span>נקבה</span></label>' +
      '<label><input type="radio" name="gender" value="זכר"><span>זכר</span></label></div></fieldset>' +
      field('mobile', 'טלפון נייד', 'tel', { req: 1, ac: 'tel', dir: 'ltr' }) +
      field('city', 'עיר מגורים', 'text', { req: 1, ac: 'address-level2' }) +
      field('street', 'רחוב ומספר', 'text', { ac: 'street-address' }) +
      field('email', 'דואר אלקטרוני', 'email', { ac: 'email', dir: 'ltr' }) +
      field('homePhone', 'טלפון בית', 'tel', { dir: 'ltr' }) +
      '</div>');

    if (F.treatmentTypes) {
      html += sec('סוג הטיפול המבוקש', '<p class="hint">אפשר לסמן יותר מאחד.</p><div class="checks checks-row">' +
        F.treatmentTypes.map(function (t, i) { return '<label class="chk"><input type="checkbox" name="ttype" value="' + esc(t) + '"><span>' + esc(t) + '</span></label>'; }).join('') + '</div>');
    }

    var health = '<p class="hint">יש לסמן כן או לא בכל שאלה. בתשובה "כן" ייפתח מקום לפרט.</p>' +
      F.clinical.map(function (q) { return yesNo(q, 'c_'); }).join('') +
      F.extraHealth.map(function (q) { return yesNo(q, 'h_'); }).join('');
    html += sec('שאלון קליני והצהרת בריאות', health);

    if (F.contraChecklist) {
      var C = F.contraChecklist;
      html += sec(C.h, '<p class="hint">' + esc(C.intro) + '</p><div class="checks" id="contra">' +
        C.items.map(function (t, i) { return '<label class="chk"><input type="checkbox" name="contra" value="' + esc(t) + '"><span>' + esc(t) + '</span></label>'; }).join('') +
        '<label class="chk chk-none"><input type="checkbox" name="contraNone" value="1"><span>אף אחד מהמצבים האלה לא נכון לגביי</span></label></div>');
    }

    html += sec('מידע על הטיפול', '<div class="info">' + F.info.map(infoBlock).join('') + '</div>', 'fsec-info');

    var decl = (F.declarationIntro ? '<p>' + esc(F.declarationIntro) + '</p>' : '') + '<ol class="decl">' + F.declaration.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol>';
    decl += '<label class="ff ff-wide"><span class="ff-label">הערות <small>(לא חובה)</small></span><textarea name="notes" rows="3"></textarea></label>';
    if (F.mediaConsent) {
      decl += '<label class="chk chk-block"><input type="checkbox" name="media" value="1"><span><strong>הסכמה לצילום ולפרסום (לא חובה):</strong> ' + esc(DATA.mediaConsent) + '</span></label>';
    }
    decl += '<label class="chk chk-block chk-main"><input type="checkbox" name="agree" value="1" required><span>קראתי והבנתי את כל האמור בטופס, הפרטים שמסרתי נכונים, ואני נותנ/ת את הסכמתי לטיפול. <b aria-hidden="true">*</b></span></label>';
    html += sec('הצהרת המטופל/ת', decl);

    html += sec('חתימה', sigPad('client', 'חתימת המטופל/ת') +
      '<label class="chk chk-block"><input type="checkbox" name="minor" value="1"><span>המטופל/ת מתחת לגיל 18 (חתימת הורה/אפוטרופוס)</span></label>' +
      '<div class="guardian" hidden><div class="ff-grid">' +
      field('gName', 'שם ההורה/האפוטרופוס', 'text', {}) + field('gId', 'ת״ז ההורה', 'text', { im: 'numeric', dir: 'ltr' }) + field('gPhone', 'טלפון נייד של ההורה', 'tel', { dir: 'ltr' }) +
      '</div>' + sigPad('guardian', 'חתימת ההורה/האפוטרופוס') + '</div>');

    html += '<details class="therapist"><summary>למילוי המטפלת בקליניקה</summary>' +
      '<fieldset class="ff"><legend class="ff-label">גוון העור (Fitzpatrick)</legend><div class="yn-opts fitz">' +
      ['I', 'II', 'III', 'IV', 'V', 'VI'].map(function (v) { return '<label><input type="radio" name="fitz" value="' + v + '"><span dir="ltr">' + v + '</span></label>'; }).join('') +
      '</div></fieldset>' + sigPad('therapist', 'חתימת המטפלת – ' + B.therapist) + '</details>';

    html += '<div class="form-submit"><p class="form-error" id="form-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-dark">סיום והפקת הטופס</button></div>';
    html += '</form>';

    html += '<div class="done" id="done" hidden tabindex="-1"></div>';
    return html;
  }

  /* ---------------- Signature pads ---------------- */
  var pads = {};
  function setupPad(wrap) {
    var id = wrap.getAttribute('data-sig');
    var cv = $('canvas', wrap), ctx = cv.getContext('2d');
    var pad = { canvas: cv, empty: true, wrap: wrap };
    pads[id] = pad;
    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.max(window.devicePixelRatio || 1, 2);
      if (!r.width) return;
      var keep = pad.empty ? null : cv.toDataURL();
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1f2a44';
      if (keep) { var im = new Image(); im.onload = function () { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, 0, 0, cv.width, cv.height); ctx.restore(); }; im.src = keep; }
    }
    size();
    pad.resize = size;
    var drawing = false, last = null;
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#1f2a44'; ctx.fill();
      if (pad.empty) { pad.empty = false; wrap.classList.add('signed'); wrap.classList.remove('invalid'); }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; e.preventDefault();
      var p = pt(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { cv.addEventListener(t, function () { drawing = false; }); });
    $('.sig-clear', wrap).addEventListener('click', function () {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore();
      pad.empty = true; wrap.classList.remove('signed');
    });
  }

  /* ---------------- Collect + validate ---------------- */
  function val(form, name) { var el = form.elements[name]; if (!el) return ''; return (el.value || '').trim(); }
  function radio(form, name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }

  function validate(F, form) {
    $$('.invalid', form).forEach(function (el) { el.classList.remove('invalid'); });
    var bad = [];
    function mark(el) { var box = el.closest('.ff, .yn, .sig, .chk, .checks, fieldset') || el; box.classList.add('invalid'); bad.push(box); }

    ['firstName', 'lastName', 'idNum', 'birthDate', 'mobile', 'city'].forEach(function (n) { if (!val(form, n)) mark(form.elements[n]); });
    if (!radio(form, 'gender')) mark(form.querySelector('input[name="gender"]'));
    var em = val(form, 'email'); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) mark(form.elements.email);

    F.clinical.concat(F.extraHealth).forEach(function (q) {
      var pre = F.clinical.indexOf(q) > -1 ? 'c_' : 'h_', name = pre + q.id;
      var a = radio(form, name), box = form.querySelector('[data-q="' + name + '"]');
      if (!a) { box.classList.add('invalid'); bad.push(box); }
      else if (a === 'yes' && q.detail && !val(form, name + '_d')) { box.classList.add('invalid'); bad.push(box); }
    });

    if (F.contraChecklist) {
      var any = form.querySelectorAll('input[name="contra"]:checked').length || form.elements.contraNone.checked;
      if (!any) { var c = $('#contra', form); c.classList.add('invalid'); bad.push(c); }
    }
    if (!form.elements.agree.checked) mark(form.elements.agree);
    if (pads.client.empty) { pads.client.wrap.classList.add('invalid'); bad.push(pads.client.wrap); }
    if (form.elements.minor.checked) {
      if (!val(form, 'gName')) mark(form.elements.gName);
      if (pads.guardian.empty) { pads.guardian.wrap.classList.add('invalid'); bad.push(pads.guardian.wrap); }
    }
    return bad;
  }

  function collect(F, form) {
    var now = new Date();
    var d = {
      F: F, now: now,
      dateStr: now.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      timeStr: now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }),
      person: {}, ttypes: [], answers: [], contra: [], contraNone: false
    };
    ['firstName', 'lastName', 'idNum', 'birthDate', 'mobile', 'city', 'street', 'email', 'homePhone', 'notes', 'gName', 'gId', 'gPhone'].forEach(function (n) { d.person[n] = val(form, n); });
    if (d.person.birthDate) { var p = d.person.birthDate.split('-'); if (p.length === 3) d.person.birthDate = p[2] + '/' + p[1] + '/' + p[0]; }
    d.person.gender = radio(form, 'gender');
    d.ttypes = $$('input[name="ttype"]:checked', form).map(function (x) { return x.value; });
    F.clinical.concat(F.extraHealth).forEach(function (q) {
      var name = (F.clinical.indexOf(q) > -1 ? 'c_' : 'h_') + q.id, a = radio(form, name);
      d.answers.push({ q: q.q, yes: a === 'yes', detail: a === 'yes' ? val(form, name + '_d') : '' });
    });
    if (F.contraChecklist) { d.contra = $$('input[name="contra"]:checked', form).map(function (x) { return x.value; }); d.contraNone = form.elements.contraNone.checked; }
    d.media = F.mediaConsent ? !!form.elements.media.checked : null;
    d.minor = form.elements.minor.checked;
    d.fitz = radio(form, 'fitz');
    d.sig = {};
    ['client', 'guardian', 'therapist'].forEach(function (k) { if (pads[k] && !pads[k].empty) d.sig[k] = pads[k].canvas; });
    return d;
  }

  /* ---------------- PDF: lay out pages on canvas ---------------- */
  var PW = 1240, PH = 1754, M = 96, CW = PW - 2 * M;
  var INK = '#2E2C27', MUTED = '#6B675E', SAGE = '#616650', WALNUT = '#7A5A43', LINE = '#D9D4C8', SAND = '#F3F0E8';
  var BODY = '"Assistant", "Heebo", Arial, sans-serif', HEAD = '"Heebo", "Assistant", Arial, sans-serif';

  function Doc() {
    this.pages = []; this.newPage();
  }
  Doc.prototype.newPage = function () {
    var c = document.createElement('canvas'); c.width = PW; c.height = PH;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH);
    x.direction = 'rtl'; x.textBaseline = 'alphabetic';
    this.pages.push(c); this.ctx = x; this.y = this.pages.length === 1 ? M : M + 40;
  };
  Doc.prototype.need = function (h) { if (this.y + h > PH - M - 40) this.newPage(); };
  Doc.prototype.font = function (size, weight, fam) { this.ctx.font = (weight || 400) + ' ' + size + 'px ' + (fam || BODY); };
  Doc.prototype.wrap = function (text, w) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (this.ctx.measureText(t).width > w && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  };
  Doc.prototype.text = function (text, o) {
    o = o || {};
    var size = o.size || 23, lh = o.lh || Math.round(size * 1.5), indent = o.indent || 0, w = o.width || (CW - indent);
    this.font(size, o.weight, o.fam);
    var lines = this.wrap(text, w), self = this;
    lines.forEach(function (ln, i) {
      self.need(lh);
      self.ctx.fillStyle = o.color || INK; self.ctx.textAlign = 'right';
      self.font(size, o.weight, o.fam);
      if (i === 0 && o.marker) { self.ctx.fillStyle = o.markerColor || SAGE; self.ctx.direction = "ltr"; self.ctx.fillText(o.marker, PW - M - (indent - 30), self.y + size); self.ctx.direction = "rtl"; self.ctx.fillStyle = o.color || INK; }
      self.ctx.fillText(ln, PW - M - indent, self.y + size);
      self.y += lh;
    });
    this.y += o.after || 0;
  };
  Doc.prototype.heading = function (t) {
    this.need(110); this.y += 22;
    this.font(29, 700, HEAD); this.ctx.fillStyle = SAGE; this.ctx.textAlign = 'right';
    this.ctx.fillText(t, PW - M, this.y + 29);
    this.y += 44; this.ctx.fillStyle = LINE; this.ctx.fillRect(M, this.y, CW, 2); this.y += 18;
  };
  Doc.prototype.grid = function (cells) {
    var cols = 3, cw = CW / cols, rh = 78, self = this;
    for (var i = 0; i < cells.length; i += cols) {
      this.need(rh);
      for (var j = 0; j < cols && i + j < cells.length; j++) {
        var c = cells[i + j], xr = PW - M - j * cw;
        self.font(18, 400); self.ctx.fillStyle = MUTED; self.ctx.textAlign = 'right'; self.ctx.fillText(c[0], xr - 4, self.y + 20);
        self.font(24, 600); self.ctx.fillStyle = INK;
        var v = c[1] || '—'; while (self.ctx.measureText(v).width > cw - 20 && v.length > 3) v = v.slice(0, -2);
        self.ctx.fillText(v, xr - 4, self.y + 54);
      }
      this.y += rh;
    }
  };
  Doc.prototype.box = function (x, y, s, checked) {
    var c = this.ctx; c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, s, s);
    if (checked) { c.beginPath(); c.moveTo(x + s * 0.2, y + s * 0.52); c.lineTo(x + s * 0.42, y + s * 0.75); c.lineTo(x + s * 0.82, y + s * 0.25); c.lineWidth = 3; c.strokeStyle = SAGE; c.stroke(); }
  };
  Doc.prototype.check = function (label, checked) {
    this.font(23, 400); var lines = this.wrap(label, CW - 50), lh = 34, self = this;
    this.need(lines.length * lh + 6);
    this.box(PW - M - 26, this.y + 6, 24, checked);
    lines.forEach(function (ln) { self.font(23, checked ? 600 : 400); self.ctx.fillStyle = INK; self.ctx.textAlign = 'right'; self.ctx.fillText(ln, PW - M - 42, self.y + 25); self.y += lh; });
    this.y += 8;
  };
  Doc.prototype.qa = function (q, yes, detail) {
    this.font(22, 400);
    var qLines = this.wrap(q, CW - 170), lh = 33, h = qLines.length * lh + 18, self = this;
    var dLines = detail ? (this.font(21, 600), this.wrap('פירוט: ' + detail, CW - 170)) : [];
    h += dLines.length * 31;
    this.need(h);
    var top = this.y;
    if (yes) { this.ctx.fillStyle = SAND; this.ctx.fillRect(M, top, CW, h - 6); }
    qLines.forEach(function (ln, i) { self.font(22, 400); self.ctx.fillStyle = INK; self.ctx.textAlign = 'right'; self.ctx.fillText(ln, PW - M - 12, top + 30 + i * lh); });
    dLines.forEach(function (ln, i) { self.font(21, 600); self.ctx.fillStyle = WALNUT; self.ctx.textAlign = 'right'; self.ctx.fillText(ln, PW - M - 12, top + 30 + qLines.length * lh + i * 31); });
    this.font(24, 700); this.ctx.fillStyle = yes ? WALNUT : SAGE; this.ctx.textAlign = 'center';
    this.ctx.fillText(yes ? 'כן' : 'לא', M + 70, top + 30);
    this.y = top + h; this.ctx.fillStyle = LINE; this.ctx.fillRect(M, this.y - 4, CW, 1);
  };
  Doc.prototype.signature = function (label, canvas, lines) {
    var bw = 460, bh = 170; this.need(bh + 110);
    this.y += 10;
    this.font(20, 600); this.ctx.fillStyle = MUTED; this.ctx.textAlign = 'right'; this.ctx.fillText(label, PW - M, this.y + 20);
    var top = this.y + 34, x = PW - M - bw;
    this.ctx.strokeStyle = LINE; this.ctx.lineWidth = 2; this.ctx.strokeRect(x, top, bw, bh);
    if (canvas) {
      var r = Math.min((bw - 20) / canvas.width, (bh - 20) / canvas.height), w = canvas.width * r, h = canvas.height * r;
      this.ctx.drawImage(canvas, x + (bw - w) / 2, top + (bh - h) / 2, w, h);
    }
    var self = this, ty = top + 30;
    (lines || []).forEach(function (ln) { self.font(22, 400); self.ctx.fillStyle = INK; self.ctx.textAlign = 'right'; self.ctx.fillText(ln, x - 36, ty); ty += 36; });
    this.y = top + bh + 24;
  };

  function buildPdfPages(d) {
    var F = d.F, P = d.person, doc = new Doc(), c = doc.ctx;
    // Header
    c.textAlign = 'left'; c.fillStyle = INK; c.font = '300 54px "Montserrat", Arial, sans-serif'; c.fillText('ME', M, M + 46);
    c.font = '400 15px "Montserrat", Arial, sans-serif'; c.fillStyle = SAGE; c.fillText('SKIN AND SOUL CARE', M, M + 72);
    c.textAlign = 'right'; doc.font(20, 400); c.fillStyle = MUTED;
    c.fillText(B.name + ' · ' + B.therapist + ' · ' + B.city, PW - M, M + 22);
    doc.y = M + 108;
    doc.text(F.title, { size: 38, weight: 700, fam: HEAD, after: 4 });
    doc.text('נחתם בתאריך ' + d.dateStr + ' בשעה ' + d.timeStr, { size: 21, color: MUTED, after: 6 });

    doc.heading('פרטים אישיים');
    doc.grid([
      ['שם פרטי', P.firstName], ['שם משפחה', P.lastName], ['תעודת זהות', P.idNum],
      ['תאריך לידה', P.birthDate], ['מין', P.gender], ['טלפון נייד', P.mobile],
      ['עיר מגורים', P.city], ['רחוב ומספר', P.street], ['דואר אלקטרוני', P.email],
      ['טלפון בית', P.homePhone]
    ]);
    if (F.treatmentTypes) {
      doc.heading('סוג הטיפול המבוקש');
      doc.text(d.ttypes.length ? d.ttypes.join(' · ') : 'לא סומן', { weight: 600 });
    }

    doc.heading('שאלון קליני והצהרת בריאות');
    d.answers.forEach(function (a) { doc.qa(a.q, a.yes, a.detail); });

    if (F.contraChecklist) {
      doc.heading(F.contraChecklist.h);
      doc.text(F.contraChecklist.intro, { size: 20, color: MUTED, after: 8 });
      F.contraChecklist.items.forEach(function (it) { doc.check(it, d.contra.indexOf(it) > -1); });
      doc.check('אף אחד מהמצבים האלה לא נכון לגביי', d.contraNone);
    }

    F.info.forEach(function (b) {
      doc.heading(b.h);
      (b.p || []).forEach(function (p) { doc.text(p, { size: 21, after: 6 }); });
      (b.ul || []).forEach(function (p) { doc.text(p, { size: 21, indent: 30, marker: '•', after: 4 }); });
      (b.ol || []).forEach(function (p, i) { doc.text(p, { size: 21, indent: 40, marker: (i + 1) + '.', after: 3 }); });
    });

    doc.heading('הצהרת המטופל/ת');
    if (F.declarationIntro) doc.text(F.declarationIntro, { size: 21, after: 4 });
    F.declaration.forEach(function (p, i) { doc.text(p, { size: 21, indent: 40, marker: (i + 1) + '.', after: 4 }); });
    doc.y += 8;
    if (F.mediaConsent) {
      doc.check('הסכמה לצילום ולפרסום: ' + DATA.mediaConsent, d.media);
    }
    doc.check('קראתי והבנתי את כל האמור בטופס, הפרטים שמסרתי נכונים, ואני נותנ/ת את הסכמתי לטיפול.', true);
    if (P.notes) { doc.heading('הערות'); doc.text(P.notes, { size: 22 }); }

    doc.heading('חתימות');
    doc.signature('חתימת המטופל/ת', d.sig.client, [P.firstName + ' ' + P.lastName, 'ת״ז ' + P.idNum, 'טלפון ' + P.mobile, d.dateStr + ' · ' + d.timeStr]);
    if (d.minor) {
      doc.signature('חתימת ההורה/האפוטרופוס', d.sig.guardian, [P.gName, P.gId ? 'ת״ז ' + P.gId : '', P.gPhone ? 'טלפון ' + P.gPhone : '', d.dateStr + ' · ' + d.timeStr].filter(Boolean));
    }

    doc.heading('הצהרת המטפלת');
    F.therapistDeclaration.forEach(function (p) { doc.text(p, { size: 21, indent: 30, marker: '•', after: 4 }); });
    if (d.fitz) doc.text('גוון העור (Fitzpatrick): ' + d.fitz, { size: 22, weight: 600, after: 4 });
    doc.signature('חתימת המטפלת', d.sig.therapist || null, [B.therapist, B.name + ', ' + B.city, 'טלפון ' + B.phone]);

    // Footers
    var n = doc.pages.length;
    doc.pages.forEach(function (pg, i) {
      var x = pg.getContext('2d'); x.direction = 'rtl';
      x.fillStyle = LINE; x.fillRect(M, PH - M + 10, CW, 1);
      x.font = '400 18px ' + BODY; x.fillStyle = MUTED; x.textAlign = 'right';
      x.fillText(F.title + ' · ' + P.firstName + ' ' + P.lastName, PW - M, PH - M + 42);
      x.textAlign = 'left'; x.fillText('עמוד ' + (i + 1) + ' מתוך ' + n, M, PH - M + 42);
    });
    return doc.pages;
  }

  /* ---------------- PDF: write JPEG pages into a PDF file ---------------- */
  function canvasJpeg(c) {
    return new Promise(function (res, rej) {
      c.toBlob(function (b) { if (!b) return rej(new Error('jpeg')); b.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }, rej); }, 'image/jpeg', 0.82);
    });
  }
  function makePdf(jpegs, w, h) {
    var enc = new TextEncoder(), chunks = [], offs = [], len = 0;
    function push(x) { var u = typeof x === 'string' ? enc.encode(x) : x; chunks.push(u); len += u.length; }
    var pw = 595.28, ph = 841.89, n = jpegs.length, kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[\u0080-ÿ]/g, 'X'));
    function obj(num, body) { offs[num] = len; push(num + ' 0 obj\n'); body(); push('\nendobj\n'); }
    obj(1, function () { push('<< /Type /Catalog /Pages 2 0 R >>'); });
    obj(2, function () { push('<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>'); });
    jpegs.forEach(function (jp, i) {
      var p = 3 + i * 3, cs = p + 1, im = p + 2;
      var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
      obj(p, function () { push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 ' + im + ' 0 R >> >> /Contents ' + cs + ' 0 R >>'); });
      obj(cs, function () { push('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream'); });
      obj(im, function () { push('<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jp.length + ' >>\nstream\n'); push(jp); push('\nendstream'); });
    });
    var total = 3 + n * 3, xref = len;
    var x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (var k = 1; k < total; k++) x += String(offs[k]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(chunks, { type: 'application/pdf' });
  }

  function blobToBase64(blob) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(blob); });
  }

  /* ---------------- Finish: show send options ---------------- */
  function showDone(F, d, blob) {
    var form = $('#client-form'), done = $('#done');
    var safe = function (s) { return String(s || '').replace(/[\\/:*?"<>|\s]+/g, '-'); };
    var fname = 'טופס-' + F.fileLabel + '-' + safe(d.person.firstName) + '-' + safe(d.person.lastName) + '-' + d.dateStr.replace(/\D+/g, '-') + '.pdf';
    var file = null;
    try { file = new File([blob], fname, { type: 'application/pdf' }); } catch (e) { /* old browsers */ }
    var url = URL.createObjectURL(blob);
    var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    var waText = 'היי מאירה, מילאתי וחתמתי על ' + F.title + '. שם: ' + d.person.firstName + ' ' + d.person.lastName + '. מצרף/ת את קובץ ה-PDF.';
    var waUrl = 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(waText);
    var dl = '<a class="btn btn-outline" href="' + url + '" download="' + esc(fname) + '">הורדת עותק לעצמי</a>';

    // Manual sending: used when there is no automatic endpoint, or when it failed
    function manualHtml(lead) {
      var h = '<p>' + lead + '</p>';
      if (canShare) {
        h += '<p>לוחצים על הכפתור, בוחרים <strong>WhatsApp</strong> (או מייל), ואז את <strong>מאירה</strong>.</p>' +
          '<div class="done-actions"><button type="button" class="btn btn-dark" id="share-btn"><svg aria-hidden="true"><use href="#i-wa"/></svg>שליחת הטופס למאירה</button>' +
          '<a class="btn btn-outline" href="' + url + '" download="' + esc(fname) + '">הורדת ה-PDF</a></div>' +
          '<p class="done-small">אין לך את המספר שלי שמור? <a class="text-link" href="' + waUrl + '" target="_blank" rel="noopener">פתיחת צ׳אט איתי</a>, ואז מצרפים את הקובץ שהורדת.</p>';
      } else {
        h += '<p>מורידים את הקובץ, ואז שולחים לי אותו בוואטסאפ' + (MEIRA_EMAIL ? ' או במייל' : '') + ' (מצרפים את הקובץ שירד).</p>' +
          '<div class="done-actions"><a class="btn btn-dark" href="' + url + '" download="' + esc(fname) + '">1. הורדת ה-PDF</a>' +
          '<a class="btn btn-outline" href="' + waUrl + '" target="_blank" rel="noopener">2. פתיחת וואטסאפ למאירה</a>' +
          (MEIRA_EMAIL ? '<a class="btn btn-outline" href="mailto:' + MEIRA_EMAIL + '?subject=' + encodeURIComponent(F.title + ' – ' + d.person.firstName + ' ' + d.person.lastName) + '&body=' + encodeURIComponent(waText) + '">2. שליחה במייל</a>' : '') +
          '</div>';
      }
      return h;
    }
    function wireShare() {
      var sb = $('#share-btn');
      if (sb) sb.addEventListener('click', function () { navigator.share({ files: [file], title: F.title, text: waText }).catch(function () { /* cancelled */ }); });
    }
    function paint(body, title) {
      done.innerHTML = '<div class="done-card"><p class="label">' + esc(title) + '</p><h2>תודה, ' + esc(d.person.firstName) + '!</h2>' + body +
        '<button type="button" class="text-link done-back" id="back-btn">חזרה לטופס</button></div>';
      $('#back-btn').addEventListener('click', function () { done.hidden = true; form.hidden = false; Object.keys(pads).forEach(function (k) { pads[k].resize(); }); });
      wireShare();
    }
    function show() {
      done.hidden = false; form.hidden = true; done.focus();
      window.scrollTo({ top: done.getBoundingClientRect().top + window.scrollY - 120, behavior: 'instant' });
    }

    if (!FORMS_ENDPOINT) {
      paint(manualHtml('הטופס מוכן. נשאר רק לשלוח לי את הקובץ.'), 'הטופס מוכן');
      show();
      return Promise.resolve();
    }

    // Automatic sending to Meira (Google Drive + email)
    return blobToBase64(blob).then(function (b64) {
      return fetch(FORMS_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ form: F.key, title: F.title, filename: fname, name: d.person.firstName + ' ' + d.person.lastName, phone: d.person.mobile, pdf: b64 })
      });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error('save failed');
      var waBtn = canShare
        ? '<button type="button" class="btn btn-dark" id="share-btn"><svg aria-hidden="true"><use href="#i-wa"/></svg>שליחה גם בוואטסאפ</button>'
        : '<a class="btn btn-outline" href="' + url + '" download="' + esc(fname) + '">1. הורדת ה-PDF</a><a class="btn btn-dark" href="' + waUrl + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>2. פתיחת וואטסאפ למאירה</a>';
      paint('<p class="done-ok">הטופס נחתם ונשלח אליי.</p>' +
        '<p>רוצה לשלוח לי אותו גם בוואטסאפ? ' + (canShare ? 'לוחצים על הכפתור, בוחרים <strong>WhatsApp</strong> ואז את <strong>מאירה</strong>.' : 'מורידים את הקובץ, פותחים וואטסאפ ומצרפים אותו.') + '</p>' +
        '<div class="done-actions">' + waBtn + (canShare ? dl : '') + '</div>', 'הטופס נשלח ✓');
      show();
    }).catch(function () {
      paint(manualHtml('הטופס מוכן, אבל השליחה האוטומטית לא הצליחה (אולי בגלל החיבור לאינטרנט).'), 'עוד צעד קטן');
      show();
    });
  }

  /* ---------------- Wiring ---------------- */
  function open(key) {
    config();
    var F = DATA.forms[key];
    if (!F) { chooser.hidden = false; root.hidden = true; root.innerHTML = ''; document.title = 'טפסים לפני טיפול | Meira Cosmetics'; return; }
    chooser.hidden = true; root.hidden = false; pads = {};
    root.innerHTML = renderForm(F);
    document.title = F.title + ' | Meira Cosmetics';
    var form = $('#client-form');
    $$('.sig', form).forEach(setupPad);

    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type === 'radio' && t.closest('.yn')) {
        var box = t.closest('.yn'), det = $('.yn-detail', box);
        if (det) det.hidden = t.value !== 'yes';
        box.classList.remove('invalid');
      }
      if (t.name === 'contraNone' && t.checked) $$('input[name="contra"]', form).forEach(function (x) { x.checked = false; });
      if (t.name === 'contra' && t.checked) form.elements.contraNone.checked = false;
      if (t.name === 'contra' || t.name === 'contraNone') $('#contra', form).classList.remove('invalid');
      if (t.name === 'minor') { $('.guardian', form).hidden = !t.checked; if (t.checked) pads.guardian.resize(); }
      var inv = t.closest('.invalid'); if (inv && (t.value || t.checked)) inv.classList.remove('invalid');
    });
    form.addEventListener('input', function (e) { var inv = e.target.closest('.invalid'); if (inv && e.target.value) inv.classList.remove('invalid'); });
    $('.therapist', form).addEventListener('toggle', function () { if (this.open) pads.therapist.resize(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#form-error'), bad = validate(F, form);
      if (bad.length) {
        err.textContent = 'חסרים ' + bad.length + ' פרטים. סימנתי אותם באדום.'; err.hidden = false;
        var top = bad.reduce(function (a, b) { return a.getBoundingClientRect().top < b.getBoundingClientRect().top ? a : b; });
        window.scrollTo({ top: top.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' });
        return;
      }
      err.hidden = true;
      var btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = FORMS_ENDPOINT ? 'שולחת את הטופס…' : 'מכינה את הקובץ…';
      var d = collect(F, form);
      var fontsReady = document.fonts ? Promise.all(['400 20px Assistant', '600 20px Assistant', '700 20px Assistant', '700 20px Heebo', '300 20px Montserrat', '400 20px Montserrat'].map(function (f) { return document.fonts.load(f, 'אבג ABC'); })) : Promise.resolve();
      fontsReady.then(function () {
        var pages = buildPdfPages(d);
        return Promise.all(pages.map(canvasJpeg));
      }).then(function (jpegs) {
        return showDone(F, d, makePdf(jpegs, PW, PH));
      }).catch(function (ex) {
        err.textContent = 'משהו השתבש ביצירת הקובץ. אפשר לנסות שוב, או לפנות אליי בוואטסאפ.'; err.hidden = false;
        if (window.console) console.error(ex);
      }).then(function () { btn.disabled = false; btn.textContent = 'סיום והפקת הטופס'; });
    });

    var to = 0;
    window.addEventListener('resize', function () { clearTimeout(to); to = setTimeout(function () { Object.keys(pads).forEach(function (k) { pads[k].resize(); }); }, 200); });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function route() { open((location.hash || '').replace('#', '')); }
  window.addEventListener('hashchange', route);
  route();
})();
