// Products: a pop-up card for any <button class="product-open" data-product="name"> (home + products page),
// plus the all-products catalog (brand chips, skin-need filter, search) when #grid exists.
(function () {
  var products = window.MEIRA_PRODUCTS || [];
  var brands = window.MEIRA_BRANDS || {};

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
      '<p class="pd-code" id="pd-code" dir="ltr"></p>' +
      '<p class="pd-desc" id="pd-desc"></p>' +
      '<ul class="pd-needs" id="pd-needs"></ul>' +
      '<a class="btn btn-dark" href="https://wa.link/dj3btv" target="_blank" rel="noopener">לשאלה על המוצר בוואטסאפ</a>' +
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
  var needSel = document.getElementById('need');
  var chipRow = document.getElementById('brand-chips');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var state = { brand: '', need: '', text: '' };

  // Brand chips in a fixed order (Object.keys would put the numeric key "2080" first)
  var brandKeys = ['noon', 'biofor', '2080', 'zingboim'].filter(function (b) {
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

  // Skin-need options, in a fixed sensible order
  var needOrder = ['אנטי־אייג׳ינג', 'הבהרה ואחידות', 'עור שמן ואקנה', 'הרגעה ורגישות', 'לחות', 'פילינג וחידוש', 'ניקוי', 'הגנה מהשמש', 'אזור העיניים', 'ערכות'];
  var allNeeds = {};
  products.forEach(function (p) { p.needs.forEach(function (n) { allNeeds[n] = true; }); });
  needOrder.concat(Object.keys(allNeeds)).forEach(function (n) {
    if (!allNeeds[n]) return;
    delete allNeeds[n];
    var o = el('option', '', n);
    o.value = n;
    needSel.appendChild(o);
  });
  needSel.addEventListener('change', function () { state.need = needSel.value; render(); });
  q.addEventListener('input', function () { state.text = q.value.trim().toLowerCase(); render(); });

  function matches(p) {
    if (state.brand && p.brand !== state.brand) return false;
    if (state.need && p.needs.indexOf(state.need) === -1) return false;
    if (state.text) {
      var hay = [p.name, p.code, p.desc, brands[p.brand], p.needs.join(' ')].join(' ').toLowerCase();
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
  }

  render();
})();
