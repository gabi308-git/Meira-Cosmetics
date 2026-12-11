// All-products page: brand chips, skin-need filter, search and a product dialog.
(function () {
  var products = window.MEIRA_PRODUCTS || [];
  var brands = window.MEIRA_BRANDS || {};
  var grid = document.getElementById('grid');
  if (!grid) return;

  var q = document.getElementById('q');
  var needSel = document.getElementById('need');
  var chipRow = document.getElementById('brand-chips');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var dialog = document.getElementById('product-dialog');
  var state = { brand: '', need: '', text: '' };

  // Brand chips: "הכל" + one per brand that has products
  // Fixed order (Object.keys would put the numeric key "2080" first)
  var brandKeys = ['noon', 'biofor', '2080', 'zingboim'].filter(function (b) {
    return products.some(function (p) { return p.brand === b; });
  });
  [''].concat(brandKeys).forEach(function (b) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.dataset.brand = b;
    btn.textContent = b ? brands[b] : 'כל המותגים';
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
    var o = document.createElement('option');
    o.value = n; o.textContent = n;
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

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function card(p, i) {
    var li = el('li', 'product');
    var btn = el('button', 'product-open');
    btn.type = 'button';
    btn.dataset.index = i;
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
    products.forEach(function (p, i) {
      if (!matches(p)) return;
      grid.appendChild(card(p, i));
      shown++;
    });
    count.textContent = shown === products.length ? products.length + ' מוצרים' : 'מוצגים ' + shown + ' מתוך ' + products.length + ' מוצרים';
    empty.hidden = shown !== 0;
  }

  // Product dialog
  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.product-open');
    if (!btn) return;
    var p = products[+btn.dataset.index];
    document.getElementById('pd-img').src = 'images/products/' + p.img;
    document.getElementById('pd-img').alt = p.name + ' של ' + brands[p.brand];
    document.getElementById('pd-brand').textContent = brands[p.brand];
    document.getElementById('pd-name').textContent = p.name;
    var code = document.getElementById('pd-code');
    code.textContent = p.code; code.hidden = !p.code;
    document.getElementById('pd-desc').textContent = p.desc;
    var needs = document.getElementById('pd-needs');
    needs.textContent = '';
    p.needs.forEach(function (n) { needs.appendChild(el('li', '', n)); });
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  });
  function closeDialog() { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); }
  dialog.querySelector('.pd-close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });

  render();
})();
