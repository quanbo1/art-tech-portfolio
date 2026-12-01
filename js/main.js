/* =========================================================
   ART & TECHNOLOGY — PORTFOLIO
   Lightweight motion: reveal / parallax / page transition
   ========================================================= */
(function () {
  'use strict';

  /* If this file failed to load, the inline fallback in <head> removes
     the `js` class so every section stays visible. Cancel it now. */
  if (window.__revealFallback) {
    clearTimeout(window.__revealFallback);
    window.__revealFallback = null;
  }

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- year ---------- */
  var year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = year;
  });

  /* ---------- loader ---------- */
  var markReady = function () { document.body.classList.add('is-ready'); };
  if (document.readyState === 'complete') {
    setTimeout(markReady, 240);
  } else {
    window.addEventListener('load', function () { setTimeout(markReady, 240); }, { once: true });
  }
  setTimeout(markReady, 2200);

  /* ---------- navigation hairline on scroll ---------- */
  var nav = document.querySelector('.nav');
  var updateNav = function () {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ---------- reveal on scroll ----------
     Viewport detection instead of IntersectionObserver: works in every
     browser and in headless / low-power environments that skip IO frames. */
  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll('.reveal, .reveal-img')
  );
  if (reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  } else {
    var pending = revealItems.slice();
    var scheduled = false;
    var checkReveal = function () {
      scheduled = false;
      var vh = window.innerHeight || 1;
      for (var i = pending.length - 1; i >= 0; i--) {
        var el = pending[i];
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.02 && rect.bottom > -40) {
          el.classList.add('in');
          pending.splice(i, 1);
        }
      }
    };
    var scheduleReveal = function () {
      if (!scheduled && pending.length) {
        scheduled = true;
        requestAnimationFrame(checkReveal);
      }
    };
    window.addEventListener('scroll', scheduleReveal, { passive: true });
    window.addEventListener('resize', scheduleReveal);
    requestAnimationFrame(function () { requestAnimationFrame(checkReveal); });
    window.setTimeout(checkReveal, 700);
  }

  /* ---------- gentle parallax ---------- */
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (layers.length && !reduceMotion) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight || 1;
      layers.forEach(function (layer) {
        var host = layer.parentElement;
        if (!host) return;
        var rect = host.getBoundingClientRect();
        if (rect.bottom < -180 || rect.top > vh + 180) return;
        var speed = parseFloat(layer.getAttribute('data-parallax')) || 0.08;
        var fromCenter = (rect.top + rect.height / 2 - vh / 2) / vh;
        var shift = Math.max(-64, Math.min(64, -fromCenter * speed * 240));
        layer.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
      });
      ticking = false;
    };
    var requestUpdate = function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  /* ---------- smooth internal page transition ---------- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a') : null;
    if (!link) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    var href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    if (/^(mailto:|tel:|https?:)/i.test(href)) {
      try { if (new URL(href, location.href).origin !== location.origin) return; }
      catch (err) { return; }
    }

    var url;
    try { url = new URL(href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (!/\.html?($|[?#])/i.test(url.pathname)) return;

    event.preventDefault();

    if (url.pathname === location.pathname && !url.hash) {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }

    document.body.classList.add('is-leaving');
    window.setTimeout(function () { window.location.href = url.href; }, 360);
  });

  window.addEventListener('pageshow', function () {
    document.body.classList.remove('is-leaving');
  });

  /* ---------- back to top ---------- */
  document.querySelectorAll('[data-to-top]').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();
