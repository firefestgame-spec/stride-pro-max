/* ============================================================
   STRIDE PRO MAX — 3D STUDIO + CATALOG ENGINE
   ============================================================ */
(function () {
  'use strict';

  var $  = window.SPM.$;
  var $$ = window.SPM.$$;
  var clamp = window.SPM.clamp;

  /* ============================================================
     3D KIT STUDIO
     ============================================================ */
  var kit3d  = $('#kit3d');
  var stage  = $('#studioStage');
  var kitState = {
    rx: -6,
    ry: 0,
    zoom: 1,
    spin: true,
    color: '#111116',
    color2: '#FF5A1F',
    pattern: 'pNone',
    name: 'YOUR NAME',
    number: '10',
    size: 'L'
  };

  function paintKit() {
    if (!kit3d) return;
    kit3d.style.setProperty('--kit', kitState.color);
    kit3d.style.setProperty('--kit-2', kitState.color2);
    kit3d.style.transform =
      'rotateX(' + kitState.rx.toFixed(2) + 'deg) rotateY(' + kitState.ry.toFixed(2) + 'deg) scale(' + kitState.zoom.toFixed(3) + ')';
  }

  if (kit3d && stage) {
    var dragging = false;
    var lastX = 0;
    var lastY = 0;
    var raf = null;
    var lastTs = 0;

    function loop(ts) {
      if (!kitState.spin && !dragging) {
        raf = null;
        return;
      }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(64, ts - lastTs);
      lastTs = ts;
      if (kitState.spin && !dragging) {
        kitState.ry += dt * 0.018;
        paintKit();
      }
      raf = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (raf === null) {
        lastTs = 0;
        raf = requestAnimationFrame(loop);
      }
    }

    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      stage.classList.add('dragging');
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      kitState.ry += dx * 0.42;
      kitState.rx = clamp(kitState.rx - dy * 0.28, -38, 38);
      paintKit();
    });

    function endDrag() {
      dragging = false;
      stage.classList.remove('dragging');
      if (kitState.spin) startLoop();
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function () { if (dragging) endDrag(); });

    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      kitState.zoom = clamp(kitState.zoom - e.deltaY * 0.0012, 0.72, 1.45);
      paintKit();
    }, { passive: false });

    stage.addEventListener('dblclick', function () {
      kitState.rx = -6;
      kitState.ry = 0;
      kitState.zoom = 1;
      paintKit();
    });

    paintKit();
    startLoop();

    /* swatches */
    var colorName = $('#colorName');
    $$('#swatches .swatch').forEach(function (sw) {
      sw.addEventListener('click', function () {
        $$('#swatches .swatch').forEach(function (s) { s.classList.remove('active'); });
        sw.classList.add('active');
        kitState.color  = sw.dataset.kit;
        kitState.color2 = sw.dataset.kit2 || '#141419';
        if (colorName) colorName.textContent = sw.dataset.name || 'Custom';
        paintKit();
      });
    });

    /* patterns */
    var kitPattern = $('#kitPattern');
    $$('#pats .pat').forEach(function (p) {
      p.addEventListener('click', function () {
        $$('#pats .pat').forEach(function (x) { x.classList.remove('active'); });
        p.classList.add('active');
        kitState.pattern = p.dataset.pattern || 'pNone';
        if (kitPattern) kitPattern.setAttribute('fill', 'url(#' + kitState.pattern + ')');
      });
    });

    /* name + number */
    var nameInput = $('#kitNameInput');
    var numInput  = $('#kitNumberInput');
    var kitName   = $('#kitName');
    var kitNumber = $('#kitNumber');

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        var v = (nameInput.value || '').toUpperCase().slice(0, 14);
        kitState.name = v || 'YOUR NAME';
        if (kitName) kitName.textContent = kitState.name;
      });
    }
    if (numInput) {
      numInput.addEventListener('input', function () {
        var v = (numInput.value || '').replace(/[^0-9]/g, '').slice(0, 2);
        numInput.value = v;
        kitState.number = v || '—';
        if (kitNumber) kitNumber.textContent = kitState.number;
      });
    }

    /* sizes */
    $$('#sizes .size').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('#sizes .size').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        kitState.size = btn.textContent.trim();
      });
    });

    /* tools */
    var spinBtn = $('#spinToggle');
    if (spinBtn) {
      spinBtn.addEventListener('click', function () {
        kitState.spin = !kitState.spin;
        spinBtn.classList.toggle('on', kitState.spin);
        spinBtn.textContent = 'Auto-spin: ' + (kitState.spin ? 'On' : 'Off');
        if (kitState.spin) startLoop();
      });
    }

    var resetBtn = $('#resetKit');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        kitState.rx = -6;
        kitState.ry = 0;
        kitState.zoom = 1;
        paintKit();
        window.spmToast('View reset.');
      });
    }

    var saveBtn = $('#saveKit');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        try {
          localStorage.setItem('spm-kit', JSON.stringify(kitState));
        } catch (err) { /* storage blocked */ }
        window.spmWish(1);
        window.spmToast('Design saved — size ' + kitState.size + ', number ' + kitState.number + '.');
      });
    }

    /* restore */
    try {
      var saved = localStorage.getItem('spm-kit');
      if (saved) {
        var s = JSON.parse(saved);
        if (s && typeof s === 'object') {
          kitState.color = s.color || kitState.color;
          kitState.color2 = s.color2 || kitState.color2;
          kitState.pattern = s.pattern || 'pNone';
          kitState.name = s.name || kitState.name;
          kitState.number = s.number || kitState.number;
          kitState.size = s.size || kitState.size;
          if (kitName) kitName.textContent = kitState.name;
          if (kitNumber) kitNumber.textContent = kitState.number;
          if (kitPattern) kitPattern.setAttribute('fill', 'url(#' + kitState.pattern + ')');
          paintKit();
        }
      }
    } catch (err) { /* ignore */ }
  }

  /* ============================================================
     CATALOG
     ============================================================ */
  var grid      = $('#catalogGrid');
  var chips     = $$('#catChips .chip');
  var search    = $('#searchInput');
  var sortSel   = $('#sortSelect');
  var resultEl  = $('#resultCount');
  var emptyEl   = $('#emptyState');
  var loadBtn   = $('#loadMore');
  var PAGE      = 12;

  var cards = grid ? $$('.pcard', grid) : [];
  var state = { filter: 'all', q: '', sort: 'featured', shown: PAGE };

  function matches(card) {
    var okCat = state.filter === 'all' || card.dataset.cat === state.filter;
    var okQ = true;
    if (state.q) {
      okQ = (card.dataset.search || '').indexOf(state.q) !== -1;
    }
    return okCat && okQ;
  }

  function sorted(list) {
    var arr = list.slice();
    if (state.sort === 'price-asc') {
      arr.sort(function (a, b) { return parseFloat(a.dataset.price) - parseFloat(b.dataset.price); });
    } else if (state.sort === 'price-desc') {
      arr.sort(function (a, b) { return parseFloat(b.dataset.price) - parseFloat(a.dataset.price); });
    } else if (state.sort === 'rating') {
      arr.sort(function (a, b) { return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating); });
    } else if (state.sort === 'name') {
      arr.sort(function (a, b) { return (a.dataset.name || '').localeCompare(b.dataset.name || ''); });
    }
    return arr;
  }

  function render(keepShown) {
    if (!grid) return;
    if (!keepShown) state.shown = PAGE;

    var list = sorted(cards.filter(matches));

    /* reorder DOM to match sort */
    list.forEach(function (c) { grid.appendChild(c); });
    cards.forEach(function (c) {
      if (list.indexOf(c) === -1) c.classList.add('is-hidden');
    });

    list.forEach(function (c, i) {
      c.classList.toggle('is-hidden', i >= state.shown);
      if (i < state.shown) c.classList.add('in');
    });

    if (resultEl) resultEl.textContent = list.length;
    if (emptyEl) emptyEl.classList.toggle('show', list.length === 0);
    if (loadBtn) {
      loadBtn.style.display = list.length > state.shown ? '' : 'none';
    }
  }

  if (grid) {
    cards.forEach(function (c) {
      c.classList.add('reveal', 'in');
    });

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        state.filter = chip.dataset.filter || 'all';
        render(false);
      });
    });

    if (search) {
      var t = null;
      search.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          state.q = (search.value || '').trim().toLowerCase();
          render(false);
        }, 160);
      });
    }

    if (sortSel) {
      sortSel.addEventListener('change', function () {
        state.sort = sortSel.value;
        render(true);
      });
    }

    if (loadBtn) {
      loadBtn.addEventListener('click', function () {
        state.shown += PAGE;
        render(true);
      });
    }

    /* category tiles jump into catalog with filter */
    $$('.cat[data-cat], .hero-card[data-cat], .drop-band[data-cat]').forEach(function (tile) {
      tile.addEventListener('click', function () {
        var f = tile.dataset.cat;
        var chip = chips.filter(function (c) { return c.dataset.filter === f; })[0];
        if (chip) chip.click();
        else {
          state.filter = 'all';
          chips.forEach(function (c) { c.classList.remove('active'); });
          if (chips[0]) chips[0].classList.add('active');
          render(false);
        }
      });
    });

    /* deep links from bio page: index.html?cat=sets&q=jersey#catalog */
    try {
      var qs = new URLSearchParams(location.search || '');
      var wantCat = (qs.get('cat') || '').toLowerCase();
      var wantQ = (qs.get('q') || '').trim();
      if (wantQ) {
        state.q = wantQ.toLowerCase();
        if (search) search.value = wantQ;
      }
      if (wantCat) {
        var targetChip = chips.filter(function (c) { return c.dataset.filter === wantCat; })[0];
        if (targetChip) {
          chips.forEach(function (c) { c.classList.remove('active'); });
          targetChip.classList.add('active');
          state.filter = wantCat;
        }
      }
      if (wantCat || wantQ) render(false);
    } catch (e) {}

    render(false);
  }

  /* ============================================================
     PRODUCT MODAL
     ============================================================ */
  var mName = $('#mName'), mCat = $('#mCat'), mDesc = $('#mDesc');
  var mFabric = $('#mFabric'), mGsm = $('#mGsm'), mSizes = $('#mSizes');
  var mSku = $('#mSku'), mStock = $('#mStock'), mRate = $('#mRate');
  var mPrice = $('#mPrice'), mOld = $('#mOld'), mTotal = $('#mTotal'), mTier = $('#mTier');
  var mQty = $('#mQty'), mAdd = $('#mAdd'), mWa = $('#mWa');
  var activeCard = null;

  var TIERS = [
    { min: 50, off: 30, label: '30% bulk' },
    { min: 25, off: 20, label: '20% bulk' },
    { min: 10, off: 10, label: '10% bulk' },
    { min: 1,  off: 0,  label: 'standard' }
  ];

  function tierFor(q) {
    for (var i = 0; i < TIERS.length; i++) if (q >= TIERS[i].min) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  function fmtPrice(pkr, usd, sar, cur) {
    cur = cur || 'PKR';
    if (cur === 'PKR') return 'Rs ' + Math.round(pkr).toLocaleString('en-US');
    if (cur === 'USD') return '$' + usd;
    return 'SAR ' + sar;
  }

  function currentCurrency() {
    var btn = $('.cur-btn.active');
    return btn ? btn.dataset.currency : 'PKR';
  }

  function refreshModalPrice() {
    if (!activeCard) return;
    var pv = $('.pv', activeCard);
    var po = $('.po', activeCard);
    var cur = currentCurrency();
    if (!pv) return;
    mPrice.textContent = fmtPrice(pv.dataset.pkr, pv.dataset.usd, pv.dataset.sar, cur);
    if (po) mOld.textContent = fmtPrice(po.dataset.pkr, po.dataset.usd, po.dataset.sar, cur);
    updateTotal();
  }

  function updateTotal() {
    if (!activeCard || !mQty) return;
    var q = Math.max(1, Math.min(5000, parseInt(mQty.value, 10) || 1));
    var tier = tierFor(q);
    var pv = $('.pv', activeCard);
    var pkr = pv ? parseFloat(pv.dataset.pkr) : 0;
    var usd = pv ? parseFloat(pv.dataset.usd) : 0;
    var sar = pv ? parseFloat(pv.dataset.sar) : 0;
    var cur = currentCurrency();
    var unit = cur === 'USD' ? usd : cur === 'SAR' ? sar : pkr;
    var off = (tier.off || 0) / 100;
    mTotal.textContent = fmtPrice(pkr * q * (1 - off), (usd * q * (1 - off)).toFixed(2), Math.round(sar * q * (1 - off)), cur);
    mTier.textContent = tier.off ? tier.off + '% bulk off' : 'Add 10+ for 10% off';
  }

  function openCard(card) {
    activeCard = card;
    var d = card.dataset;
    var media = $('#mMedia');
    var img = $('.pcard-photo', card);

    if (mName) mName.textContent = d.name || 'Product';
    if (mCat)  mCat.textContent  = ($('.pcat', card) ? $('.pcat', card).textContent : 'Sportswear');
    if (mDesc) mDesc.textContent = d.desc || '';
    if (mFabric) mFabric.textContent = d.fabric || '—';
    if (mGsm) mGsm.textContent = (d.gsm || '—') + ' GSM';
    if (mSizes) mSizes.textContent = d.sizes || '—';
    if (mSku) mSku.textContent = d.sku || '—';
    if (mRate) mRate.textContent = '★ ' + (d.rating || '4.8');

    var stockEl = $('.pstock', card);
    if (mStock) mStock.textContent = stockEl ? stockEl.textContent.replace(/[^0-9]/g, '') + ' pcs' : 'In stock';

    if (media) {
      if (img) {
        media.classList.add('has-photo');
        media.innerHTML = '<img src="' + img.getAttribute('src') + '" alt="' + (d.name || 'Product') + ' photo" />';
      } else {
        media.classList.remove('has-photo');
      }
      media.style.setProperty('--m-color', d.color || '#FF5A1F');
    }

    if (mQty) mQty.value = 10;
    refreshModalPrice();

    if (mWa) {
      var msg = 'Hi Stride Pro Max, I want to order: ' + (d.name || '') + ' (SKU ' + (d.sku || '') + ')' +
        ' — colour ' + (d.color || '') + ', size ' + (d.sizes || '') +
        ', quantity ' + (mQty ? mQty.value : 10) + '.';
      mWa.href = '__WA__?text=' + encodeURIComponent(msg);
    }

    window.spmOpenModal();
  }

  window.spmOpenSku = function (sku) {
    if (!sku) return false;
    var all = document.querySelectorAll('.pcard');
    for (var i = 0; i < all.length; i++) {
      if (all[i].getAttribute('data-sku') === sku) { openCard(all[i]); return true; }
    }
    return false;
  };

  if (grid) {
    grid.addEventListener('click', function (e) {
      var wish = e.target.closest ? e.target.closest('.pwish') : null;
      var add  = e.target.closest ? e.target.closest('.padd') : null;
      if (wish) {
        e.stopPropagation();
        if (window.spmToggleWish) { window.spmToggleWish(wish); return; }
        wish.classList.toggle('on');
        window.spmWish(wish.classList.contains('on') ? 1 : -1);
        window.spmToast(wish.classList.contains('on') ? 'Saved to wishlist.' : 'Removed from wishlist.');
        return;
      }
      if (add) {
        e.stopPropagation();
        if (window.spmAddFromNode) window.spmAddFromNode(add, 1);
        return;
      }
      var card = e.target.closest ? e.target.closest('.pcard') : null;
      if (card) openCard(card);
    });
  }

  if (mQty) mQty.addEventListener('input', updateTotal);
  document.addEventListener('spm:currency', function () {
    if (activeCard) refreshModalPrice();
  });

  if (mAdd) {
    mAdd.addEventListener('click', function () {
      var q = mQty ? Math.max(1, parseInt(mQty.value, 10) || 1) : 1;
      var pv = activeCard ? $('.pv', activeCard) : null;
      if (window.spmAddToCart) {
        window.spmAddToCart({
          name: activeCard ? activeCard.dataset.name : 'Item',
          sku: activeCard ? activeCard.dataset.sku : '',
          price: pv ? parseFloat(pv.dataset.pkr) : 450,
          qty: q
        });
      }
      window.spmCloseModal();
      if (window.spmOpenCart) window.spmOpenCart();
    });
  }

  /* ============================================================
     BULK QUOTE CALCULATOR (SAR)
     ============================================================ */
  var qtyInput = $('#qtyInput');
  var calcPrice = $('#calcPrice');
  var calcOff = $('#calcOff');
  var calcTotal = $('#calcTotal');
  var calcTime = $('#calcTime');

  function updateQuote() {
    if (!qtyInput) return;
    var q = Math.max(1, Math.min(5000, parseInt(qtyInput.value, 10) || 1));
    var price, off, time;
    if (q >= 50)      { price = 6; off = 30; time = '10–14 days'; }
    else if (q >= 25) { price = 7; off = 20; time = '7–10 days'; }
    else if (q >= 10) { price = 8; off = 10; time = '5–7 days'; }
    else              { price = 9; off = 0;  time = '3–5 days'; }

    if (calcPrice) calcPrice.textContent = 'SAR ' + price;
    if (calcOff) calcOff.textContent = off ? off + '% OFF' : 'Standard price';
    if (calcTotal) calcTotal.textContent = 'Total SAR ' + (q * price).toLocaleString('en-US');
    if (calcTime) calcTime.textContent = time + ' production';
  }

  if (qtyInput) {
    qtyInput.addEventListener('input', updateQuote);
    qtyInput.addEventListener('change', updateQuote);
    updateQuote();
  }
})();

/* ---------------- WORLDWIDE SHIPPING ESTIMATOR ---------------- */
(function () {
  var sel = document.getElementById('shipRegion');
  var qtyEl = document.getElementById('shipQty');
  if (!sel || !qtyEl) return;

  var outProd = document.getElementById('shipProd');
  var outTransit = document.getElementById('shipTransit');
  var outCost = document.getElementById('shipCost');
  var outTotal = document.getElementById('shipTotal');

  // base + per-kg freight in PKR
  var ZONES = {
    gcc: { base: 2600, perKg: 700,  transit: '2-5 days',  label: 'Gulf' },
    pk:  { base: 350,  perKg: 120,  transit: '2-4 days',  label: 'Pakistan' },
    eu:  { base: 9500, perKg: 1900, transit: '6-10 days', label: 'Europe' },
    us:  { base: 11000, perKg: 2200, transit: '7-12 days', label: 'USA' },
    au:  { base: 10500, perKg: 2100, transit: '8-14 days', label: 'Australia' },
    af:  { base: 8500, perKg: 1800, transit: '7-13 days', label: 'Africa' },
    as:  { base: 6500, perKg: 1500, transit: '5-9 days',  label: 'Asia' }
  };

  var RATES = { USD: 1 / 280, SAR: 1 / 74.7 };

  function activeCurrency() {
    var b = document.querySelector('.cur-btn.active');
    return b && b.dataset ? b.dataset.currency : 'PKR';
  }

  function fmt(pkr) {
    var c = activeCurrency();
    if (c === 'USD') return '$' + (pkr * RATES.USD).toFixed(2);
    if (c === 'SAR') return 'SAR ' + Math.round(pkr * RATES.SAR).toLocaleString('en-US');
    return 'Rs ' + Math.round(pkr).toLocaleString('en-US');
  }

  function render() {
    var z = ZONES[sel.value] || ZONES.gcc;
    var qty = Math.max(1, Math.min(10000, parseInt(qtyEl.value, 10) || 1));

    var kg = Math.max(1, Math.ceil(qty * 0.28));
    var freight = z.base + kg * z.perKg;
    if (sel.value === 'gcc' && qty >= 500) freight = 0;
    if (sel.value === 'pk' && qty >= 300) freight = 0;

    var goods = qty * 450;                       // per-piece base rate
    var prodLo = 5 + Math.ceil(qty / 200);
    var prodHi = prodLo + 2;

    if (outProd) outProd.textContent = prodLo + '-' + prodHi + ' days';
    if (outTransit) outTransit.textContent = z.transit;
    if (outCost) outCost.textContent = freight === 0 ? 'FREE' : fmt(freight);
    if (outTotal) outTotal.textContent = fmt(goods + freight);
  }

  sel.addEventListener('change', render);
  qtyEl.addEventListener('input', render);
  qtyEl.addEventListener('change', render);
  document.addEventListener('spm:currency', render);
  render();
})();
