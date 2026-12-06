/* Board and Card — site.js
   IntersectionObservers for the running head, knife cut, diagram steps and Data circle;
   annotation keys; the circle loupe. No dependencies, no scroll listeners. */
(function () {
  'use strict';

  var d = document;
  var root = d.documentElement;
  var hasIO = 'IntersectionObserver' in window;
  var motionOK = root.classList.contains('motion-ok');
  var THETA = Math.atan2(3, 4); // the 3:4 frame's diagonal; used only as a design constant
  void THETA;

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* ---------- Running head ---------- */
  (function runningHead() {
    var front = $('#frontispiece');
    var label = $('.head__label');
    var folio = $('.head__folio');
    if (!hasIO || !front || !label) { root.classList.remove('head-off'); return; }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        root.classList.toggle('head-off', e.isIntersecting && e.intersectionRatio >= 0.5);
      });
    }, { threshold: [0, 0.5, 1] }).observe(front);

    var active = new Set();
    var items = $$('[data-label]');
    function update() {
      var best = null;
      items.forEach(function (el) {
        if (active.has(el) && (!best || best.contains(el))) best = el;
      });
      if (!best) return;
      label.textContent = best.getAttribute('data-label');
      folio.textContent = best.getAttribute('data-folio') + ' / 07';
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) active.add(e.target); else active.delete(e.target);
      });
      update();
    }, { rootMargin: '-40% 0px -59% 0px' });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- 9.1 The knife cut ---------- */
  (function knife() {
    var plates = $$('.plate');
    if (!motionOK) return;
    var seen = new WeakSet();
    function finish(fig) {
      fig.classList.add('is-cut');
      fig.classList.remove('is-cutting');
    }
    function cut(fig) {
      var img = $('img', fig);
      var go = function () {
        fig.classList.add('is-cutting');
        var done = false;
        var end = function () { if (!done) { done = true; finish(fig); } };
        img.addEventListener('animationend', end, { once: true });
        setTimeout(end, 1100);
      };
      if (img.complete && img.naturalWidth) go();
      else {
        img.addEventListener('load', go, { once: true });
        img.addEventListener('error', function () { finish(fig); }, { once: true });
      }
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var fig = e.target.closest('.plate');
        var visible = e.isIntersecting && e.intersectionRatio >= 0.35;
        if (!seen.has(fig)) {
          seen.add(fig);
          if (visible) { finish(fig); io.unobserve(e.target); }
          return;
        }
        if (visible) { io.unobserve(e.target); cut(fig); }
      });
    }, { threshold: [0, 0.35] });
    plates.forEach(function (fig) {
      io.observe($('.plate__media', fig));
    });
  })();

  /* ---------- 9.2 The collision diagram ---------- */
  (function diagram() {
    var fig = $('.diagram');
    if (!fig || !motionOK) return;
    var wide = window.matchMedia('(min-width: 900px)');
    var paras = $$('.essay p[data-step]');
    var io = null;

    function enable() {
      fig.setAttribute('data-step', '1');
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var step = e.target.getAttribute('data-step');
          if (e.isIntersecting) {
            fig.setAttribute('data-step', step);
          } else if (e.target === paras[0] && e.boundingClientRect.top > 0) {
            fig.setAttribute('data-step', '1'); // scrolled back above paragraph 1
          } else if (e.target === paras[1] && e.boundingClientRect.top > 0 && fig.getAttribute('data-step') === '3') {
            fig.setAttribute('data-step', '2');
          }
        });
      }, { rootMargin: '-50% 0px -50% 0px' });
      paras.forEach(function (p) { io.observe(p); });
      // Deep link below the essay: show the end state.
      var r = paras[paras.length - 1].getBoundingClientRect();
      if (r.top < window.innerHeight / 2) fig.setAttribute('data-step', '3');
    }
    function disable() {
      if (io) { io.disconnect(); io = null; }
      fig.removeAttribute('data-step');
    }
    function sync() { if (wide.matches) enable(); else disable(); }
    sync();
    if (wide.addEventListener) wide.addEventListener('change', function () { disable(); sync(); });
  })();

  /* ---------- Annotation keys ---------- */
  (function keys() {
    $$('.key button').forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    // Inner hairline of the double ring sits exactly 1 CSS px inside the outer one.
    var medias = $$('.plate__media, .diagram');
    function fit(m) {
      var w = m.clientWidth;
      if (!w) return;
      if (m.classList.contains('diagram')) { m.style.setProperty('--sw', (11 / w).toFixed(5)); return; }
      var s = 1500 / w;
      m.style.setProperty('--sw', s.toFixed(4));
      $$('.mk-i', m).forEach(function (c) {
        c.setAttribute('r', (parseFloat(c.getAttribute('data-r')) - s).toFixed(2));
      });
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target); }); });
      medias.forEach(function (m) { ro.observe(m); });
    } else medias.forEach(fit);
  })();

  /* ---------- 9.4 The cut floor plate ---------- */
  (function dataCircle() {
    var sec = $('#data');
    if (!sec || !motionOK) return;
    var first = true;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var visible = e.isIntersecting && e.intersectionRatio >= 0.35;
        if (first) {
          first = false;
          if (visible) { sec.classList.add('is-open', 'is-instant'); io.disconnect(); }
          return;
        }
        if (visible) { sec.classList.add('is-open'); io.disconnect(); }
      });
    }, { threshold: [0, 0.35] });
    io.observe(sec);
  })();

  /* ---------- 9.3 The circle loupe ---------- */
  (function viewer() {
    var dlg = $('.viewer');
    var links = $$('.sheet a[data-plate]');
    if (!dlg || typeof dlg.showModal !== 'function' || !links.length) return;

    var frame = $('.viewer__frame', dlg);
    var img = $('img', frame);
    var loupe = $('.loupe', dlg);
    var live = $('#loupe-live', dlg);
    var cap = $('.viewer__cap', dlg);
    var capVis = $('.viewer__capvis', dlg);
    var btns = $$('[data-plate]', $('.viewer__bar', dlg));
    var views = { 1: 'From above', 2: 'From above', 3: 'From above', 4: 'At eye level' };
    var useSet = window.CSS && CSS.supports && CSS.supports('background-image', 'image-set(url("a.webp") type("image/webp"))');

    var state = { n: 1, u: 0.5, v: 0.5, lift: 0, trigger: null };
    var lastRegion = '', lastSaid = 0, sayTimer = 0;

    function radius() { return loupe.offsetWidth / 2 || 120; }

    function region() {
      var cols = ['left', 'center', 'right'], rows = ['upper', 'middle', 'lower'];
      var c = cols[Math.min(2, Math.floor(state.u * 3))];
      var r = rows[Math.min(2, Math.floor(state.v * 3))];
      if (r === 'middle' && c === 'center') return 'center';
      if (r === 'middle') return 'middle ' + c;
      return r + ' ' + c;
    }
    function announce(force) {
      var text = 'Plate ' + state.n + ', ' + region();
      if (!force && text === lastRegion) return;
      lastRegion = text;
      clearTimeout(sayTimer);
      var wait = Math.max(0, lastSaid + 500 - Date.now());
      sayTimer = setTimeout(function () { live.textContent = lastRegion; lastSaid = Date.now(); }, wait);
    }
    function render() {
      var W = frame.clientWidth, H = frame.clientHeight, R = radius();
      var x = state.u * W, y = state.v * H;
      loupe.style.transform = 'translate(' + (x - R).toFixed(1) + 'px,' + (y - R - state.lift).toFixed(1) + 'px)';
      loupe.style.backgroundPosition = (R - state.u * 1500).toFixed(1) + 'px ' + (R - state.v * 2000).toFixed(1) + 'px';
      announce(false);
    }
    function setPlate(n) {
      state.n = n;
      var base = 'assets/img/view-0' + n;
      img.src = base + '-sm.webp';
      img.alt = 'Plate ' + n + ', as taken';
      loupe.style.backgroundImage = 'url("' + base + '.jpg")';
      if (useSet) loupe.style.backgroundImage = 'image-set(url("' + base + '.webp") type("image/webp"), url("' + base + '.jpg") type("image/jpeg"))';
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-plate') === n)); });
      frame.setAttribute('aria-label', 'Plate ' + n + ', ' + views[n].toLowerCase());
      cap.textContent = capVis.textContent = 'Plate ' + n + '. ' + views[n] + '.';
      render();
      announce(true);
    }
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function fromEvent(e) {
      var r = frame.getBoundingClientRect();
      state.u = clamp((e.clientX - r.left) / r.width);
      state.v = clamp((e.clientY - r.top) / r.height);
      state.lift = e.pointerType === 'touch' ? 140 : 0;
      render();
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        state.trigger = a;
        state.u = 0.5; state.v = 0.5; state.lift = 0;
        dlg.showModal();
        setPlate(+a.getAttribute('data-plate'));
        frame.focus();
        requestAnimationFrame(render);
      });
    });
    btns.forEach(function (b) {
      b.addEventListener('click', function () { setPlate(+b.getAttribute('data-plate')); });
    });
    $('.viewer__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () {
      if (state.trigger) state.trigger.focus();
    });

    frame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' && !frame.hasPointerCapture(e.pointerId)) return;
      fromEvent(e);
    });
    frame.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') { frame.setPointerCapture(e.pointerId); fromEvent(e); }
    });
    frame.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'touch') { state.lift = 0; render(); }
    });
    frame.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 96 : 24;
      var du = step / frame.clientWidth, dv = step / frame.clientHeight;
      switch (e.key) {
        case 'ArrowLeft': state.u = clamp(state.u - du); break;
        case 'ArrowRight': state.u = clamp(state.u + du); break;
        case 'ArrowUp': state.v = clamp(state.v - dv); break;
        case 'ArrowDown': state.v = clamp(state.v + dv); break;
        case 'Home': state.u = 0.5; state.v = 0.5; break;
        default: return;
      }
      e.preventDefault();
      state.lift = 0;
      render();
    });
    window.addEventListener('resize', function () { if (dlg.open) render(); });
  })();
})();
