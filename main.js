/* BCPCH · Concept 3 · INAUL — interactions
   Content is fully readable without JS. html.js = enhancements; html.motion = GSAP motion
   (only when GSAP loaded and the visitor has not asked for reduced motion). */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGSAP && !reduced;
  if (motion) html.classList.add('motion');
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ray angles: eight rays, offset 22.5° so none sits flat on the horizontal
  var ANG = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return -90 + 22.5 + k * 45; });
  function polar(r, deg) { var a = deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
  function rayPath(r0, r1, a, w) {
    var p = [polar(r0, a - w), polar(r0 + (r1 - r0) * 0.3, a - w * 0.78), polar(r1, a), polar(r0 + (r1 - r0) * 0.3, a + w * 0.78), polar(r0, a + w)];
    return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z';
  }
  var WAYS = [
    ['#C42A6B', '#6B3FA0', '#FFCE09'], ['#FFCE09', '#C42A6B', '#1b1016'], ['#009764', '#FFCE09', '#6B3FA0'], ['#7D3B4A', '#E0662E', '#F4DC8F'],
    ['#6B3FA0', '#C42A6B', '#009764'], ['#E0662E', '#7D3B4A', '#FFCE09'], ['#025029', '#009764', '#F4DC8F'], ['#C42A6B', '#FFCE09', '#7D3B4A']
  ];

  /* ---------- The sun of eight rays ---------- */
  function buildSun() {
    var svg = $('.sun__rays'); if (!svg) return;
    var defs = el('defs', {}, svg);
    ANG.forEach(function (a, k) {
      var w = WAYS[k];
      var pt = el('pattern', { id: 'plaid' + k, width: 36, height: 36, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(' + (a + 90) + ')' }, defs);
      el('rect', { width: 36, height: 36, fill: w[0] }, pt);
      el('rect', { x: 22, width: 6, height: 36, fill: w[1], opacity: .85 }, pt);
      el('rect', { x: 30, width: 2, height: 36, fill: w[2] }, pt);
      el('rect', { y: 22, width: 36, height: 6, fill: w[1], opacity: .6 }, pt);
      el('rect', { y: 30, width: 36, height: 2, fill: w[2], opacity: .8 }, pt);
    });
    el('circle', { r: 470, fill: 'none', stroke: 'rgba(255,206,9,.18)', 'stroke-width': 1.5, 'stroke-dasharray': '2 10', class: 'sun-ring' }, svg);
    el('circle', { r: 190, fill: 'none', stroke: 'rgba(255,206,9,.35)', 'stroke-width': 2 }, svg);
    var g = el('g', { class: 'rays-g' }, svg);
    ANG.forEach(function (a, k) {
      var rg = el('g', { class: 'ray', 'data-ray': k, style: '--i:' + k }, g);
      var d = rayPath(196, 400, a, 15);
      el('path', { d: d, fill: 'url(#plaid' + k + ')' }, rg);
      el('path', { d: d, class: 'ray-outline' }, rg);
    });
    var sun = $('.sun');
    var r = window.innerWidth < 900 ? 40 : 43;
    $$('.sun__list li').forEach(function (li, k) {
      li.style.setProperty('--a', (ANG[k] + 90) + 'deg');
      li.style.setProperty('--r', 'calc(' + r + '% * 1)');
    });
    function setR() {
      var rr = window.innerWidth < 900 ? 41 : 44;
      $$('.sun__list li').forEach(function (li) { li.style.setProperty('--r', (sun.clientWidth * rr / 100) + 'px'); });
    }
    setR(); window.addEventListener('resize', setR);
    $$('.sun__list a').forEach(function (a) {
      var k = a.getAttribute('data-ray'), ray = svg.querySelector('.ray[data-ray="' + k + '"]');
      function on() { sun.classList.add('is-hovering'); ray.classList.add('is-hot'); a.classList.add('is-hot'); }
      function off() { sun.classList.remove('is-hovering'); ray.classList.remove('is-hot'); a.classList.remove('is-hot'); }
      a.addEventListener('mouseenter', on); a.addEventListener('mouseleave', off);
      a.addEventListener('focus', on); a.addEventListener('blur', off);
    });
  }

  function buildMiniSun() {
    var svg = $('.mini-sun'); if (!svg) return;
    ANG.forEach(function (a, k) { el('path', { d: rayPath(16, 47, a, 15), class: 'mr', 'data-k': k }, svg); });
    el('circle', { r: 11 }, svg);
  }
  function buildLoaderRays() {
    var svg = $('.loader__rays'); if (!svg) return;
    ANG.forEach(function (a, k) {
      el('path', { d: rayPath(60, 98, a, 14), fill: 'none', stroke: WAYS[k][0], 'stroke-width': 3, class: 'lr', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, svg);
    });
  }
  buildSun(); buildMiniSun(); buildLoaderRays();

  /* ---------- Year + Cotabato City clock ---------- */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  var clockEl = $('[data-clock]');
  function tickClock() {
    try {
      clockEl.textContent = new Intl.DateTimeFormat('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Manila' }).format(new Date());
    } catch (e) { clockEl.textContent = ''; }
  }
  if (clockEl) { tickClock(); setInterval(tickClock, 1000); }

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.bcpchLenis = lenis; // handy for QA / debugging
  }
  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------- Menu ---------- */
  var menu = $('#menu'), menuBtn = $('.menu-btn');
  function openMenu() {
    menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    var f = $('a', menu); if (f) f.focus(); // focus first: GSAP's autoAlpha would make the links unfocusable
    if (motion) gsap.fromTo('.menu__list li', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .6, ease: 'expo.out' });
  }
  function closeMenu(noFocus) {
    menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    if (!noFocus) menuBtn.focus();
  }
  menuBtn.addEventListener('click', function () { if (menu.hidden) openMenu(); else closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) closeMenu();
    if (e.key === 'Tab' && !menu.hidden) { // keep focus in the dialog + the toggle
      var f = [menuBtn].concat($$('a', menu)), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- In-page anchors ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = document.getElementById(id.slice(1)); if (!t) return;
      e.preventDefault();
      if (!menu.hidden) closeMenu(true);
      goTo(t);
      t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Header state + mini-sun progress ---------- */
  var hdr = $('#hdr');
  function onScrollHdr() { hdr.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
  var minis = $$('.mini-sun .mr');
  var raySecs = $$('[data-ray-section]');
  function setRay(k) {
    minis.forEach(function (p, i) { p.classList.toggle('is-on', i < k); p.classList.toggle('is-here', i === k); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) setRay(+e.target.getAttribute('data-ray-section')); });
    }, { rootMargin: '-48% 0px -48% 0px' });
    raySecs.forEach(function (s) { io.observe(s); });
    var heroIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting) setRay(-1); }, { rootMargin: '-48% 0px -48% 0px' });
    heroIO.observe($('#about'));
  }

  /* ---------- Commissioners: a warp of portrait threads ---------- */
  var strands = $$('.strand');
  function openStrand(s) {
    strands.forEach(function (o) {
      var on = o === s; o.classList.toggle('is-open', on);
      $('.strand__btn', o).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  strands.forEach(function (s) {
    var b = $('.strand__btn', s);
    b.addEventListener('click', function () { openStrand(s); });
    b.addEventListener('focus', function () { if (window.innerWidth > 900) openStrand(s); });
    if (finePointer) s.addEventListener('mouseenter', function () { if (window.innerWidth > 900) openStrand(s); });
  });

  /* ---------- GAMABA plates: tilt + flip ---------- */
  $$('.plate').forEach(function (p) {
    var card = $('.plate__card', p), btn = $('.plate__flip', p);
    if (!card || !btn) return;
    btn.addEventListener('click', function () {
      var on = !p.classList.contains('is-flipped');
      p.classList.toggle('is-flipped', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (finePointer && !reduced) {
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        card.style.setProperty('--rx', (-py * 12).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (px * 16).toFixed(2) + 'deg');
        card.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
      });
      p.addEventListener('pointerleave', function () { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
  });

  /* ---------- Weaving tabs with a thread-by-thread reveal ---------- */
  var tabs = $$('.loomtabs__list [role="tab"]');
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  panels.forEach(function (p, i) { if (i) p.hidden = true; });
  function stripeIn(img) {
    if (!motion || !img) return;
    if (!img.complete) { img.loading = 'eager'; img.style.clipPath = 'inset(100% 0 0 0)'; img.addEventListener('load', function () { stripeIn(img); }, { once: true }); return; }
    var o = { p: 0 }, n = window.innerWidth < 700 ? 9 : 16;
    gsap.to(o, {
      p: 1, duration: 1.2, ease: 'power3.inOut',
      onUpdate: function () {
        var pts = ['0% 100%'];
        for (var i = 0; i < n; i++) {
          var h = clamp(o.p * 1.7 - (i % 2 ? (n - i) : i) / n * 0.7, 0, 1) * 100;
          var x0 = (i / n * 100).toFixed(2), x1 = ((i + 1) / n * 100).toFixed(2), top = (100 - h).toFixed(2);
          pts.push(x0 + '% 100%', x0 + '% ' + top + '%', x1 + '% ' + top + '%', x1 + '% 100%');
        }
        pts.push('100% 100%');
        img.style.clipPath = 'polygon(' + pts.join(',') + ')';
      },
      onComplete: function () { img.style.clipPath = ''; }
    });
    gsap.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
  }
  function selectTab(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) tabs[i].focus();
    var p = panels[i];
    stripeIn($('.piece__tex img', p));
    if (motion) gsap.fromTo($$('.piece__body > *, .piece__photo', p), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .06, duration: .7, ease: 'expo.out', delay: .15 });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') selectTab(i); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, k = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = (i + 1) % n;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = (i - 1 + n) % n;
      if (e.key === 'Home') k = 0; if (e.key === 'End') k = n - 1;
      if (k !== null) { e.preventDefault(); selectTab(k, true); }
    });
  });

  /* ---------- Peoples constellation ---------- */
  (function () {
    var field = $('.constellation__field'); if (!field) return;
    var svg = $('.constellation__lines'), lis = $$('.constellation__nodes li'), btns = lis.map(function (l) { return $('button', l); });
    var card = $('.constellation__card'), cImg = $('.cc__media img', card), cName = $('.cc__name', card), cGroup = $('.cc__group', card);
    var ring = [], inner = [], base = [];
    lis.forEach(function (l, i) { (l.getAttribute('data-g') === 'i' ? ring : inner).push(i); });
    function layout() {
      var mob = field.clientWidth < 640;
      var rx = mob ? 37 : 40, ry = mob ? 44 : 39, ir = 17;
      ring.forEach(function (idx, k) { var a = (-90 + k * 360 / ring.length) * Math.PI / 180, f = mob && k % 2 ? .86 : 1; base[idx] = [50 + rx * f * Math.cos(a), 50 + ry * f * Math.sin(a)]; }); // phones: alternate radii so long labels do not collide
      var col = [30, 40, 60, 70];
      inner.forEach(function (idx, k) { var a = (-45 + k * 90) * Math.PI / 180; base[idx] = mob ? [50, col[k]] : [50 + ir * Math.cos(a), 50 + ir * Math.sin(a) * 1.35]; });
    }
    layout();
    // threads: ring loop, ring→hub, inner loop, inner→hub, inner→nearest ring nodes
    var edges = [];
    ring.forEach(function (a, k) { edges.push([a, ring[(k + 1) % ring.length]]); edges.push([a, -1, 'hub']); });
    inner.forEach(function (a, k) { edges.push([a, inner[(k + 1) % inner.length]]); edges.push([a, -1, 'hub']); });
    inner.forEach(function (a) {
      var d = ring.map(function (b) { var dx = base[a][0] - base[b][0], dy = base[a][1] - base[b][1]; return [dx * dx + dy * dy, b]; }).sort(function (p, q) { return p[0] - q[0]; });
      edges.push([a, d[0][1]]); edges.push([a, d[1][1]]); edges.push([a, d[2][1]]);
    });
    var lines = edges.map(function (e) { return el('line', { class: e[2] === 'hub' ? 'is-hub' : '' }, svg); });
    var pos = base.map(function (b) { return b.slice(); });
    var t = 0, active = 1, running = false, halfW = [];
    function measure() { halfW = lis.map(function (l) { return l.offsetWidth / 2 + 6; }); }
    function place() {
      var W = field.clientWidth, H = field.clientHeight;
      lis.forEach(function (l, i) {
        var amp = motion ? 0.9 : 0;
        var x = base[i][0] + Math.sin(t * .6 + i * 1.7) * amp, y = base[i][1] + Math.cos(t * .5 + i * 2.3) * amp;
        var minX = halfW[i] / W * 100; x = clamp(x, minX, 100 - minX); y = clamp(y, 5, 95);
        pos[i][0] = x; pos[i][1] = y;
        l.style.setProperty('--x', x + '%'); l.style.setProperty('--y', y + '%');
      });
      edges.forEach(function (e, k) {
        var a = pos[e[0]], b = e[1] < 0 ? [50, 50] : pos[e[1]], ln = lines[k];
        ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]); ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]);
        ln.classList.toggle('is-hot', e[0] === active || e[1] === active);
      });
    }
    function loop() { if (!running) return; t += 0.016; place(); requestAnimationFrame(loop); }
    function select(i) {
      active = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      var b = btns[i], img = b.getAttribute('data-img');
      cName.textContent = b.getAttribute('data-name');
      cGroup.textContent = b.getAttribute('data-group');
      if (img) { cImg.src = 'img/peoples/' + img; cImg.alt = b.getAttribute('data-alt') || ''; card.classList.remove('no-photo'); }
      else { cImg.alt = ''; card.classList.add('no-photo'); }
      if (motion) gsap.fromTo([cName, cGroup], { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .05, ease: 'expo.out' });
      place();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i); });
      if (finePointer) b.addEventListener('mouseenter', function () { select(i); });
    });
    measure(); place(); select(1);
    window.addEventListener('resize', function () { layout(); measure(); place(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); place(); });
    if (motion && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var v = en[0].isIntersecting && !document.hidden;
        if (v && !running) { running = true; requestAnimationFrame(loop); } else if (!v) running = false;
      }).observe(field);
    }
  })();

  /* ---------- Provinces: accordion of five ---------- */
  var provs = $$('.prov__item');
  function openProv(p) {
    provs.forEach(function (o) { var on = o === p; o.classList.toggle('is-open', on); $('.prov__btn', o).setAttribute('aria-expanded', on ? 'true' : 'false'); });
  }
  provs.forEach(function (p) {
    $('.prov__btn', p).addEventListener('click', function () { openProv(p); });
    if (finePointer) p.addEventListener('mouseenter', function () { if (window.innerWidth > 1000) openProv(p); });
  });

  /* ---------- Programs: accordion + floating preview ---------- */
  var rows = $$('.prog__row');
  rows.forEach(function (r) {
    var b = $('.prog__btn', r);
    b.addEventListener('click', function () {
      var on = !r.classList.contains('is-open');
      rows.forEach(function (o) { o.classList.remove('is-open'); $('.prog__btn', o).setAttribute('aria-expanded', 'false'); });
      r.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on && motion) gsap.from($('.prog__body', r), { autoAlpha: 0, y: 20, duration: .6, ease: 'expo.out' });
      if (on) hideFloat();
      ScrollTrigger && motion && ScrollTrigger.refresh();
    });
  });
  var floatEl = $('.prog__float'), floatImg = floatEl && $('img', floatEl), qx, qy, showing = false;
  function hideFloat() { if (motion && showing) { showing = false; gsap.to(floatEl, { autoAlpha: 0, scale: .6, duration: .35 }); } }
  if (motion && finePointer && floatEl) {
    qx = gsap.quickTo(floatEl, 'x', { duration: .6, ease: 'power3' });
    qy = gsap.quickTo(floatEl, 'y', { duration: .6, ease: 'power3' });
    $('.prog').addEventListener('pointermove', function (e) { qx(e.clientX + 40); qy(e.clientY); });
    rows.forEach(function (r) {
      $('.prog__btn', r).addEventListener('mouseenter', function (e) {
        if (r.classList.contains('is-open')) return;
        floatImg.src = r.getAttribute('data-img');
        gsap.set(floatEl, { x: e.clientX + 40, y: e.clientY });
        showing = true; gsap.to(floatEl, { autoAlpha: 1, scale: 1, rotate: (Math.random() * 8 - 4), duration: .5, ease: 'expo.out' });
      });
      $('.prog__btn', r).addEventListener('mouseleave', hideFloat);
    });
  }

  /* ---------- Partner marquee: duplicate for a seamless loop ---------- */
  if (motion) {
    var track = $('.marquee__track');
    $$('li', track).forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      $$('a', c).forEach(function (a) { a.tabIndex = -1; });
      $$('img', c).forEach(function (i) { i.alt = ''; });
      track.appendChild(c);
    });
  }

  /* ==========================================================================
     MOTION
     ========================================================================== */
  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);
  var hasSplit = !!window.SplitText;
  if (hasSplit) gsap.registerPlugin(SplitText);

  /* ---------- Loom ---------- */
  var loom = null, hero = $('.hero');
  try { loom = new window.InaulLoom($('#loom')); hero.classList.add('has-loom'); } catch (e) { loom = null; }
  var state = { weave: 0, part: 0, drop: 0 };
  function pushLoom() { if (loom) { loom.weave = state.weave; loom.part = state.part; loom.drop = state.drop; if (!loom.running) loom.draw(); } }

  var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  var timeout = new Promise(function (r) { setTimeout(r, 1800); });
  Promise.race([ready, timeout]).then(init);

  function init() {
    /* loader */
    var pct = { v: 0 }, pctEl = $('.loader__pct');
    var ltl = gsap.timeline();
    ltl.to('.loader__rays .lr', { strokeDashoffset: 0, duration: .9, stagger: .06, ease: 'power2.inOut' }, 0)
      .to(pct, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: function () { pctEl.textContent = Math.round(pct.v); } }, 0)
      .to('.loader__sun', { rotate: 45, scale: .9, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to('.loader', { yPercent: -100, duration: .9, ease: 'expo.inOut' }, 1.25)
      .set('.loader', { display: 'none' });

    /* hero intro */
    var words = $$('.hero__words .w');
    var chars = [];
    if (hasSplit) {
      words.forEach(function (w) { var st = new SplitText(w, { type: 'chars', charsClass: 'ch' }); chars = chars.concat(st.chars); });
      $('.hero__words').classList.add('is-split'); // CSS masks each word, with room for descenders
    }
    var itl = gsap.timeline({ delay: 1.3 });
    itl.to(state, { drop: 1, duration: 2.4, ease: 'power2.out', onUpdate: pushLoom }, 0)
      .from(chars.length ? chars : words, { yPercent: 110, duration: 1.1, stagger: .025, ease: 'expo.out' }, .2)
      .from('.hero__agency, .hero__lede', { y: 20, autoAlpha: 0, duration: .9, stagger: .1, ease: 'expo.out' }, .6);
    if (loom) loom.start();

    /* hero scroll: weave → chapters → curtain parts → the people */
    gsap.set('.hero__reveal', { autoAlpha: 0 });
    var htl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=330%', pin: true, scrub: .7, anticipatePin: 1 }
    });
    htl.to(state, { weave: 1, duration: 6, ease: 'none', onUpdate: pushLoom }, 0)
      .to('.hero__copy', { autoAlpha: 0, y: -80, duration: 1.2, ease: 'power2.in' }, .3)
      .fromTo('.hero__hint', { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, immediateRender: false }, .2)
      .fromTo('.hero__chapter--2', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .8 }, 1.8)
      .to('.hero__chapter--2', { autoAlpha: 0, y: -50, duration: .6 }, 3.3)
      .fromTo('.hero__chapter--3', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .8 }, 3.9)
      .to('.hero__chapter--3', { autoAlpha: 0, y: -50, duration: .6 }, 5.5)
      .fromTo('.hero__stage', { '--veil': 1 }, { '--veil': 0, duration: 1.4, ease: 'none', immediateRender: false }, 6.2)
      .set('.hero__reveal', { autoAlpha: 1 }, 5.95)
      .to(state, { part: 1, duration: 2.8, ease: 'none', onUpdate: pushLoom }, 6.1)
      .fromTo('.reveal__faces figure', { scale: 1.25, y: 40 }, { scale: 1, y: 0, duration: 3, stagger: { each: .08, from: 'center' }, ease: 'power2.out' }, 6)
      .fromTo('.reveal__faces figcaption', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .8, stagger: { each: .06, from: 'center' } }, 7.2)
      .fromTo('.reveal__copy', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1 }, 7.6)
      .fromTo('.hero__meter span', { scaleX: 0 }, { scaleX: 1, duration: 10, ease: 'none' }, 0)
      .to({}, { duration: .6 });

    /* GAMABA: horizontal treasury with coverflow (desktop) */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (min-height: 620px)', function () {
      var sec = $('.treasury'), plates = $('.plates'), cards = $$('.plate__card');
      sec.classList.add('is-horizontal');
      function dist() { return Math.max(0, plates.scrollWidth - window.innerWidth); }
      function cover() {
        var vw = window.innerWidth;
        cards.forEach(function (c) {
          var r = c.getBoundingClientRect(), off = (r.left + r.width / 2 - vw / 2) / vw;
          c.style.setProperty('--cy', clamp(-off * 34, -28, 28).toFixed(2) + 'deg');
        });
      }
      var tw = gsap.to(plates, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, pin: '.treasury__pin', scrub: .8, invalidateOnRefresh: true, onUpdate: cover, onRefresh: cover }
      });
      cover();
      return function () { sec.classList.remove('is-horizontal'); cards.forEach(function (c) { c.style.removeProperty('--cy'); }); tw.kill(); };
    });
    mm.add('(max-width: 999px), (max-height: 619px)', function () {
      gsap.utils.toArray('.plate').forEach(function (p) {
        gsap.from(p, { y: 60, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 88%' } });
      });
    });

    /* about: words light up as you read */
    var stmt = $('.about__statement');
    if (hasSplit && stmt) {
      var sw = new SplitText(stmt, { type: 'words', wordsClass: 'word' });
      gsap.to(sw.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: stmt, start: 'top 80%', end: 'bottom 40%', scrub: true } });
    } else if (stmt) { stmt.classList.add('no-split'); gsap.set(stmt.querySelectorAll('.word'), { opacity: 1 }); }

    /* generic reveals */
    var revealSel = ['.about__grid > *', '.vm', '.lineage li', '.stats li', '.sunsec__copy > *', '.sechead', '.people__more > *', '.hands__copy > *', '.provinces', '.prog__row', '.svc__card', '.nf', '.newslist li', '.contact__grid > *', '.visit > *'];
    revealSel.forEach(function (s) { $$(s).forEach(function (n) { n.setAttribute('data-reveal', ''); }); });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, stagger: .08, ease: 'expo.out', overwrite: true }); }
    });

    /* counters */
    $$('[data-count]').forEach(function (n) {
      var end = +n.getAttribute('data-count'), o = { v: 0 };
      ScrollTrigger.create({
        trigger: n, start: 'top 90%', once: true,
        onEnter: function () { gsap.to(o, { v: end, duration: end > 1000 ? 2.2 : 1.6, ease: 'power3.out', onUpdate: function () { n.textContent = Math.round(o.v).toLocaleString('en-US'); } }); }
      });
      n.textContent = '0';
    });

    /* the sun: rays burst in */
    ScrollTrigger.create({ trigger: '.sun', start: 'top 75%', once: true, onEnter: function () { $('.sun').classList.add('is-in'); } });
    gsap.from('.sun__list li', { autoAlpha: 0, duration: .8, stagger: .06, delay: .5, scrollTrigger: { trigger: '.sun', start: 'top 75%' } });
    gsap.from('.sun__seal', { rotate: -120, scale: .6, autoAlpha: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.sun', start: 'top 75%' } });
    gsap.to('.sun-ring', { rotate: 90, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: '.sunsec', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* chairperson */
    gsap.fromTo('.chair__main', { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.chair', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.chair__alt', { yPercent: 30 }, { yPercent: -20, ease: 'none', scrollTrigger: { trigger: '.chair', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.chair__name span', { yPercent: 100, autoAlpha: 0, duration: 1.2, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.chair__copy', start: 'top 70%' } });
    gsap.from('.chair__copy .facts div, .chair__copy .pill, .chair__copy .kicker', { y: 30, autoAlpha: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.chair__copy', start: 'top 60%' } });

    /* commissioners: the threads unweave into portraits */
    gsap.fromTo('.strand__thread', { scaleY: 1 }, { scaleY: 0, transformOrigin: '50% 100%', duration: 1.3, stagger: .1, ease: 'expo.inOut', scrollTrigger: { trigger: '.warp', start: 'top 78%' } });

    /* weaving: first texture reveal + hands parallax */
    ScrollTrigger.create({ trigger: '.weaving', start: 'top bottom', once: true, onEnter: function () { $$('.piece img').forEach(function (i) { i.loading = 'eager'; }); } });
    ScrollTrigger.create({ trigger: '.loomtabs', start: 'top 70%', once: true, onEnter: function () { stripeIn($('#pnl-inaul .piece__tex img')); } });
    [['.hands__f--a', -8], ['.hands__f--b', 12], ['.hands__f--c', -4]].forEach(function (p) {
      gsap.fromTo(p[0] + ' img', { yPercent: -p[1], scale: 1.18 }, { yPercent: p[1], scale: 1.18, ease: 'none', scrollTrigger: { trigger: '.hands', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* museum: walk the corridor */
    (function () {
      var frames = $$('.cframe'), D = 850, travel = frames.length * D - 650; // the walk ends facing the last frame
      var floor = $('.room--floor'), ceil = $('.room--ceil'), bar = $('.corridor__progress span');
      var conf = [];
      /* Keep the facts and the photos in separate lanes so a nearer photo never covers a fact:
         a shape that lies wholly on one side of the vanishing point stays on that side in perspective.
         Desktop: photos left/right of a clear centre column. Mobile: photos below, facts above. */
      function setup() {
        var vw = window.innerWidth, vh = window.innerHeight, mob = vw < 760, side = 0;
        frames.forEach(function (f, i) {
          var txt = f.classList.contains('cframe--text');
          var img = $('img', f), ar = img ? (+img.getAttribute('width') / +img.getAttribute('height')) : 1;
          var w = txt ? (mob ? Math.min(vw - 40, 340) : 460) : (mob ? vw * .7 : (ar < 1 ? 380 : 600));
          var x = 0, y = 0;
          if (txt) { y = mob ? -Math.min(vh * .2, 170) : -10; }
          else {
            side = side === -1 ? 1 : -1;
            if (mob) { x = side * vw * .1; y = (w / ar) / 2 + 40; }
            else { x = side * (w / 2 + 250); y = (i % 3 - 1) * 24; }
          }
          f.style.setProperty('--w', w + 'px');
          conf[i] = { z: -(i + 1) * D, x: x, y: y, txt: txt };
        });
      }
      function update(p) {
        var cam = p * travel;
        frames.forEach(function (f, i) {
          var c = conf[i], zz = c.z + cam, d = -zz;
          var op = clamp((4300 - d) / 1500, 0, 1) * (c.txt ? clamp((d - 150) / 450, 0, 1) : clamp((d + 250) / 450, 0, 1));
          f.style.opacity = op.toFixed(3);
          f.style.visibility = op < 0.01 ? 'hidden' : 'visible';
          f.style.transform = 'translate(-50%,-50%) translate3d(' + c.x + 'px,' + c.y + 'px,' + zz.toFixed(1) + 'px)';
        });
        if (floor) floor.style.backgroundPosition = '0 ' + (cam % 300) + 'px, ' + '0 0';
        if (ceil) ceil.style.backgroundPosition = '0 ' + (-(cam % 300)) + 'px, 0 0';
        if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        gsap.set('.corridor__title', { autoAlpha: clamp(1 - p * 8, 0, 1) });
      }
      setup(); update(0);
      ScrollTrigger.create({ trigger: '.museum', start: 'top bottom+=1200', once: true, onEnter: function () { $$('.cframe img').forEach(function (i) { i.loading = 'eager'; }); } });
      window.addEventListener('resize', function () { setup(); });
      ScrollTrigger.create({ trigger: '.corridor', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { update(s.progress); } });
    })();

    /* services: gazette bars grow */
    gsap.from('.bars__b', { scaleX: 0, duration: 1.4, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.bars', start: 'top 85%' } });

    /* footer wordmark */
    gsap.from('.ftr__mark', { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ftr', start: 'top 85%' } });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    html.classList.add('is-ready');
  }
})();
