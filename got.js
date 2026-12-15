/* Game of Thrones theme: falling snow, dragon loop fade, Iron Throne, Dracarys */
(function () {
  "use strict";
  var doc = document, html = doc.documentElement, body = doc.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ember = false;

  function sprite(size, stops) {
    var c = doc.createElement("canvas"); c.width = c.height = size;
    var x = c.getContext("2d"), h = size / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return c;
  }
  var snowSprite = sprite(32, [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,.85)"], [1, "rgba(255,255,255,0)"]]);
  var emberSprite = sprite(32, [[0, "rgba(255,236,170,1)"], [0.35, "rgba(255,140,40,.85)"], [1, "rgba(255,60,0,0)"]]);
  var flameSprite = sprite(64, [[0, "rgba(255,250,215,1)"], [0.25, "rgba(255,196,80,.9)"], [0.55, "rgba(255,90,20,.55)"], [1, "rgba(120,10,0,0)"]]);

  /* ================= Falling snow ================= */
  (function () {
    var cv = doc.createElement("canvas"); cv.id = "got-snow"; cv.setAttribute("aria-hidden", "true");
    body.appendChild(cv);
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, flakes = [], mouseX = 0.5, wind = 0, windT = 0, running = false, last = 0;

    function make(anywhere) {
      var layer = Math.random();
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -12,
        r: 1.2 + layer * layer * 4.2, vy: 22 + layer * 70, vx: (Math.random() - 0.5) * 10,
        ph: Math.random() * 6.28, sw: 0.4 + Math.random() * 0.9, a: 0.35 + layer * 0.6
      };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var n = Math.round(Math.min(170, Math.max(60, W * H / 13000)));
      if (W < 700) n = Math.round(n * 0.55);
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min((t - last) / 1000, 0.05); last = t; windT += dt;
      var target = (Math.sin(windT * 0.35) * 0.5 + (mouseX - 0.5) * 1.4) * 38;
      wind += (target - wind) * Math.min(1, dt * 1.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var img = ember ? emberSprite : snowSprite;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += dt * f.sw;
        f.x += (f.vx + wind * (0.4 + f.r / 5) + Math.sin(f.ph) * 14) * dt;
        f.y += (ember ? -f.vy * 0.7 : f.vy) * dt;
        if (!ember && f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
        if (ember && f.y < -12) { f.y = H + 12; f.x = Math.random() * W; }
        if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
        var s = f.r * 2.6;
        ctx.globalAlpha = f.a;
        ctx.drawImage(img, f.x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    function start() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    function stop() { running = false; }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", function (e) { mouseX = e.clientX / Math.max(1, window.innerWidth); }, { passive: true });
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(); else start(); });
    start();
    window.__gotSnow = { ember: function (on) { ember = !!on; } };
  })();

  /* ================= Dragon loop: dip through night instead of a hard cut ================= */
  (function () {
    var v = doc.getElementById("silk-video-bg");
    if (!v) return;
    var fading = false;
    setInterval(function () {
      var d = v.duration;
      if (!d || isNaN(d)) return;
      var left = d - v.currentTime;
      if (left < 0.8 && !fading) { fading = true; v.classList.add("is-fading"); }
      else if (fading && left > 1.2) { fading = false; v.classList.remove("is-fading"); }
    }, 120);
  })();

  /* ================= Iron Throne ================= */
  (function () {
    var host = doc.getElementById("throne-art");
    if (!host) return;
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var cx = 300, cy = 455, N = 54, blades = "", i;
    for (i = 0; i < N; i++) {
      var u = i / (N - 1), edge = Math.abs(u - 0.5) * 2;
      var ang = -84 + 168 * u + (rnd() - 0.5) * 5;
      var len = 250 + (1 - edge * 0.55) * 170 + rnd() * 55;
      var w = 7 + rnd() * 6;
      var d = "M" + (cx - w / 2) + " " + cy + " L" + (cx - w * 0.35) + " " + (cy - len * 0.55) + " L" + cx + " " + (cy - len) +
              " L" + (cx + w * 0.35) + " " + (cy - len * 0.55) + " L" + (cx + w / 2) + " " + cy + " Z";
      blades += '<path class="blade" d="' + d + '" transform="rotate(' + ang.toFixed(1) + " " + cx + " " + cy + ')"/>';
    }
    host.innerHTML =
      '<svg viewBox="-40 -50 680 700" role="img" aria-label="The Iron Throne">' +
      '<defs><linearGradient id="thr-steel" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#8aa3b8"/><stop offset="0.5" stop-color="#2b3b4a"/><stop offset="1" stop-color="#0d1721"/></linearGradient></defs>' +
      blades +
      '<path class="th-dark" d="M190 455 L205 255 L300 220 L395 255 L410 455 Z"/>' +
      '<path class="th-dark" d="M182 440 L70 424 L36 452 L182 472 Z"/>' +
      '<path class="th-dark" d="M418 440 L530 424 L564 452 L418 472 Z"/>' +
      '<rect class="th-dark" x="180" y="455" width="240" height="72" rx="3"/>' +
      '<path d="M196 470 H404" stroke="rgba(200,228,250,.25)" stroke-width="2"/>' +
      '<rect class="th-dark" x="150" y="527" width="300" height="34"/>' +
      '<rect class="th-dark" x="118" y="561" width="364" height="34"/>' +
      '<rect class="th-dark" x="84" y="595" width="432" height="34"/>' +
      "</svg>";
  })();

  /* ================= Dracarys ================= */
  (function () {
    var glow = doc.createElement("div"); glow.className = "dracarys-glow"; glow.setAttribute("aria-hidden", "true");
    var word = doc.createElement("div"); word.className = "dracarys-word"; word.setAttribute("aria-hidden", "true"); word.textContent = "Dracarys";
    body.appendChild(glow); body.appendChild(word);
    var cv = null, ctx = null, W = 0, H = 0, dpr = 1, parts = [], busy = false, t0 = 0, lastT = 0;
    var DUR = 2300;

    function ensureCanvas() {
      if (!cv) { cv = doc.createElement("canvas"); cv.id = "got-fire"; cv.setAttribute("aria-hidden", "true"); body.appendChild(cv); ctx = cv.getContext("2d"); }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    function spawn(headX) {
      for (var k = 0; k < 7; k++) {
        parts.push({
          x: headX + (Math.random() - 0.5) * W * 0.22,
          y: H * (0.62 + Math.random() * 0.45),
          vx: 60 + Math.random() * 150, vy: -(90 + Math.random() * 260),
          s: 50 + Math.random() * 100, life: 0, max: 0.9 + Math.random() * 0.9
        });
      }
    }
    function end() {
      html.classList.remove("dracarys-on");
      var art = doc.getElementById("throne-art"); if (art) art.classList.remove("is-lit");
      if (cv) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
      setTimeout(function () { if (window.__gotSnow) window.__gotSnow.ember(false); busy = false; }, 900);
    }
    function frame(t) {
      var el = t - t0, dt = Math.min((t - lastT) / 1000, 0.05); lastT = t;
      if (el > DUR + 2600) parts.length = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (el < DUR) spawn(-W * 0.1 + W * 1.2 * Math.min(1, el / DUR));
      ctx.globalCompositeOperation = "lighter";
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 0.985;
        var q = p.life / p.max;
        if (q >= 1) { parts.splice(i, 1); continue; }
        var a = q < 0.2 ? q / 0.2 : 1 - (q - 0.2) / 0.8, s = p.s * (0.6 + q * 0.9);
        ctx.globalAlpha = Math.max(0, a) * 0.85;
        ctx.drawImage(flameSprite, p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      if (el < DUR || parts.length) requestAnimationFrame(frame); else end();
    }
    function ignite() {
      if (busy) return;
      busy = true;
      html.classList.remove("dracarys-on"); void html.offsetWidth; html.classList.add("dracarys-on");
      var art = doc.getElementById("throne-art"); if (art) art.classList.add("is-lit");
      if (window.__gotSnow) window.__gotSnow.ember(true);
      if (reduce) { setTimeout(end, 1800); return; }
      ensureCanvas(); parts = []; t0 = performance.now(); lastT = t0;
      requestAnimationFrame(frame);
    }
    var b1 = doc.getElementById("dracarys-btn"), b2 = doc.getElementById("dracarys-fab");
    if (b1) b1.addEventListener("click", ignite);
    if (b2) b2.addEventListener("click", ignite);
    var typed = "";
    window.addEventListener("keydown", function (e) {
      var t = e.target; if (t && /^(input|textarea|select)$/i.test(t.tagName)) return;
      if (e.key && e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed === "dracarys") { typed = ""; ignite(); } }
    });
    window.addEventListener("resize", function () { if (busy && cv) ensureCanvas(); });
    window.dracarys = ignite;
  })();
})();
