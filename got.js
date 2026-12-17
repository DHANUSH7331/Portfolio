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

  /* ================= Dracarys: real dragonfire footage, then the whole site turns to fire ================= */
  (function () {
    var glow = doc.createElement("div"); glow.className = "dracarys-glow"; glow.setAttribute("aria-hidden", "true");
    var word = doc.createElement("div"); word.className = "dracarys-word"; word.setAttribute("aria-hidden", "true"); word.textContent = "Dracarys";
    body.appendChild(glow); body.appendChild(word);
    var flame = doc.getElementById("got-flame"), floorV = doc.getElementById("fire-floor-vid");
    var busy = false, fireOn = false;
    var G = window.__gotColors = window.__gotColors || { contact: ["#ffffff", "#dcecf9", "#8fb4d6"] };
    var PAL = {
      snow: { contact: ["#ffffff", "#dcecf9", "#8fb4d6"], s1: "rgba(160,205,240,0.34)", s2: "rgba(160,205,240,0.45)", s3: "#f4fbff", s4: "rgba(235,244,252,.8)", s5: "#cfe6f7" },
      fire: { contact: ["#fff3d6", "#ffb454", "#ff6a1a"], s1: "rgba(255,150,60,0.34)", s2: "rgba(255,150,60,0.45)", s3: "#fff2e0", s4: "rgba(246,237,225,.8)", s5: "#ff7a1a" }
    };
    var saveData = navigator.connection && navigator.connection.saveData;
    if (flame && !saveData) setTimeout(function () { try { flame.preload = "auto"; flame.load(); } catch (e) {} }, 3500);

    function setFire(on) {
      fireOn = !!on;
      html.classList.toggle("fire", fireOn);
      var p = on ? PAL.fire : PAL.snow;
      for (var k in p) {
        if (k === "contact") { if (!G.contact) G.contact = []; for (var i = 0; i < p.contact.length; i++) G.contact[i] = p.contact[i]; }
        else G[k] = p[k];
      }
      if (window.__gotSnow) window.__gotSnow.ember(fireOn);
      if (floorV) {
        if (on) { var pr = floorV.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else setTimeout(function () { if (!fireOn) floorV.pause(); }, 1600);
      }
      var m = doc.querySelector(".got-motto"); if (m) m.textContent = on ? "Fire and blood" : "Winter is coming";
      var tc = doc.querySelector('meta[name="theme-color"]'); if (tc) tc.setAttribute("content", on ? "#0b0503" : "#05080d");
      var label = on ? "Winter" : "Dracarys";
      var b1 = doc.getElementById("dracarys-btn"), b2 = doc.getElementById("dracarys-fab");
      if (b1) { b1.textContent = label; b1.setAttribute("aria-pressed", String(on)); }
      if (b2) { b2.textContent = label; b2.setAttribute("aria-pressed", String(on)); }
      setTimeout(function () { (window.__gotRecolor || []).forEach(function (f) { f(); }); }, 60);
      var hint = doc.querySelector(".dracarys-hint"); if (hint) hint.textContent = on ? "The realm burns. Press again to bring back the snow" : "Press the button, or type it";
    }
    function ignite() {
      if (busy) return;
      busy = true;
      var art = doc.getElementById("throne-art");
      if (fireOn) {
        html.classList.add("frost-flash"); setFire(false);
        if (art) art.classList.remove("is-lit");
        setTimeout(function () { html.classList.remove("frost-flash"); busy = false; }, 900);
        return;
      }
      html.classList.remove("dracarys-on"); void html.offsetWidth; html.classList.add("dracarys-on");
      if (art) art.classList.add("is-lit");
      var flipped = false, finished = false;
      function flip() { if (!flipped) { flipped = true; setFire(true); } }
      function finish() {
        if (finished) return; finished = true; flip();
        if (flame) { flame.classList.remove("on"); try { flame.pause(); } catch (e) {} }
        html.classList.remove("dracarys-on");
        if (art) art.classList.toggle("is-lit", fireOn);
        setTimeout(function () { busy = false; }, 600);
      }
      if (reduce || !flame) { setTimeout(flip, 500); setTimeout(finish, 1800); return; }
      try { flame.currentTime = 0; flame.playbackRate = 1.4; } catch (e) {}
      var pr = flame.play();
      flame.classList.add("on");
      flame.onended = finish;
      flame.onerror = function () { finish(); };
      if (pr && pr.catch) pr.catch(function () { flip(); setTimeout(finish, 1500); });
      setTimeout(flip, 1900);
      setTimeout(finish, 7600);
    }
    var b1 = doc.getElementById("dracarys-btn"), b2 = doc.getElementById("dracarys-fab");
    if (b1) b1.addEventListener("click", ignite);
    if (b2) b2.addEventListener("click", ignite);
    var typed = "";
    window.addEventListener("keydown", function (e) {
      var t = e.target; if (t && /^(input|textarea|select)$/i.test(t.tagName)) return;
      if (e.key && e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed === "dracarys") { typed = ""; ignite(); } }
    });
    window.dracarys = ignite;
  })();
})();
