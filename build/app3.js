/* ============================================================
   CART + CHECKOUT + ORDERS  (app3)
   ============================================================ */
(function () {
  'use strict';

  var CART_KEY = 'spm_cart_v1';
  var ORDERS_KEY = 'spm_orders_v1';
  var RATES = { USD: 1 / 280, SAR: 1 / 74.7 };
  var WHATSAPP = '__WA_NUM__';
  var MAIL = '__MAIL__';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- storage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var cart = read(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  var orders = read(ORDERS_KEY, []);
  if (!Array.isArray(orders)) orders = [];

  /* ---------- live order server (server/server.js) ---------- */
  var ONLINE = null;
  var onlineReady = Promise.resolve(false);
  try {
    onlineReady = fetch('/api/ping', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      ONLINE = !!(j && j.service === 'stride-orders');
      return ONLINE;
    }).catch(function () { ONLINE = false; return false; });
  } catch (e) { ONLINE = false; }

  function postOrder(o) {
    return fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: o.id, source: 'website', currency: o.currency, shown: o.shown, customer: o.customer, items: o.items })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.ok) ONLINE = true; return j; })
      .catch(function () { return null; });
  }

  /* ---------- money ---------- */
  function curCode() {
    var b = $('.cur-btn.active');
    return b && b.dataset ? b.dataset.currency : 'PKR';
  }
  function fmt(pkr) {
    var c = curCode();
    if (c === 'USD') return '$' + (pkr * RATES.USD).toFixed(2);
    if (c === 'SAR') return 'SAR ' + Math.round(pkr * RATES.SAR).toLocaleString('en-US');
    return 'Rs ' + Math.round(pkr).toLocaleString('en-US');
  }

  /* ---------- totals ---------- */
  function pieces() {
    return cart.reduce(function (n, it) { return n + it.qty; }, 0);
  }
  function subtotal() {
    return cart.reduce(function (n, it) { return n + it.price * it.qty; }, 0);
  }
  function discountPct(q) {
    if (q >= 50) return 30;
    if (q >= 25) return 20;
    if (q >= 10) return 10;
    return 0;
  }
  function totals() {
    var q = pieces();
    var sub = subtotal();
    var pct = discountPct(q);
    var off = Math.round(sub * pct / 100);
    return { qty: q, sub: sub, pct: pct, off: off, total: sub - off };
  }

  function saveCart() { write(CART_KEY, cart); }

  /* ---------- badge ---------- */
  function paintBadge() {
    var el = $('#cartCount');
    if (!el) return;
    var n = pieces();
    el.textContent = n;
    el.style.display = n > 0 ? 'grid' : 'none';
  }

  /* ---------- add ---------- */
  function addItem(item) {
    if (!item || !item.name) return;
    var qty = Math.max(1, Math.min(5000, parseInt(item.qty, 10) || 1));
    var key = (item.sku || item.name).toString().toLowerCase();
    var found = null;
    for (var i = 0; i < cart.length; i++) {
      if ((cart[i].sku || cart[i].name).toString().toLowerCase() === key) { found = cart[i]; break; }
    }
    if (found) found.qty = Math.min(5000, found.qty + qty);
    else cart.push({ name: item.name, sku: item.sku || '', price: Math.max(0, +item.price || 0), qty: qty });

    saveCart();
    paintBadge();
    renderCart();
    if (window.spmToast) window.spmToast(item.name + ' added to cart.');
  }
  window.spmAddToCart = addItem;

  window.spmAddFromNode = function (btn, qty) {
    if (!btn) return;
    var pcard = btn.closest ? btn.closest('.pcard') : null;
    if (pcard) {
      var badge = $('.pbadge', pcard);
      addItem({
        name: pcard.dataset.name || 'Product',
        sku: pcard.dataset.sku || '',
        price: badge ? parseFloat(badge.dataset.pkr) : 450,
        qty: qty
      });
      return;
    }
    var ccard = btn.closest ? btn.closest('.ccard') : null;
    if (ccard) {
      var priceEl = $('.ccard-price b', ccard);
      var nm = $('h3', ccard);
      addItem({
        name: nm ? nm.textContent.trim() : (btn.dataset.name || 'Product'),
        sku: '',
        price: priceEl ? parseFloat(priceEl.dataset.pkr) : 450,
        qty: qty
      });
      return;
    }
    var shot = btn.closest ? btn.closest('.shot') : null;
    if (shot) {
      var sp = $('.shot-price b', shot);
      addItem({
        name: btn.dataset.name || 'Product',
        sku: '',
        price: sp ? parseFloat(sp.dataset.pkr) : 450,
        qty: qty
      });
      return;
    }
    addItem({ name: btn.dataset.name || 'Product', price: 450, qty: qty });
  };

  /* ---------- render cart ---------- */
  var panel = $('#cartPanel');
  var backdrop = $('#cartBackdrop');
  var listEl = $('#cartList');
  var emptyEl = $('#cartEmpty');
  var footEl = $('#cartFoot');

  function renderCart() {
    var t = totals();

    if ($('#cartHeadCount')) $('#cartHeadCount').textContent = t.qty;

    if (listEl) {
      listEl.innerHTML = cart.map(function (it, i) {
        return '<div class="cart-item">' +
          '<div class="cart-item-top"><div><h4>' + it.name + '</h4>' +
          '<small>' + (it.sku ? 'SKU ' + it.sku : 'Made in our factory') + '</small></div>' +
          '<button class="cart-rm" type="button" data-rm="' + i + '" aria-label="Remove ' + it.name + '">×</button></div>' +
          '<div class="cart-item-foot">' +
          '<span class="qty"><button type="button" data-dec="' + i + '" aria-label="Less">−</button>' +
          '<input type="number" min="1" max="5000" value="' + it.qty + '" data-qty="' + i + '" aria-label="Quantity" />' +
          '<button type="button" data-inc="' + i + '" aria-label="More">+</button></span>' +
          '<span class="cart-item-price">' + fmt(it.price * it.qty) +
          '<s>' + fmt(it.price) + ' / pc</s></span>' +
          '</div></div>';
      }).join('');
    }

    if (emptyEl) emptyEl.classList.toggle('show', cart.length === 0);
    if (listEl) listEl.classList.toggle('show', cart.length > 0);
    if (footEl) footEl.hidden = cart.length === 0;

    if ($('#cartPieces')) $('#cartPieces').textContent = t.qty;
    if ($('#cartSub')) $('#cartSub').textContent = fmt(t.sub);
    if ($('#cartDisc')) $('#cartDisc').textContent = t.pct ? '− ' + fmt(t.off) : '—';
    if ($('#cartDiscLbl')) $('#cartDiscLbl').textContent = t.pct + '%';
    if ($('#cartTotal')) $('#cartTotal').textContent = fmt(t.total);

    renderOrders();
  }

  function renderOrders() {
    var box = $('#cartOrders');
    var list = $('#cartOrdersList');
    if (!box || !list) return;
    if (!orders.length) { box.hidden = true; return; }
    box.hidden = false;
    list.innerHTML = orders.slice(0, 5).map(function (o) {
      return '<button type="button" class="order-mini" data-oid="' + o.id + '">' +
        '<span class="order-mini-l"><b>' + o.id + '</b><span>' + o.date + ' · ' + o.qty + ' pcs</span></span>' +
        '<span class="order-mini-r"><em class="' + (o.received ? 'ok' : '') + '">' +
        (o.received ? 'Received' : o.sent ? 'Sent' : 'Not sent') + '</em>' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg></span>' +
        '</button>';
    }).join('');
  }

  if ($('#cartOrdersList')) {
    $('#cartOrdersList').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-oid]');
      if (!btn) return;
      var o = orders.filter(function (x) { return x.id === btn.dataset.oid; })[0];
      if (!o) return;
      closeCart();
      openReceipt(o, false);
    });
  }

  /* ---------- open / close ---------- */
  function openCart() {
    if (!panel) return;
    renderCart();
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.classList.add('show');
    document.body.classList.add('cart-open');
    var first = $('#cartClose');
    if (first) first.focus({ preventScroll: true });
  }
  function closeCart() {
    if (!panel) return;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    if (backdrop) backdrop.classList.remove('show');
    document.body.classList.remove('cart-open');
  }
  window.spmOpenCart = openCart;
  window.spmCloseCart = closeCart;

  if ($('#cartClose')) $('#cartClose').addEventListener('click', closeCart);
  if (backdrop) backdrop.addEventListener('click', closeCart);
  if ($('#cartShop')) $('#cartShop').addEventListener('click', function () {
    closeCart();
    var cat = document.getElementById('catalog');
    if (cat) cat.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if ($('#cartClear')) $('#cartClear').addEventListener('click', function () {
    cart = [];
    saveCart();
    paintBadge();
    renderCart();
  });

  /* ---------- cart item interactions ---------- */
  if (listEl) {
    listEl.addEventListener('click', function (e) {
      var t = e.target;
      var inc = t.closest('[data-inc]');
      var dec = t.closest('[data-dec]');
      var rm = t.closest('[data-rm]');
      if (inc) {
        var i1 = +inc.dataset.inc;
        if (cart[i1]) cart[i1].qty = Math.min(5000, cart[i1].qty + 1);
        saveCart(); paintBadge(); renderCart();
      } else if (dec) {
        var i2 = +dec.dataset.dec;
        if (cart[i2]) cart[i2].qty = Math.max(1, cart[i2].qty - 1);
        saveCart(); paintBadge(); renderCart();
      } else if (rm) {
        cart.splice(+rm.dataset.rm, 1);
        saveCart(); paintBadge(); renderCart();
      }
    });
    listEl.addEventListener('input', function (e) {
      var inp = e.target.closest('[data-qty]');
      if (!inp) return;
      var i = +inp.dataset.qty;
      var v = Math.max(1, Math.min(5000, parseInt(inp.value, 10) || 1));
      if (cart[i]) cart[i].qty = v;
      saveCart(); paintBadge();
      var t = totals();
      if ($('#cartPieces')) $('#cartPieces').textContent = t.qty;
      if ($('#cartSub')) $('#cartSub').textContent = fmt(t.sub);
      if ($('#cartDisc')) $('#cartDisc').textContent = t.pct ? '− ' + fmt(t.off) : '—';
      if ($('#cartDiscLbl')) $('#cartDiscLbl').textContent = t.pct + '%';
      if ($('#cartTotal')) $('#cartTotal').textContent = fmt(t.total);
    });
  }

  /* ---------- checkout ---------- */
  var coModal = $('#coModal');
  var okModal = $('#okModal');
  var coForm = $('#coForm');
  var lastOrder = null;

  function summaryHTML() {
    var t = totals();
    return cart.map(function (it) {
      return '<div class="sum-row"><span>' + it.name + ' × ' + it.qty + '</span><b>' + fmt(it.price * it.qty) + '</b></div>';
    }).join('') +
      '<div class="sum-row"><span>Subtotal</span><b>' + fmt(t.sub) + '</b></div>' +
      (t.pct ? '<div class="sum-row"><span>Bulk discount (' + t.pct + '%)</span><b>− ' + fmt(t.off) + '</b></div>' : '') +
      '<div class="sum-row sum-total"><span>Total · ' + t.qty + ' pcs</span><b>' + fmt(t.total) + '</b></div>';
  }

  function openCheckout() {
    if (!cart.length) { if (window.spmToast) window.spmToast('Your cart is empty.'); return; }
    if ($('#coSummary')) $('#coSummary').innerHTML = summaryHTML();
    if ($('#coErr')) $('#coErr').hidden = true;
    closeCart();
    if (coModal) {
      openModal(coModal);
      var n = $('input[name="name"]', coForm);
      if (n) n.focus({ preventScroll: true });
    }
  }
  if ($('#cartCheckout')) $('#cartCheckout').addEventListener('click', openCheckout);

  function syncScrollLock() {
    /* lock background scroll while any modal (checkout / receipt / product) is open */
    var anyModalOpen = !!document.querySelector('.modal.open');
    var anyCartOpen = !!(panel && panel.classList.contains('open'));
    document.body.classList.toggle('modal-open', anyModalOpen);
    document.body.classList.toggle('cart-open', anyCartOpen && !anyModalOpen);
  }

  function openModal(el) {
    if (!el) return;
    el.classList.add('open');
    syncScrollLock();
    var box = el.querySelector('.modal-box');
    if (box) box.scrollTop = 0;
  }

  function closeModal(el) {
    if (el) el.classList.remove('open');
    syncScrollLock();
  }
  window.spmSyncScrollLock = syncScrollLock;
  $$('[data-close]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      closeModal(e.target.closest('.modal'));
    });
  });

  function orderId() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var stamp = String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate());
    var rnd = Math.random().toString(36).toUpperCase().slice(2, 5);
    return 'SPM-' + stamp + '-' + rnd;
  }

  function orderMessage(o) {
    var lines = o.items.map(function (it) {
      return '• ' + it.name + ' × ' + it.qty + ' = ' + fmt(it.price * it.qty);
    }).join('\n');
    return 'New order ' + o.id + '\n\n' + lines +
      '\n\nSubtotal: ' + fmt(o.sub) +
      (o.pct ? '\nBulk discount (' + o.pct + '%): − ' + fmt(o.off) : '') +
      '\nTotal: ' + fmt(o.total) + ' (' + o.currency + ')' +
      '\n\nName: ' + o.customer.name +
      '\nPhone: ' + o.customer.phone +
      '\nCountry: ' + o.customer.country +
      '\nCity: ' + o.customer.city +
      '\nAddress: ' + o.customer.address +
      (o.customer.notes ? '\nNotes: ' + o.customer.notes : '') +
      '\n\n— sent from stridepromax.com';
  }

  function receiptText(o) {
    var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
    var rows = o.items.map(function (it) {
      return pad(it.qty + '×', 5) + pad(it.name, 34) + fmt(it.price * it.qty);
    }).join('\n');
    return 'STRIDE PRO MAX — ORDER RECEIPT\n' +
      '================================\n' +
      'Order:    ' + o.id + '\n' +
      'Date:     ' + o.date + '\n' +
      'Status:   ' + (o.sent ? 'Sent — awaiting reply' : 'Awaiting confirmation') + '\n\n' +
      rows + '\n\n' +
      'Subtotal: ' + fmt(o.sub) + '\n' +
      (o.pct ? 'Discount: − ' + fmt(o.off) + ' (' + o.pct + '% bulk)\n' : '') +
      'TOTAL:    ' + fmt(o.total) + ' (' + o.qty + ' pcs)\n\n' +
      'Deliver to:\n' + o.customer.name + '\n' + o.customer.phone + '\n' +
      o.customer.address + '\n' + o.customer.city + ', ' + o.customer.country + '\n' +
      (o.customer.notes ? '\nNotes: ' + o.customer.notes + '\n' : '') +
      '\nWhatsApp __TEL__ · __MAIL__\n';
  }

  function waHref(o) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(orderMessage(o));
  }
  function mailHref(o) {
    return 'mailto:' + MAIL +
      '?subject=' + encodeURIComponent('Order ' + o.id + ' — ' + o.qty + ' pcs') +
      '&body=' + encodeURIComponent(orderMessage(o));
  }

  var shownOrder = null;

  function saveOrders() {
    write(ORDERS_KEY, orders.slice(0, 30));
  }

  function openReceipt(order, fresh) {
    if (!order) return;
    shownOrder = order;
    var status = order.received ? 'Received — awaiting reply'
      : order.sent ? 'Sent — awaiting reply' : 'Awaiting confirmation';

    if ($('#okTick')) $('#okTick').style.display = fresh ? 'grid' : 'none';
    if ($('#okTitle')) $('#okTitle').textContent = fresh ? 'Order placed' : 'Order details';
    if ($('#okId')) $('#okId').textContent = order.id;
    if ($('#okId2')) $('#okId2').textContent = order.id;
    if ($('#okStatus')) {
      $('#okStatus').textContent = order.received ? 'Received by our team'
        : order.sent ? 'Sent — awaiting reply' : 'Awaiting confirmation';
    }
    if ($('#okSend')) {
      var sendBox = $('#okSend');
      sendBox.classList.toggle('done', !!order.received);
      sendBox.innerHTML = order.received
        ? '<b>Order received by our team</b><p>This order is on our dashboard with your contact details. We reply on WhatsApp and email with fabric, print proof and delivery time.</p>'
        : '<b>One last step — send it to our team</b><p>Your order is saved on this device. Our sales team receives it the moment you send this message on WhatsApp (or email).</p>';
      sendBox.style.display = (order.received || (fresh && !order.sent)) ? 'block' : 'none';
    }

    if ($('#okLines')) {
      $('#okLines').innerHTML =
        order.items.map(function (it) {
          return '<div class="sum-row"><span>' + it.name + ' × ' + it.qty + '</span><b>' + fmt(it.price * it.qty) + '</b></div>';
        }).join('') +
        (order.pct ? '<div class="sum-row"><span>Bulk discount (' + order.pct + '%)</span><b>− ' + fmt(order.off) + '</b></div>' : '') +
        '<div class="sum-row sum-total"><span>Total · ' + order.qty + ' pcs</span><b>' + fmt(order.total) + '</b></div>';
    }

    if ($('#okCust')) {
      var c = order.customer;
      $('#okCust').innerHTML =
        '<span>' + c.name + ' · ' + c.phone + '</span>' +
        '<span>' + c.address + ', ' + c.city + ', ' + c.country + '</span>' +
        (c.notes ? '<span>Notes: ' + c.notes + '</span>' : '');
    }

    if ($('#okTrack')) $('#okTrack').setAttribute('data-track-order', order.id);
    if ($('#okWa')) $('#okWa').href = waHref(order);
    if ($('#okMail')) $('#okMail').href = mailHref(order);
    if (okModal) openModal(okModal);
  }

  /* mark order as sent once the customer taps the WhatsApp / email link */
  function markSent() {
    if (!shownOrder) return;
    shownOrder.sent = true;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === shownOrder.id) { orders[i].sent = true; orders[i].status = 'Sent to sales'; }
    }
    saveOrders();
    renderOrders();
    if ($('#okStatus')) $('#okStatus').textContent = shownOrder.received ? 'Received by our team' : 'Sent — awaiting reply';
    if ($('#okSend')) $('#okSend').style.display = 'none';
    if (window.spmToast) window.spmToast('Order ' + shownOrder.id + ' sent to our team.');
  }

  function markReceived() {
    if (!shownOrder) return;
    if ($('#okStatus')) $('#okStatus').textContent = 'Received by our team';
    var box = $('#okSend');
    if (box) {
      box.classList.add('done');
      box.style.display = 'block';
      box.innerHTML = '<b>Order received by our team</b><p>Your order is on our dashboard with your name, phone and address. We reply on WhatsApp and email with fabric, print proof and delivery time.</p>';
    }
    renderOrders();
  }
  if ($('#okWa')) $('#okWa').addEventListener('click', markSent);
  if ($('#okMail')) $('#okMail').addEventListener('click', markSent);

  if ($('#okCopy')) $('#okCopy').addEventListener('click', function () {
    if (!shownOrder) return;
    var text = receiptText(shownOrder);
    var done = function () { if (window.spmToast) window.spmToast('Order copied — paste it in WhatsApp or email.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  });

  if ($('#okDownload')) $('#okDownload').addEventListener('click', function () {
    if (!shownOrder) return;
    var blob = new Blob([receiptText(shownOrder)], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = shownOrder.id + '-receipt.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
    if (window.spmToast) window.spmToast('Receipt downloaded.');
  });

  if (coForm) {
    coForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      var bad = null;
      ['name', 'phone', 'country', 'city', 'address'].forEach(function (k) {
        var el = coForm.elements[k];
        var v = el ? el.value.trim() : '';
        if (!v && !bad) bad = el;
        if (el) el.classList.toggle('bad', !v);
        data[k] = v;
      });
      data.notes = coForm.elements.notes ? coForm.elements.notes.value.trim() : '';

      if (bad) {
        if ($('#coErr')) $('#coErr').hidden = false;
        bad.focus();
        return;
      }
      if ($('#coErr')) $('#coErr').hidden = true;

      var t = totals();
      var now = new Date();
      var shownCur = curCode();
      function shownAmt(pkr) {
        if (shownCur === 'USD') return +(pkr * RATES.USD).toFixed(2);
        if (shownCur === 'SAR') return Math.round(pkr * RATES.SAR);
        return Math.round(pkr);
      }
      var order = {
        id: orderId(),
        date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        ts: now.getTime(),
        currency: shownCur,
        qty: t.qty,
        sub: t.sub,
        pct: t.pct,
        off: t.off,
        total: t.total,
        shown: { cur: shownCur, sub: shownAmt(t.sub), off: shownAmt(t.off), total: shownAmt(t.total) },
        status: 'Awaiting confirmation',
        customer: data,
        items: cart.map(function (it) { return { name: it.name, sku: it.sku, price: it.price, qty: it.qty }; })
      };

      lastOrder = order;
      orders.unshift(order);
      write(ORDERS_KEY, orders.slice(0, 30));

      cart = [];
      saveCart();
      paintBadge();
      renderCart();
      coForm.reset();
      $$('input', coForm).forEach(function (i) { i.classList.remove('bad'); });
      closeModal(coModal);

      openReceipt(order, true);

      onlineReady.then(function () {
        if (ONLINE === false) {
          /* static / no server: hand the order straight to WhatsApp */
          try { window.open(waHref(order), '_blank'); } catch (e) {}
          if (window.spmToast) window.spmToast('Order ' + order.id + ' saved - send it on WhatsApp.');
          return;
        }
        return postOrder(order).then(function (res) {
          if (res && res.ok) {
            order.received = true;
            for (var k = 0; k < orders.length; k++) if (orders[k].id === order.id) orders[k].received = true;
            saveOrders();
            markReceived();
            if (window.spmToast) window.spmToast('Order ' + order.id + ' received - we reply on WhatsApp.');
          } else {
            try { window.open(waHref(order), '_blank'); } catch (e) {}
            if (window.spmToast) window.spmToast('Order ' + order.id + ' saved - now send it on WhatsApp.');
          }
        });
      });
    });

    $$('input', coForm).forEach(function (inp) {
      inp.addEventListener('input', function () {
        if (inp.value.trim()) inp.classList.remove('bad');
      });
    });
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (coModal && coModal.classList.contains('open')) { closeModal(coModal); return; }
    if (okModal && okModal.classList.contains('open')) { closeModal(okModal); return; }
    if (panel && panel.classList.contains('open')) closeCart();
  });

  /* ---------- currency ---------- */
  document.addEventListener('spm:currency', function () {
    renderCart();
    if ($('#coSummary') && coModal && coModal.classList.contains('open')) {
      $('#coSummary').innerHTML = summaryHTML();
    }
  });

  /* ---------- init ---------- */
  paintBadge();
  renderCart();
})();
