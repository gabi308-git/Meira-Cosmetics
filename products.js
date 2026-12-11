// Products: a pop-up card for any <button class="product-open" data-product="name"> (home + products page),
// plus the all-products catalog (brand chips, skin-need filter, search) when #grid exists.
(function () {
  var products = window.MEIRA_PRODUCTS || [];
  var brands = window.MEIRA_BRANDS || {};
  var WA_PHONE = '972543070902';  // 054-307-0902
  var WA_BRAND = { noon: 'NOON Aesthetics', biofor: 'ביופור', '2080': '2080' };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function findProduct(name) {
    for (var i = 0; i < products.length; i++) if (products[i].name === name) return products[i];
    return null;
  }

  // ---------- Product pop-up ----------
  var dialog = el('dialog', 'product-dialog');
  dialog.id = 'product-dialog';
  dialog.setAttribute('aria-labelledby', 'pd-name');
  dialog.innerHTML =
    '<button class="pd-close" type="button" aria-label="סגירה">×</button>' +
    '<div class="pd-img"><img id="pd-img" alt=""></div>' +
    '<div class="pd-body">' +
      '<p class="product-brand" id="pd-brand"></p>' +
      '<h2 id="pd-name" dir="ltr"></h2>' +
      '<div class="pd-meta">' +
        '<p class="pd-code" id="pd-code" dir="ltr"></p>' +
        '<p class="pd-price" id="pd-price" hidden></p>' +
      '</div>' +
      '<p class="pd-desc" id="pd-desc"></p>' +
      '<div class="pd-actives" id="pd-actives-wrap">' +
        '<h3 class="pd-sub">רכיבים פעילים</h3>' +
        '<p id="pd-actives"></p>' +
      '</div>' +
      '<ul class="pd-needs" id="pd-needs" aria-label="מתאים ל"></ul>' +
      '<div class="pd-actions">' +
        '<a class="btn btn-dark" id="pd-buy" target="_blank" rel="noopener" hidden>לרכישה</a>' +
        '<a class="btn btn-dark" id="pd-wa" href="https://wa.link/dj3btv" target="_blank" rel="noopener">לשאלה על המוצר בוואטסאפ</a>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dialog);

  function openProduct(p) {
    var img = document.getElementById('pd-img');
    img.src = 'images/products/' + p.img;
    img.alt = p.name + ' של ' + brands[p.brand];
    document.getElementById('pd-brand').textContent = brands[p.brand];
    document.getElementById('pd-name').textContent = p.name;
    var code = document.getElementById('pd-code');
    code.textContent = p.code; code.hidden = !p.code;
    document.getElementById('pd-desc').textContent = p.desc;
    var needs = document.getElementById('pd-needs');
    needs.textContent = '';
    p.needs.forEach(function (n) { needs.appendChild(el('li', '', n)); });
    var actives = p.actives || [];
    document.getElementById('pd-actives-wrap').hidden = actives.length === 0;
    document.getElementById('pd-actives').textContent = actives.join(' · ');
    // WhatsApp with a ready-made message about this product
    var msg = 'היי מאירה, אשמח לקבל פרטים על ' + p.name + ' של ' + (WA_BRAND[p.brand] || brands[p.brand]);
    var wa = document.getElementById('pd-wa');
    wa.href = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
    // Price + "buy" button (Grow payment page), only for products that have them in products-data.js
    var price = document.getElementById('pd-price');
    price.hidden = !p.price;
    price.textContent = p.price ? '₪' + p.price : '';
    var buy = document.getElementById('pd-buy');
    var canBuy = typeof p.buy === 'string' && /^https:\/\//.test(p.buy);
    buy.hidden = !canBuy;
    if (canBuy) buy.href = p.buy; else buy.removeAttribute('href');
    wa.textContent = canBuy ? 'שאלה בוואטסאפ' : 'לשאלה על המוצר בוואטסאפ';
    wa.classList.toggle('btn-dark', !canBuy);
    wa.classList.toggle('btn-outline', canBuy);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeDialog() { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); }
  dialog.querySelector('.pd-close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.product-open');
    if (!btn) return;
    var p = findProduct(btn.dataset.product);
    if (p) openProduct(p);
  });

  // ---------- All-products catalog ----------
  var grid = document.getElementById('grid');
  if (!grid) return;

  var q = document.getElementById('q');
  var chipRow = document.getElementById('brand-chips');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var state = { brand: '', need: '', text: '' };

  // Brand chips in a fixed order (Object.keys would put the numeric key "2080" first)
  var brandKeys = ['noon', 'biofor', '2080'].filter(function (b) {
    return products.some(function (p) { return p.brand === b; });
  });
  [''].concat(brandKeys).forEach(function (b) {
    var btn = el('button', 'chip', b ? brands[b] : 'כל המותגים');
    btn.type = 'button';
    btn.dataset.brand = b;
    btn.setAttribute('aria-pressed', b === '' ? 'true' : 'false');
    chipRow.appendChild(btn);
  });
  chipRow.addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    state.brand = btn.dataset.brand;
    chipRow.querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', String(c === btn));
    });
    render();
  });

  // Solution tags (across all suppliers), in a fixed order
  var needOrder = ['פיגמנטציה וכתמים', 'הבהרה וזוהר', 'אקנה', 'עור שמן', 'אנטי־אייג׳ינג', 'רגישות ואדמומיות', 'לחות ויובש', 'פילינג וחידוש', 'צלקות ומרקם', 'נקבוביות', 'ניקוי', 'הגנה מהשמש', 'אזור העיניים', 'ערכות'];
  var needRow = document.getElementById('need-chips');
  var allNeeds = {};
  products.forEach(function (p) { p.needs.forEach(function (n) { allNeeds[n] = true; }); });
  var needList = needOrder.filter(function (n) { return allNeeds[n]; })
    .concat(Object.keys(allNeeds).filter(function (n) { return needOrder.indexOf(n) === -1; }));
  var fromUrl = new URLSearchParams(location.search).get('need') || '';
  if (needList.indexOf(fromUrl) !== -1) state.need = fromUrl;
  [''].concat(needList).forEach(function (n) {
    var btn = el('button', 'chip chip-need', n || 'הכל');
    btn.type = 'button';
    btn.dataset.need = n;
    btn.setAttribute('aria-pressed', String(n === state.need));
    needRow.appendChild(btn);
  });
  needRow.addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    state.need = btn.dataset.need;
    needRow.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === btn)); });
    var u = new URL(location.href);
    if (state.need) u.searchParams.set('need', state.need); else u.searchParams.delete('need');
    history.replaceState(null, '', u);
    render();
  });
  q.addEventListener('input', function () { state.text = q.value.trim().toLowerCase(); render(); });

  // ---------- Collapsible filters (mobile only) ----------
  // Closed by default on mobile so the products show right away; the title shows the current choice.
  // On desktop the filters are always open and the title is just a label.
  var mobile = window.matchMedia('(max-width: 699px)');
  var toggles = document.querySelectorAll('.filter-toggle');
  function setOpen(t, open) { t.setAttribute('aria-expanded', String(open)); }
  function syncToggles() {
    toggles.forEach(function (t) {
      setOpen(t, !mobile.matches);
      t.tabIndex = mobile.matches ? 0 : -1;
    });
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function () {
      if (mobile.matches) setOpen(t, t.getAttribute('aria-expanded') !== 'true');
    });
  });
  // After picking a brand or purpose on mobile, close that filter so the results are in view
  [chipRow, needRow].forEach(function (row) {
    row.addEventListener('click', function (e) {
      if (!mobile.matches || !e.target.closest('.chip')) return;
      var t = row.parentNode.querySelector('.filter-toggle');
      setOpen(t, false);
    });
  });
  if (mobile.addEventListener) mobile.addEventListener('change', syncToggles);
  syncToggles();
  var brandValue = document.getElementById('brand-value');
  var needValue = document.getElementById('need-value');

  function matches(p) {
    if (state.brand && p.brand !== state.brand) return false;
    if (state.need && p.needs.indexOf(state.need) === -1) return false;
    if (state.text) {
      var hay = [p.name, p.code, p.desc, brands[p.brand], p.needs.join(' '), (p.actives || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(state.text) === -1) return false;
    }
    return true;
  }

  function card(p) {
    var li = el('li', 'product');
    var btn = el('button', 'product-open');
    btn.type = 'button';
    btn.dataset.product = p.name;
    if (p.tag) btn.appendChild(el('span', 'product-tag', p.tag));
    var box = el('div', 'product-img');
    var img = document.createElement('img');
    img.src = 'images/products/' + p.img;
    img.alt = p.name + ' של ' + brands[p.brand];
    img.loading = 'lazy';
    box.appendChild(img);
    btn.appendChild(box);
    btn.appendChild(el('p', 'product-brand', brands[p.brand]));
    var h = el('h3', '', p.name);
    h.dir = 'ltr';
    btn.appendChild(h);
    btn.appendChild(el('p', 'product-desc', p.desc));
    li.appendChild(btn);
    return li;
  }

  function render() {
    grid.textContent = '';
    var shown = 0;
    products.forEach(function (p) {
      if (!matches(p)) return;
      grid.appendChild(card(p));
      shown++;
    });
    count.textContent = shown === products.length ? products.length + ' מוצרים' : 'מוצגים ' + shown + ' מתוך ' + products.length + ' מוצרים';
    empty.hidden = shown !== 0;
    brandValue.textContent = state.brand ? brands[state.brand] : '';
    needValue.textContent = state.need;
  }

  render();
})();
