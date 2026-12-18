/* ============================================================
   STRIDE PRO MAX — APP CORE
   ============================================================ */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  window.SPM = { $: $, $$: $$, clamp: clamp };

  /* ---------------- SCROLL PROGRESS ---------------- */
  var progress = $('#progress');
  var header   = $('#header');
  var toTop    = $('#toTop');

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var y = window.pageYOffset || h.scrollTop;
    var p = max > 0 ? y / max : 0;
    if (progress) progress.style.width = (p * 100).toFixed(2) + '%';
    if (header) header.classList.toggle('scrolled', y > 24);
    if (toTop) toTop.classList.toggle('show', y > 620);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- CURRENCY ---------------- */
  var RATES = { PKR: 1, USD: 1 / 280, SAR: 1 / 74.7 };
  var currency = 'PKR';

  function money(el, cur) {
    var pkr = parseFloat(el.dataset.pkr);
    if (isNaN(pkr)) return el.textContent;
    if (cur === 'PKR') {
      el.textContent = 'Rs ' + Math.round(pkr).toLocaleString('en-US');
    } else if (cur === 'USD') {
      el.textContent = '$' + (el.dataset.usd || (pkr * RATES.USD).toFixed(2));
    } else {
      el.textContent = 'SAR ' + (el.dataset.sar || (pkr * RATES.SAR).toFixed(0));
    }
  }

  function setCurrency(cur) {
    currency = cur;
    try { localStorage.setItem('spm_cur', cur); } catch (e) {}
    $$('.cur-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.currency === cur);
    });
    $$('.money').forEach(function (el) { money(el, cur); });
    document.dispatchEvent(new CustomEvent('spm:currency', { detail: { currency: cur } }));
  }
  window.spmCurrentCurrency = function () { return currency; };
  window.spmRepaintMoney = function () { $$('.money').forEach(function (el) { money(el, currency); }); };

  try {
    var savedCur = localStorage.getItem('spm_cur');
    if (savedCur === 'USD' || savedCur === 'SAR') setCurrency(savedCur);
  } catch (e) {}

  $$('.cur-btn').forEach(function (b) {
    b.addEventListener('click', function () { setCurrency(b.dataset.currency); });
  });

  /* ---------------- REVEAL ---------------- */
  var revealObserver = null;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          revealObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  window.spmReveal = function (el) {
    if (!el) return;
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add('in');
  };

  /* ---------------- COUNTERS ---------------- */
  function runCount(el) {
    var target = parseFloat(el.dataset.target) || 0;
    var fmt = el.dataset.format;
    var dur = 1500;
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = clamp((ts - t0) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = target * eased;
      if (fmt === 'k') el.textContent = Math.round(v / 1000) + 'K';
      else el.textContent = Math.round(v).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
      else if (fmt === 'k') el.textContent = Math.round(target / 1000) + 'K';
      else el.textContent = Math.round(target).toLocaleString('en-US');
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var cObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          runCount(e.target);
          cObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    $$('.count').forEach(function (el) { cObserver.observe(el); });
  }

  /* ---------------- SPOTLIGHT CARDS ---------------- */
  $$('.cat, .step, .quote').forEach(function (card) {
    card.addEventListener('pointermove', function (ev) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 100) + '%');
    });
  });

  /* ---------------- 3D TILT ---------------- */
  $$('.pcard').forEach(function (card) {
    var media = $('.pshirt', card);
    card.addEventListener('pointermove', function (ev) {
      var r = card.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width - 0.5;
      var py = (ev.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'translateY(-6px) rotateX(' + (-py * 4).toFixed(2) + 'deg) rotateY(' + (px * 5).toFixed(2) + 'deg)';
      if (media) media.style.transform = 'translateX(' + (px * 10).toFixed(1) + 'px) translateY(' + (py * 8).toFixed(1) + 'px) scale(1.03)';
    });
    card.addEventListener('pointerleave', function () {
      card.style.transform = '';
      if (media) media.style.transform = '';
    });
  });

  /* ---------------- TOAST ---------------- */
  var toast = $('#toast');
  var toastText = $('#toastText');
  var toastTimer = null;

  window.spmToast = function (msg) {
    if (!toast) return;
    if (toastText) toastText.textContent = msg || 'Done';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  };

  /* ---------------- FAQ ---------------- */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    var a = $('.faq-a', item);
    if (!q || !a) return;
    if (item.classList.contains('open')) a.style.maxHeight = a.scrollHeight + 'px';
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      $$('.faq-item').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('open');
        var oa = $('.faq-a', other);
        if (oa) oa.style.maxHeight = '0px';
      });
      if (isOpen) {
        item.classList.remove('open');
        a.style.maxHeight = '0px';
      } else {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------------- FORMS ---------------- */
  var contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = contactForm.querySelector('button[type="submit"]');
      var data = new FormData(contactForm);
      var payload = {
        name: String(data.get('name') || '').trim(),
        phone: String(data.get('phone') || '').trim(),
        email: String(data.get('email') || '').trim(),
        quantity: String(data.get('quantity') || '').trim(),
        sport: String(data.get('sport') || '').trim(),
        details: String(data.get('details') || '').trim()
      };
      if (!payload.name || !payload.phone || !payload.details) {
        spmToast('Please add your name, phone and requirements.');
        return;
      }
      function openWhatsApp() {
        var msg = 'QUOTE REQUEST - Stride Pro Max\n' +
          'Name: ' + payload.name + '\nPhone: ' + payload.phone +
          (payload.email ? '\nEmail: ' + payload.email : '') +
          (payload.quantity ? '\nQuantity: ' + payload.quantity : '') +
          (payload.sport ? '\nSport / team: ' + payload.sport : '') +
          '\nDetails: ' + payload.details;
        try { window.open('https://wa.me/__WA_NUM__?text=' + encodeURIComponent(msg), '_blank'); } catch (err) {}
      }
      var oldLabel = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Request failed');
          contactForm.reset();
          spmToast('Thanks ' + payload.name.split(' ')[0] + ' - quote request received (' + res.id + '). We reply within 48h.');
        })
        .catch(function () {
          /* server unreachable (static preview) - hand the request to WhatsApp so it is not lost */
          openWhatsApp();
          spmToast('Opening WhatsApp so your request reaches us - or email __MAIL__.');
        })
        .then(function () {
          if (btn) { btn.disabled = false; btn.innerHTML = oldLabel; }
        });
    });
  }

  var newsForm = $('#newsForm');
  if (newsForm) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsForm.querySelector('input[type="email"]');
      var email = input ? input.value.trim() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        spmToast('Please enter a valid email address.');
        if (input) input.focus();
        return;
      }
      var btn = newsForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email })
      }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Request failed');
          newsForm.reset();
          spmToast(res.duplicate ? 'You are already on the list - thanks!' : 'You are on the list - welcome to the squad.');
        })
        .catch(function () {
          try {
            window.location.href = 'mailto:__MAIL__?subject=' + encodeURIComponent('Newsletter subscribe') +
              '&body=' + encodeURIComponent('Please add ' + email + ' to the Stride Pro Max list.');
          } catch (err) {}
          spmToast('Opening your email app to add ' + email + ' - or WhatsApp us.');
        })
        .then(function () { if (btn) btn.disabled = false; });
    });
  }

  /* ---------------- SMOOTH ANCHORS ---------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ---------------- MODAL HELPERS ---------------- */
  var modal = $('#pModal');
  window.spmOpenModal = function (html) {
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (html) {
      var media = $('#mMedia');
      if (media) media.innerHTML = html;
    }
  };
  window.spmCloseModal = function () {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target.dataset.close || e.target === modal) spmCloseModal();
    });
    var closeBtn = $('#mClose');
    if (closeBtn) closeBtn.addEventListener('click', spmCloseModal);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') spmCloseModal();
    });
  }

  /* ---------------- CART / WISHLIST ---------------- */
  var cartCount = 0;
  var wishCount = 0;
  var cartEl = $('#cartCount');
  var wishEl = $('#wishCount');

  function paintBadges() {
    if (wishEl) {
      wishEl.textContent = wishCount;
      wishEl.style.display = wishCount > 0 ? 'grid' : 'none';
    }
  }

  /* cart badge + drawer lives in the checkout module (app3) */
  window.spmCart = function () {};
  window.spmWish = function (n) {
    wishCount = Math.max(0, wishCount + (n === undefined ? 1 : n));
    paintBadges();
  };

  paintBadges();

  var cartBtn = $('#cartBtn');
  if (cartBtn) {
    cartBtn.addEventListener('click', function () {
      if (window.spmOpenCart) window.spmOpenCart();
    });
  }
  var wishBtn = $('#wishBtn');
  if (wishBtn) {
    wishBtn.addEventListener('click', function () {
      if (window.spmOpenWish) { window.spmOpenWish(); return; }
      spmToast(wishCount ? wishCount + ' saved design(s).' : 'No saved designs yet - tap the heart on a product.');
    });
  }

  /* ---------------- STUDIO SHOT TILES ---------------- */
  $$('.shot').forEach(function (shot) {
    shot.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.shot-add')) return;
      var f = shot.dataset.cat;
      var chip = f ? $('.chip[data-filter="' + f + '"]') : null;
      if (chip) chip.click();
      var cat = document.getElementById('catalog');
      if (cat) cat.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  $$('.shot-add').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (window.spmAddFromNode) window.spmAddFromNode(btn, 1);
    });
  });

  /* ---------------- CATALOG TILE ADD BUTTONS ---------------- */
  $$('.ccard-add').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (window.spmAddFromNode) window.spmAddFromNode(btn, 1);
    });
  });

  /* ---------------- MOBILE MENU + SCROLLSPY ---------------- */
  var navToggle = document.getElementById('navToggle');
  var mnav = document.getElementById('mnav');
  var mnavBack = document.getElementById('mnavBackdrop');

  function setMenu(open) {
    if (!mnav || !navToggle) return;
    mnav.classList.toggle('open', open);
    document.body.classList.toggle('mnav-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle) navToggle.addEventListener('click', function () {
    setMenu(!mnav.classList.contains('open'));
  });
  if (mnavBack) mnavBack.addEventListener('click', function () { setMenu(false); });
  if (mnav) $$('a', mnav).forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) setMenu(false);
  });

  var navMap = {};
  $$('.nav-links a').forEach(function (a) {
    var id = (a.getAttribute('href') || '').replace('#', '');
    if (id) navMap[id] = a;
  });
  var watch = $$('main > section[id]').filter(function (s) { return navMap[s.id]; });
  if (watch.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('.nav-links a').forEach(function (a) { a.classList.remove('active'); });
        var link = navMap[en.target.id];
        if (link) link.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    watch.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- INIT ---------------- */
  setCurrency('PKR');
  document.dispatchEvent(new CustomEvent('spm:ready'));
})();
