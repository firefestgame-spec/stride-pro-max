  /* ============================================================
     STRIDE PRO MAX — live order tracking + cart bulk meter
     ============================================================ */
  (function () {
    'use strict';

    var $ = window.SPM.$;
    var $$ = window.SPM.$$;
    if (!$) return;

    /* ============================================================
       CART — bulk discount meter
       ============================================================ */
    var TIERS = [10, 25, 50];
    var PCT = { 10: 10, 25: 20, 50: 30 };
    var pieceEl = $('#cartPieces');
    var meter = $('#bulkMeter');

    function paintMeter() {
      if (!meter || !pieceEl) return;
      var qty = parseInt(pieceEl.textContent, 10) || 0;
      var msg = $('#bulkMsg');
      var num = $('#bulkNum');
      var fill = $('#bulkFill');
      if (!msg || !num || !fill) return;

      if (qty >= 50) {
        meter.classList.add('done');
        msg.textContent = '30% bulk discount unlocked';
        num.textContent = qty + ' pcs';
        fill.style.width = '100%';
        return;
      }

      var prev = 0;
      var next = TIERS[0];
      for (var i = 0; i < TIERS.length; i++) {
        if (qty >= TIERS[i]) {
          prev = TIERS[i];
          next = TIERS[i + 1] || TIERS[i];
        }
      }

      var need = next - qty;
      var span = next - prev;
      var pct = span > 0 ? ((qty - prev) / span) * 100 : 0;

      meter.classList.remove('done');
      msg.textContent = 'Add ' + need + ' more ' + (need === 1 ? 'piece' : 'pieces') + ' for ' + PCT[next] + '% off';
      num.textContent = qty + ' / ' + next;
      fill.style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
    }

    if (pieceEl) {
      if (window.MutationObserver) {
        new MutationObserver(paintMeter).observe(pieceEl, {
          childList: true, characterData: true, subtree: true
        });
      }
      paintMeter();
    }

    /* ============================================================
       ORDER TRACKING
       ============================================================ */
    var STEPS = [
      { key: 'new', label: 'Order received', note: 'We have your details and items.' },
      { key: 'confirmed', label: 'Confirmed', note: 'Stock, fabric and delivery time confirmed.' },
      { key: 'production', label: 'In production', note: 'Cutting, printing and stitching in our own unit.' },
      { key: 'shipped', label: 'Shipped', note: 'Handed to the courier with a tracking number.' },
      { key: 'delivered', label: 'Delivered', note: 'Delivered — wear it well.' }
    ];
    var LABEL = {
      new: 'Order received',
      confirmed: 'Confirmed',
      production: 'In production',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled'
    };

    var modal = $('#trModal');
    var form = $('#trForm');
    var input = $('#trInput');
    var out = $('#trOut');

    function localOrders() {
      try {
        var list = JSON.parse(localStorage.getItem('spm_orders_v1') || '[]');
        return Array.isArray(list) ? list : [];
      } catch (e) { return []; }
    }

    function localOrder(id) {
      var list = localOrders();
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    }

    function cleanId(v) {
      var s = String(v || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (!s) return '';
      if (s.indexOf('SPM-') !== 0 && /^\d/.test(s)) s = 'SPM-' + s;
      return s;
    }

    function openTrack(prefill) {
      if (!modal) return;
      if (out) out.innerHTML = '';
      if (input && prefill) input.value = prefill;
      modal.classList.add('open');
      setTimeout(function () {
        if (input) input.focus({ preventScroll: true });
      }, 80);
    }
    window.spmOpenTrack = openTrack;

    $$('[data-open-track]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        openTrack();
      });
    });

    function stepsHTML(status) {
      var idx = 0;
      for (var i = 0; i < STEPS.length; i++) if (STEPS[i].key === status) idx = i;
      if (status === 'cancelled') idx = -1;
      return STEPS.map(function (s, i) {
        var cls = status === 'cancelled' ? '' : i < idx ? 'done' : i === idx ? 'now' : '';
        return '<div class="tr-step ' + cls + '"><span class="tr-dot"></span><div>' +
          '<b>' + s.label + '</b><span>' + s.note + '</span></div></div>';
      }).join('');
    }

    function renderTrack(id, server) {
      if (!out) return;
      var local = localOrder(id);
      var status = (server && server.status) || 'new';
      var qty = (server && server.qty) || (local && local.qty) || 0;
      var when = (server && server.createdAt) || (local && local.date) || '';
      var dateTxt = '';
      if (when) {
        var d = new Date(when);
        if (!isNaN(d)) {
          dateTxt = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        } else {
          dateTxt = String(when);
        }
      }

      var pillCls = status === 'cancelled' ? 'tr-pill bad' : 'tr-pill';
      out.innerHTML =
        '<div class="tr-card">' +
          '<div class="tr-card-h">' +
            '<div><b>' + id + '</b><span>' + (dateTxt ? 'Placed ' + dateTxt + ' · ' : '') + qty + ' pcs</span></div>' +
            '<span class="' + pillCls + '">' + (LABEL[status] || status) + '</span>' +
          '</div>' +
          '<div class="tr-steps">' + stepsHTML(status) + '</div>' +
          '<p class="tr-note">' + (server
            ? 'Live status from our order dashboard. We also update you on WhatsApp at every step.'
            : 'This order is saved on this device but we have not received it on our dashboard yet — send it on WhatsApp from your receipt so production can start.') + '</p>' +
        '</div>';
    }

    function track(id) {
      if (!out) return;
      out.innerHTML = '<p class="tr-note">Checking order ' + id + '…</p>';
      var done = false;
      try {
        fetch('/api/track?id=' + encodeURIComponent(id), { cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            done = true;
            if (res && res.ok && res.order) renderTrack(id, res.order);
            else if (localOrder(id)) renderTrack(id, null);
            else notFound(id);
          })
          .catch(function () {
            if (done) return;
            if (localOrder(id)) renderTrack(id, null);
            else {
              out.innerHTML = '<p class="tr-bad">Tracking needs the live order server. Open the site from your business domain, or send this ID to us on WhatsApp and we will check it for you.</p>';
            }
          });
      } catch (e) {
        if (localOrder(id)) renderTrack(id, null);
        else out.innerHTML = '<p class="tr-bad">Could not check this order right now. Try again or message us on WhatsApp.</p>';
      }
    }

    function notFound(id) {
      out.innerHTML = '<p class="tr-bad">No order found for <b>' + id + '</b>. Check the ID on your receipt — or message us on WhatsApp with your name and we will find it.</p>';
    }

    function submitTrack() {
      if (!input) return;
      var id = cleanId(input.value);
      if (id.length < 6) {
        if (out) out.innerHTML = '<p class="tr-bad">That ID looks too short. Example: <b>SPM-261215-A4K</b>.</p>';
        return;
      }
      input.value = id;
      track(id);
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        submitTrack();
      });
    }
    if ($('#trackBtn')) {
      $('#trackBtn').addEventListener('click', function () { openTrack(); });
    }

    /* deep link: /?order=SPM-... */
    try {
      var params = new URLSearchParams(window.location.search);
      var deep = cleanId(params.get('order'));
      if (deep) {
        openTrack(deep);
        track(deep);
      }
    } catch (e) {}

    /* ============================================================
       RECEIPT — add a track shortcut
       ============================================================ */
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-track-order]');
      if (!btn) return;
      e.preventDefault();
      var id = btn.getAttribute('data-track-order');
      $$('.modal.open').forEach(function (m) { m.classList.remove('open'); });
      openTrack(id);
      track(id);
    });
  })();
