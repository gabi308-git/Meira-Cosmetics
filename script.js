// Mobile menu toggle + current year in footer
(function () {
  document.documentElement.classList.remove('no-js');

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.visually-hidden').textContent = open ? 'סגירת תפריט' : 'פתיחת תפריט';
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Gift card (home page): live card preview + order on WhatsApp with a ready-made message.
// To change the amounts, edit GIFT_AMOUNTS (in shekels). 'other' lets the customer type an amount.
(function () {
  var form = document.getElementById('gift-form');
  if (!form) return;

  var GIFT_AMOUNTS = [300, 500, 800];
  var WA_PHONE = '972543070902';  // 054-307-0902
  var MIN = 100, MAX = 5000;

  var amountsRow = document.getElementById('gift-amounts');
  var otherWrap = document.getElementById('gift-other-wrap');
  var other = document.getElementById('gift-other');
  var to = document.getElementById('gift-to');
  var from = document.getElementById('gift-from');
  var note = document.getElementById('gift-note');
  var error = document.getElementById('gift-error');
  var state = { amount: GIFT_AMOUNTS[1], other: false };

  function chip(label, value) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = label;
    b.dataset.value = value;
    b.setAttribute('aria-pressed', String(String(value) === String(state.amount)));
    amountsRow.appendChild(b);
  }
  GIFT_AMOUNTS.forEach(function (a) { chip('₪' + a, a); });
  chip('סכום אחר', 'other');

  amountsRow.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    amountsRow.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
    state.other = b.dataset.value === 'other';
    otherWrap.hidden = !state.other;
    if (state.other) other.focus(); else state.amount = Number(b.dataset.value);
    update();
  });

  function currentAmount() {
    if (!state.other) return state.amount;
    var n = Math.round(Number(other.value));
    return n >= MIN && n <= MAX ? n : 0;
  }

  function update() {
    var amount = currentAmount();
    document.getElementById('gc-amount').textContent = amount ? '₪' + amount : '₪—';
    document.getElementById('gc-to').textContent = to.value.trim() || 'מישהי מיוחדת';
    var f = from.value.trim();
    document.getElementById('gc-from').textContent = f;
    document.getElementById('gc-from-wrap').hidden = !f;
    var n = note.value.trim();
    var notePreview = document.getElementById('gc-note');
    notePreview.textContent = n;
    notePreview.hidden = !n;
    error.hidden = true;
  }
  [other, to, from, note].forEach(function (i) { i.addEventListener('input', update); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var amount = currentAmount();
    var problem = !amount ? 'נא לבחור סכום (בין ₪' + MIN + ' ל-₪' + MAX + ').'
      : !to.value.trim() ? 'נא לכתוב למי המתנה.' : '';
    if (problem) {
      error.textContent = problem;
      error.hidden = false;
      (!amount ? (state.other ? other : amountsRow.querySelector('.chip')) : to).focus();
      return;
    }
    var lines = [
      'היי מאירה, אשמח להזמין גיפט קארד',
      'סכום: ₪' + amount,
      'עבור: ' + to.value.trim()
    ];
    if (from.value.trim()) lines.push('מאת: ' + from.value.trim());
    if (note.value.trim()) lines.push('הקדשה: ' + note.value.trim());
    var url = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
    var win = window.open(url, '_blank', 'noopener');
    if (!win) location.href = url;
  });

  update();
})();

// Treatments grid: if a tile's photo is missing, hide the broken image and keep the soft brand colour
(function () {
  document.querySelectorAll('.t-tile img').forEach(function (img) {
    function drop() { img.remove(); }
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) drop();
  });
})();

// Hero video: respect "reduce motion" (show the still frame instead of playing)
(function () {
  var v = document.querySelector('.hero-video');
  if (!v) return;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  function apply() { if (mq.matches) { v.removeAttribute('autoplay'); v.pause(); } else { v.play().catch(function () {}); } }
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
})();
