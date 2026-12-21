  /* ============================================================
     STRIDE PRO MAX — real wishlist + command palette
     ============================================================ */
  (function () {
    'use strict';

    var $ = window.SPM.$;
    var $$ = window.SPM.$$;
    if (!$ || !$$) return;

    function esc(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /* ============================================================
       WISHLIST — persisted, real list, add-all
       ============================================================ */
    var WISH_KEY = 'spm_wish_v1';

    function readWish() {
      try {
        var v = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
        return Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 40) : [];
      } catch (e) { return []; }
    }
    function writeWish() {
      try { localStorage.setItem(WISH_KEY, JSON.stringify(wish.slice(0, 40))); } catch (e) {}
    }

    var wish = readWish();

    function cardFor(sku) {
      var all = document.querySelectorAll('.pcard');
      for (var i = 0; i < all.length; i++) {
        if (all[i].getAttribute('data-sku') === sku) return all[i];
      }
      return null;
    }
    function priceOf(card) {
      var b = card ? card.querySelector('.pbadge') : null;
      return b ? parseFloat(b.getAttribute('data-pkr')) || 0 : 0;
    }

    function paintHearts() {
      $$('.pwish').forEach(function (b) {
        var on = wish.indexOf(b.getAttribute('data-sku')) > -1;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var el = $('#wishCount');
      if (el) {
        el.textContent = wish.length;
        el.style.display = wish.length ? 'grid' : 'none';
      }
    }

    var wlModal = $('#wlModal');
    var wlList = $('#wlList');

    function renderWish() {
      if (!wlList) return;

      wlList.innerHTML = wish.map(function (sku) {
        var c = cardFor(sku);
        if (!c) return '';
        var d = c.dataset;
        var img = c.querySelector('.pcard-photo');
        var pv = c.querySelector('.pv');
        return '<div class="wl-item">' +
          '<div class="wl-thumb">' + (img ? '<img src="' + esc(img.getAttribute('src')) + '" alt="' + esc(d.name) + '">' : '') + '</div>' +
          '<div class="wl-info">' +
            '<b>' + esc(d.name) + '</b>' +
            '<span>' + esc(d.fabric || '') + ' · ' + esc(d.gsm || '') + ' GSM · ' + esc(d.sizes || '') + '</span>' +
            '<span class="wl-price money" data-pkr="' + (pv ? esc(pv.getAttribute('data-pkr')) : '') +
              '" data-usd="' + (pv ? esc(pv.getAttribute('data-usd')) : '') +
              '" data-sar="' + (pv ? esc(pv.getAttribute('data-sar')) : '') + '">—</span>' +
          '</div>' +
          '<div class="wl-acts">' +
            '<button type="button" class="wl-view" data-view="' + esc(d.sku) + '">View</button>' +
            '<button type="button" class="wl-add" data-add="' + esc(d.sku) + '">Add</button>' +
            '<button type="button" class="wl-rm" data-rm="' + esc(d.sku) + '" aria-label="Remove ' + esc(d.name) + '">×</button>' +
          '</div>' +
        '</div>';
      }).join('');

      var shown = wlList.querySelectorAll('.wl-item').length;
      if ($('#wlCount')) $('#wlCount').textContent = shown;
      if ($('#wlEmpty')) $('#wlEmpty').hidden = shown > 0;
      if ($('#wlFoot')) $('#wlFoot').hidden = shown === 0;
      if (window.spmRepaintMoney) window.spmRepaintMoney();
    }

    function openWish() {
      if (!wlModal) return;
      renderWish();
      wlModal.classList.add('open');
    }
    window.spmOpenWish = openWish;

    window.spmToggleWish = function (btn) {
      var sku = btn && btn.getAttribute('data-sku');
      if (!sku) return;
      var i = wish.indexOf(sku);
      if (i > -1) {
        wish.splice(i, 1);
        if (window.spmToast) window.spmToast('Removed from wishlist.');
      } else {
        wish.unshift(sku);
        var c = cardFor(sku);
        if (window.spmToast) window.spmToast('Saved to wishlist — ' + (c ? c.getAttribute('data-name') : 'design') + '.');
      }
      writeWish();
      paintHearts();
      if (wlModal && wlModal.classList.contains('open')) renderWish();
    };

    if (wlList) {
      wlList.addEventListener('click', function (e) {
        var view = e.target.closest('[data-view]');
        var add = e.target.closest('[data-add]');
        var rm = e.target.closest('[data-rm]');

        if (view) {
          var sku = view.getAttribute('data-view');
          wlModal.classList.remove('open');
          if (window.spmOpenSku) setTimeout(function () { window.spmOpenSku(sku); }, 140);
          return;
        }
        if (add) {
          var sku2 = add.getAttribute('data-add');
          var card = cardFor(sku2);
          if (card && window.spmAddToCart) {
            window.spmAddToCart({
              name: card.getAttribute('data-name'),
              sku: sku2,
              price: priceOf(card),
              qty: 1
            });
          }
          return;
        }
        if (rm) {
          var sku3 = rm.getAttribute('data-rm');
          var idx = wish.indexOf(sku3);
          if (idx > -1) wish.splice(idx, 1);
          writeWish();
          paintHearts();
          renderWish();
        }
      });
    }

    if ($('#wlAddAll')) {
      $('#wlAddAll').addEventListener('click', function () {
        if (!wish.length) return;
        var added = 0;
        wish.slice().forEach(function (sku) {
          var c = cardFor(sku);
          if (!c || !window.spmAddToCart) return;
          window.spmAddToCart({
            name: c.getAttribute('data-name'),
            sku: sku,
            price: priceOf(c),
            qty: 1
          });
          added++;
        });
        if (!added) return;
        if (wlModal) wlModal.classList.remove('open');
        if (window.spmOpenCart) setTimeout(function () { window.spmOpenCart(); }, 160);
      });
    }

    if ($('#wlClear')) {
      $('#wlClear').addEventListener('click', function () {
        wish = [];
        writeWish();
        paintHearts();
        renderWish();
        if (window.spmToast) window.spmToast('Wishlist cleared.');
      });
    }

    /* drop SKUs that are no longer in the catalog */
    (function pruneWish() {
      var keep = wish.filter(function (sku) { return !!cardFor(sku); });
      if (keep.length !== wish.length) { wish = keep; writeWish(); }
    })();

    paintHearts();

    document.addEventListener('spm:currency', function () {
      if (wlModal && wlModal.classList.contains('open')) renderWish();
    });

    /* ============================================================
       COMMAND PALETTE — Ctrl/Cmd+K or "/"
       ============================================================ */
    var cmdModal = $('#cmdModal');
    var cmdInput = $('#cmdInput');
    var cmdList = $('#cmdList');

    var LINKS = [
      { label: 'Sports Shirts', note: 'Section', target: '#shirts' },
      { label: 'Boys & Youth', note: 'Section', target: '#boys' },
      { label: 'Shorts & Bottoms', note: 'Section', target: '#shorts' },
      { label: '3D Kit Studio', note: 'Design your kit', target: '#studio' },
      { label: 'Product Photos', note: 'Studio shots', target: '#shots' },
      { label: 'Real Players', note: 'Gallery', target: '#players' },
      { label: 'Full Catalog', note: 'All products', target: '#catalog' },
      { label: 'Bulk Pricing', note: '10–30% off', target: '#bulk' },
      { label: 'Our Factory', note: 'Pakistan & Saudi Arabia', target: '#factory' },
      { label: 'Worldwide Delivery', note: 'Shipping & times', target: '#shipping' },
      { label: 'Fabric & Size Guide', note: 'GSM, sizes', target: '#guide' },
      { label: 'Reviews', note: 'Customer feedback', target: '#reviews' },
      { label: 'Company Profile', note: 'Factory proof document', target: '#profile' },
      { label: 'FAQ', note: 'Common questions', target: '#faq' },
      { label: 'Contact', note: 'WhatsApp & email', target: '#contact' }
    ];

    var pool = null;

    function products() {
      if (pool) return pool;
      var seen = {};
      pool = [];
      $$('.pcard').forEach(function (c) {
        var sku = c.getAttribute('data-sku');
        if (!sku || seen[sku]) return;
        seen[sku] = 1;
        var pv = c.querySelector('.pv');
        var badge = c.querySelector('.pbadge');
        var img = c.querySelector('.pcard-photo');
        var cat = c.querySelector('.pcat');
        pool.push({
          sku: sku,
          name: c.getAttribute('data-name') || 'Product',
          cat: cat ? cat.textContent.trim() : 'Sportswear',
          fabric: c.getAttribute('data-fabric') || '',
          gsm: c.getAttribute('data-gsm') || '',
          desc: c.getAttribute('data-desc') || '',
          hay: [
            c.getAttribute('data-name'), c.getAttribute('data-search'), sku,
            c.getAttribute('data-fabric'), c.getAttribute('data-desc'),
            cat ? cat.textContent : ''
          ].join(' ').toLowerCase(),
          pkr: pv ? pv.getAttribute('data-pkr') : (badge ? badge.getAttribute('data-pkr') : ''),
          usd: pv ? pv.getAttribute('data-usd') : (badge ? badge.getAttribute('data-usd') : ''),
          sar: pv ? pv.getAttribute('data-sar') : (badge ? badge.getAttribute('data-sar') : ''),
          img: img ? img.getAttribute('src') : ''
        });
      });
      return pool;
    }

    var cmdRows = [];
    var cmdIndex = 0;

    function paintActive() {
      if (!cmdList) return;
      var els = cmdList.querySelectorAll('[data-row]');
      for (var i = 0; i < els.length; i++) {
        var on = i === cmdIndex;
        els[i].classList.toggle('active', on);
        els[i].setAttribute('aria-selected', on ? 'true' : 'false');
        if (on && els[i].scrollIntoView) els[i].scrollIntoView({ block: 'nearest' });
      }
    }

    function rowHTML(row, i) {
      var active = i === cmdIndex ? ' active' : '';
      if (row.type === 'product') {
        return '<button type="button" class="cmd-row' + active + '" data-row="' + i + '" role="option">' +
          '<span class="cmd-thumb">' + (row.img ? '<img src="' + esc(row.img) + '" alt="">' : '') + '</span>' +
          '<span class="cmd-text"><b>' + esc(row.name) + '</b>' +
            '<span>' + esc(row.cat) + ' · ' + esc(row.fabric) + ' · ' + esc(row.sku) + '</span></span>' +
          '<span class="cmd-price money" data-pkr="' + esc(row.pkr) + '" data-usd="' + esc(row.usd) + '" data-sar="' + esc(row.sar) + '"></span>' +
          '<span class="cmd-go">Open</span>' +
        '</button>';
      }
      if (row.type === 'wish') {
        return '<button type="button" class="cmd-row' + active + '" data-row="' + i + '" role="option">' +
          '<span class="cmd-ico">♡</span>' +
          '<span class="cmd-text"><b>Wishlist</b><span>' + row.n + ' saved design' + (row.n === 1 ? '' : 's') + '</span></span>' +
          '<span class="cmd-go">Open</span></button>';
      }
      if (row.type === 'track') {
        return '<button type="button" class="cmd-row' + active + '" data-row="' + i + '" role="option">' +
          '<span class="cmd-ico">◎</span>' +
          '<span class="cmd-text"><b>Track an order</b><span>Check status with your SPM ID</span></span>' +
          '<span class="cmd-go">Open</span></button>';
      }
      if (row.type === 'all') {
        return '<button type="button" class="cmd-row' + active + '" data-row="' + i + '" role="option">' +
          '<span class="cmd-ico">⌕</span>' +
          '<span class="cmd-text"><b>Search “' + esc(row.q) + '” in the catalog</b><span>Filter every product on the page</span></span>' +
          '<span class="cmd-go">Filter</span></button>';
      }
      return '<button type="button" class="cmd-row' + active + '" data-row="' + i + '" role="option">' +
        '<span class="cmd-ico">→</span>' +
        '<span class="cmd-text"><b>' + esc(row.label) + '</b><span>' + esc(row.note) + '</span></span>' +
        '<span class="cmd-go">Jump</span></button>';
    }

    function renderCmd() {
      if (!cmdList) return;
      var q = (cmdInput ? cmdInput.value : '').trim().toLowerCase();
      cmdRows = [];

      if (!q) {
        if (wish.length) cmdRows.push({ type: 'wish', n: wish.length });
        cmdRows.push({ type: 'track' });
        LINKS.forEach(function (l) { cmdRows.push({ type: 'link', label: l.label, note: l.note, target: l.target }); });
      } else {
        var hits = products().filter(function (p) { return p.hay.indexOf(q) > -1; });
        hits.sort(function (a, b) {
          var an = a.name.toLowerCase(), bn = b.name.toLowerCase();
          var as = an.indexOf(q) === 0 ? 0 : an.indexOf(q) > -1 ? 1 : 2;
          var bs = bn.indexOf(q) === 0 ? 0 : bn.indexOf(q) > -1 ? 1 : 2;
          return as - bs;
        });
        hits.slice(0, 7).forEach(function (p) { cmdRows.push({ type: 'product', name: p.name, cat: p.cat, fabric: p.fabric, sku: p.sku, pkr: p.pkr, usd: p.usd, sar: p.sar, img: p.img }); });
        if (hits.length > 7) cmdRows.push({ type: 'all', q: q });
        LINKS.filter(function (l) { return l.label.toLowerCase().indexOf(q) > -1; })
          .slice(0, 3)
          .forEach(function (l) { cmdRows.push({ type: 'link', label: l.label, note: l.note, target: l.target }); });
        if (!cmdRows.length) cmdRows.push({ type: 'all', q: q });
      }

      if (!cmdRows.length) cmdRows.push({ type: 'track' });
      if (cmdIndex > cmdRows.length - 1) cmdIndex = 0;

      cmdList.innerHTML = cmdRows.map(rowHTML).join('');
      if (window.spmRepaintMoney) window.spmRepaintMoney();
      paintActive();
    }

    function go(hash) {
      var el = hash && document.querySelector(hash);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      try { history.replaceState(null, '', hash); } catch (e) {}
    }

    function closeCmd() {
      if (cmdModal) cmdModal.classList.remove('open');
    }

    function openCmd() {
      if (!cmdModal) return;
      var mnav = document.getElementById('mnav');
      if (mnav && mnav.classList.contains('open')) {
        var t = document.getElementById('navToggle');
        if (t) t.click();
      }
      cmdModal.classList.add('open');
      cmdIndex = 0;
      if (cmdInput) {
        var si = document.getElementById('searchInput');
        cmdInput.value = si ? si.value : '';
      }
      renderCmd();
      setTimeout(function () { if (cmdInput) cmdInput.focus({ preventScroll: true }); }, 70);
    }
    window.spmOpenCmd = openCmd;

    function activateRow() {
      var row = cmdRows[cmdIndex];
      if (!row) return;

      if (row.type === 'product') {
        closeCmd();
        if (window.spmOpenSku) setTimeout(function () { window.spmOpenSku(row.sku); }, 140);
        return;
      }
      if (row.type === 'wish') {
        closeCmd();
        if (window.spmOpenWish) setTimeout(function () { window.spmOpenWish(); }, 140);
        return;
      }
      if (row.type === 'track') {
        closeCmd();
        if (window.spmOpenTrack) setTimeout(function () { window.spmOpenTrack(); }, 140);
        return;
      }
      if (row.type === 'all') {
        closeCmd();
        var si = document.getElementById('searchInput');
        if (si) {
          si.value = row.q;
          si.dispatchEvent(new Event('input', { bubbles: true }));
        }
        setTimeout(function () { go('#catalog'); }, 120);
        return;
      }
      closeCmd();
      setTimeout(function () { go(row.target); }, 120);
    }

    if (cmdList) {
      cmdList.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-row]');
        if (!btn) return;
        cmdIndex = parseInt(btn.getAttribute('data-row'), 10) || 0;
        activateRow();
      });
      cmdList.addEventListener('mousemove', function (e) {
        var btn = e.target.closest('[data-row]');
        if (!btn) return;
        var i = parseInt(btn.getAttribute('data-row'), 10);
        if (i !== cmdIndex && !isNaN(i)) { cmdIndex = i; paintActive(); }
      });
    }

    if (cmdInput) {
      cmdInput.addEventListener('input', function () {
        cmdIndex = 0;
        renderCmd();
      });
    }

    ['#cmdOpen', '#cmdOpen2'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.addEventListener('click', function (e) { e.preventDefault(); openCmd(); });
    });

    document.addEventListener('keydown', function (e) {
      var t = e.target || {};
      var tag = (t.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (cmdModal && cmdModal.classList.contains('open')) closeCmd(); else openCmd();
        return;
      }
      if (e.key === '/' && !typing && !(cmdModal && cmdModal.classList.contains('open'))) {
        e.preventDefault();
        openCmd();
        return;
      }
      if (!cmdModal || !cmdModal.classList.contains('open')) return;

      if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); cmdIndex = Math.min(cmdRows.length - 1, cmdIndex + 1); paintActive(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIndex = Math.max(0, cmdIndex - 1); paintActive(); }
      else if (e.key === 'Enter') { e.preventDefault(); activateRow(); }
    });
  })();

  /* ============================================================
     COMPANY PROFILE / PROOF DOCUMENT LIGHTBOX
     ============================================================ */
  (function () {
    'use strict';
    var links = document.querySelectorAll('[data-proof]');
    if (!links.length) return;

    var box = document.createElement('div');
    box.className = 'proof-lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Document preview');
    box.innerHTML =
      '<button type="button" class="proof-lb-close" aria-label="Close preview">&times;</button>' +
      '<div class="proof-lb-stage"></div>' +
      '<a class="proof-lb-open" href="#" target="_blank" rel="noopener">Open original in new tab ↗</a>';
    document.body.appendChild(box);

    var stage = box.querySelector('.proof-lb-stage');
    var img = null;
    var openLink = box.querySelector('.proof-lb-open');
    var closeBtn = box.querySelector('.proof-lb-close');
    var lastFocus = null;

    function close() {
      box.classList.remove('open');
      document.documentElement.classList.remove('proof-lb-on');
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    }
    function open(src, alt) {
      lastFocus = document.activeElement;
      if (!img) { img = document.createElement('img'); stage.appendChild(img); }
      img.src = src;
      img.alt = alt || 'Stride Pro Max factory document';
      openLink.href = src;
      box.classList.add('open');
      document.documentElement.classList.add('proof-lb-on');
      try { closeBtn.focus(); } catch (e) {}
    }

    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        var src = a.getAttribute('data-proof') || a.getAttribute('href');
        var im = a.querySelector('img');
        open(src, im ? im.alt : '');
      });
    });

    closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('open')) close();
    });
  })();
