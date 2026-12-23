/* BCPCH · Concept 3 · INAUL — the living loom (canvas 2D)
   Warp threads drop from the top, weft threads shoot across row by row (plain weave
   via dashed weft over solid warp), the cursor pushes the threads aside, and at the
   end the cloth parts like a curtain. Pure drawing: no text, aria-hidden canvas. */
(function () {
  'use strict';

  // Inaul plaid sequence (thread counts), sampled from the Maguindanao malong + seal colours.
  var C = { M: '#C42A6B', m: '#A81F57', P: '#6B3FA0', K: '#1b1016', O: '#E0662E', G: '#0b8a52', Y: '#FFCE09', R: '#8f1d3b', W: '#F4DC8F' };
  var BLOCKS = [['M', 9], ['m', 1], ['P', 2], ['K', 1], ['O', 2], ['G', 1], ['M', 1], ['P', 3], ['Y', 1], ['P', 3], ['M', 1], ['G', 1], ['O', 2], ['K', 1], ['P', 2], ['R', 2], ['W', 1], ['R', 2]];
  var SEQ = [];
  BLOCKS.forEach(function (b) { for (var i = 0; i < b[1]; i++) SEQ.push(C[b[0]]); });

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  var WEFT = SEQ.map(function (c) { return shade(c, 0.8); });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function Loom(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) throw new Error('no 2d');
    this.weave = 0; this.part = 0; this.drop = 0;
    this.m = { x: -9999, y: -9999, tx: -9999, ty: -9999, p: 0, tp: 0 };
    this.t = 0; this.running = false; this.last = 0;
    this._tick = this.tick.bind(this);
    this.resize();
    var self = this;
    window.addEventListener('resize', function () { self.resize(); if (!self.running) self.draw(); });
    window.addEventListener('pointermove', function (e) {
      if (!self.running || e.pointerType === 'touch') return;
      var r = self.c.getBoundingClientRect();
      self.m.tx = e.clientX - r.left; self.m.ty = e.clientY - r.top; self.m.tp = 1;
      if (self.m.x < -999) { self.m.x = self.m.tx; self.m.y = self.m.ty; }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { self.m.tp = 0; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) self.stop(); else if (self.visible) self.start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        self.visible = en[0].isIntersecting;
        if (self.visible && !document.hidden) self.start(); else self.stop();
      }).observe(canvas);
    } else { this.visible = true; }
  }

  Loom.prototype.resize = function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = this.c.clientWidth || window.innerWidth;
    this.H = this.c.clientHeight || window.innerHeight;
    this.c.width = Math.round(this.W * dpr); this.c.height = Math.round(this.H * dpr);
    this.dpr = dpr;
    this.s = this.W < 700 ? 9 : 12;
    this.nWarp = Math.ceil(this.W / this.s) + 1;
    this.nWeft = Math.ceil(this.H / this.s) + 1;
    this.R = this.W < 700 ? 90 : 150;
  };

  Loom.prototype.start = function () {
    if (this.running) return;
    this.running = true; this.last = performance.now();
    requestAnimationFrame(this._tick);
  };
  Loom.prototype.stop = function () { this.running = false; };

  Loom.prototype.tick = function (now) {
    if (!this.running) return;
    var dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    this.t += dt;
    var m = this.m;
    m.x += (m.tx - m.x) * 0.14; m.y += (m.ty - m.y) * 0.14;
    m.p += (m.tp - m.p) * 0.06;
    m.tp *= 0.985; // the push fades when the cursor rests
    this.draw();
    requestAnimationFrame(this._tick);
  };

  // cursor push: returns displacement for a point
  Loom.prototype.push = function (x, y, o) {
    var m = this.m, dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy, R = this.R;
    if (m.p < 0.01 || d2 > R * R * 4) { o.x = 0; o.y = 0; return o; }
    var d = Math.sqrt(d2) || 1, f = m.p * R * 0.32 * Math.exp(-d2 / (R * R));
    o.x = dx / d * f; o.y = dy / d * f; return o;
  };

  Loom.prototype.draw = function () {
    var ctx = this.ctx, W = this.W, H = this.H, s = this.s, t = this.t;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, part = easeInOut(clamp(this.part, 0, 1)), pOff = part * (W * 0.58);
    if (part >= 0.999) return;
    var loose = 1 - clamp(this.weave * 1.4, 0, 1); // threads relax as the cloth forms
    var o = { x: 0, y: 0 }, i, j, y, x, len, side, off;
    ctx.lineCap = 'butt';
    ctx.lineWidth = s * 0.84;

    // ---- warp (vertical)
    var stepY = 22;
    for (i = 0; i < this.nWarp; i++) {
      var x0 = i * s + s / 2;
      len = H * clamp(this.drop * 1.9 - (i / this.nWarp) * 0.9, 0, 1);
      if (len <= 0) continue;
      side = x0 < cx ? -1 : 1;
      var amp = 0.5 + loose * 3.2;
      ctx.strokeStyle = SEQ[i % SEQ.length];
      ctx.beginPath();
      for (y = 0; y <= len + stepY; y += stepY) {
        var yy = Math.min(y, len);
        off = side * pOff * (0.82 + 0.18 * Math.sin(yy / H * Math.PI));
        x = x0 + Math.sin(yy * 0.012 + t * 1.1 + i * 0.35) * amp * (yy / H + 0.2) + off;
        this.push(x, yy, o);
        if (y === 0) ctx.moveTo(x + o.x, yy + o.y); else ctx.lineTo(x + o.x, yy + o.y);
        if (yy === len) break;
      }
      ctx.stroke();
    }

    // ---- weft (horizontal, dashed = over/under)
    var rowsF = this.weave * (this.nWeft + 8), stepX = 24, shuttles = [];
    ctx.setLineDash([s, s]);
    for (j = 0; j < this.nWeft; j++) {
      var f = clamp((rowsF - j) / 8, 0, 1);
      if (f <= 0) break;
      var y0 = j * s + s / 2, fromLeft = (j % 2 === 0), wdt = W * f;
      var xs = fromLeft ? 0 : W - wdt, xe = fromLeft ? wdt : W;
      ctx.strokeStyle = WEFT[j % WEFT.length];
      var segs = [];
      if (xs < cx) segs.push([xs, Math.min(xe, cx), -1]);
      if (xe > cx) segs.push([Math.max(xs, cx), xe, 1]);
      for (var k = 0; k < segs.length; k++) {
        var a = segs[k][0], b = segs[k][1]; side = segs[k][2];
        if (b - a < 1) continue;
        off = side * pOff * (0.82 + 0.18 * Math.sin(y0 / H * Math.PI));
        ctx.lineDashOffset = a + (j % 2) * s;
        ctx.beginPath();
        for (x = a; ; x += stepX) {
          var xx = Math.min(x, b);
          var yv = y0 + Math.sin(xx * 0.01 + t * 0.9 + j * 0.5) * (0.3 + loose * 1.5);
          this.push(xx + off, yv, o);
          if (xx === a) ctx.moveTo(xx + off + o.x, yv + o.y); else ctx.lineTo(xx + off + o.x, yv + o.y);
          if (xx === b) break;
        }
        ctx.stroke();
      }
      if (f < 1) shuttles.push([fromLeft ? xe : xs, y0, fromLeft ? -1 : 1]);
    }
    ctx.setLineDash([]);

    // ---- shuttles: a golden glint at the leading edge of each row being woven
    for (j = 0; j < shuttles.length; j++) {
      var sh = shuttles[j], g = ctx.createRadialGradient(sh[0], sh[1], 0, sh[0], sh[1], s * 2.2);
      g.addColorStop(0, 'rgba(255,230,140,.75)'); g.addColorStop(1, 'rgba(255,206,9,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sh[0] - s * 2.2, sh[1] - s * 2.2, s * 4.4, s * 4.4);
    }

    // ---- curtain shading along the parting edges
    if (part > 0.002) {
      var lx = cx - pOff, rx = cx + pOff, sw = 80;
      var gl = ctx.createLinearGradient(lx - sw, 0, lx + 4, 0);
      gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.55)');
      ctx.fillStyle = gl; ctx.fillRect(lx - sw, 0, sw + 4, H);
      var gr = ctx.createLinearGradient(rx - 4, 0, rx + sw, 0);
      gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(rx - 4, 0, sw + 4, H);
    }
  };

  window.InaulLoom = Loom;
})();
