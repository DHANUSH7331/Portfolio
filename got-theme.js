/* Westeros visual effects: dragon flight backdrop, snowfall, sword cursor & Dracarys */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Animated Dragon & Winter Sky Backdrop Canvas */
  var dCanvas = document.getElementById("got-dragon-canvas");
  var dCtx = dCanvas && dCanvas.getContext ? dCanvas.getContext("2d") : null;
  var dW = 0, dH = 0, dDpr = Math.min(window.devicePixelRatio || 1, 1.5), dragonFrame = 0;
  var embers = [];
  var dracarysBoost = 0;

  function resizeDragonCanvas() {
    if (!dCanvas || !dCtx) return;
    dW = window.innerWidth;
    dH = window.innerHeight;
    dCanvas.width = Math.round(dW * dDpr);
    dCanvas.height = Math.round(dH * dDpr);
    dCanvas.style.width = dW + "px";
    dCanvas.style.height = dH + "px";
    dCtx.setTransform(dDpr, 0, 0, dDpr, 0, 0);
    if (!embers.length) {
      embers = Array.from({ length: 28 }, function () {
        return {
          x: Math.random() * dW,
          y: dH * (0.35 + Math.random() * 0.65),
          vx: (Math.random() - 0.35) * 0.9,
          vy: -(0.35 + Math.random() * 1.1),
          r: 1 + Math.random() * 2.2,
          life: Math.random()
        };
      });
    }
  }

  function drawDragonWing(ctx, x, y, scale, flap, fireMode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    var wingLift = Math.sin(flap) * 28;
    var bodyGrad = ctx.createLinearGradient(-90, -20, 90, 20);
    if (fireMode) {
      bodyGrad.addColorStop(0, "rgba(45, 14, 8, 0.78)");
      bodyGrad.addColorStop(0.5, "rgba(195, 72, 22, 0.45)");
      bodyGrad.addColorStop(1, "rgba(35, 10, 6, 0.72)");
    } else {
      bodyGrad.addColorStop(0, "rgba(11, 24, 36, 0.82)");
      bodyGrad.addColorStop(0.5, "rgba(72, 108, 134, 0.34)");
      bodyGrad.addColorStop(1, "rgba(8, 18, 28, 0.78)");
    }

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = fireMode ? "rgba(255, 155, 78, 0.38)" : "rgba(198, 226, 244, 0.28)";
    ctx.lineWidth = 1.2;

    // Dragon silhouette: tail, torso, neck, head, and sweeping wings
    ctx.beginPath();
    ctx.moveTo(-110, 12 + wingLift * 0.2);
    ctx.quadraticCurveTo(-55, 18, 0, 4);
    ctx.quadraticCurveTo(48, -6, 86, -14 - wingLift * 0.25);
    // Head & snout
    ctx.lineTo(106, -10 - wingLift * 0.25);
    ctx.lineTo(94, -3 - wingLift * 0.25);
    ctx.lineTo(80, -2);
    // Far wing
    ctx.quadraticCurveTo(25, -48 - wingLift * 0.85, -35, -36 - wingLift * 0.65);
    ctx.quadraticCurveTo(-15, -12, 5, 2);
    // Near wing
    ctx.quadraticCurveTo(-22, -56 + wingLift, -78, -32 + wingLift * 0.75);
    ctx.quadraticCurveTo(-58, -10, -28, 6);
    // Tail sweep
    ctx.quadraticCurveTo(-72, 24, -122, 8 + wingLift * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle dragonfire breath cone when Dracarys is triggered
    if (dracarysBoost > 0.05) {
      var flameLen = 140 * dracarysBoost;
      var flameGrad = ctx.createLinearGradient(102, -8, 102 + flameLen, 26);
      flameGrad.addColorStop(0, "rgba(255, 242, 180, " + (0.85 * dracarysBoost) + ")");
      flameGrad.addColorStop(0.45, "rgba(255, 118, 32, " + (0.65 * dracarysBoost) + ")");
      flameGrad.addColorStop(1, "rgba(180, 32, 10, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(104, -7);
      ctx.lineTo(104 + flameLen, -16);
      ctx.quadraticCurveTo(104 + flameLen * 1.15, 12, 104 + flameLen * 0.75, 42);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function renderDragonScene(now) {
    if (!dCtx || reduceMotion || document.hidden) {
      dragonFrame = 0;
      return;
    }
    dCtx.clearRect(0, 0, dW, dH);

    // Subtle winter mountain ridge silhouette along lower edge
    dCtx.fillStyle = "rgba(4, 11, 18, 0.65)";
    dCtx.beginPath();
    dCtx.moveTo(0, dH);
    dCtx.lineTo(0, dH * 0.82);
    dCtx.lineTo(dW * 0.18, dH * 0.68);
    dCtx.lineTo(dW * 0.36, dH * 0.79);
    dCtx.lineTo(dW * 0.58, dH * 0.64);
    dCtx.lineTo(dW * 0.82, dH * 0.76);
    dCtx.lineTo(dW, dH * 0.69);
    dCtx.lineTo(dW, dH);
    dCtx.closePath();
    dCtx.fill();

    // Soaring dragon path across the upper/mid winter sky
    var t = now * 0.00014;
    var loopX = ((t % 1.4) - 0.2) * dW;
    var loopY = dH * (0.28 + Math.sin(now * 0.0007) * 0.06);
    var scale = Math.min(1.15, Math.max(0.55, dW / 1350));
    var fireMode = dracarysBoost > 0.05;
    drawDragonWing(dCtx, loopX, loopY, scale, now * 0.0055, fireMode);

    if (dracarysBoost > 0) {
      dracarysBoost = Math.max(0, dracarysBoost - 0.014);
      if (dracarysBoost === 0) document.body.classList.remove("got-dracarys-active");
    }

    // Rising embers / frost motes
    embers.forEach(function (em) {
      em.x += em.vx + Math.sin(now * 0.001 + em.life * 10) * 0.25;
      em.y += em.vy - (fireMode ? 1.4 : 0);
      if (em.y < -10 || em.x < -20 || em.x > dW + 20) {
        em.x = Math.random() * dW;
        em.y = dH + 10;
      }
      dCtx.beginPath();
      dCtx.fillStyle = fireMode
        ? "rgba(255, 150, 65, 0.65)"
        : "rgba(216, 236, 248, 0.22)";
      dCtx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
      dCtx.fill();
    });

    dragonFrame = window.requestAnimationFrame(renderDragonScene);
  }

  function startDragonScene() {
    if (!reduceMotion && dCtx && !document.hidden && !dragonFrame) {
      dragonFrame = window.requestAnimationFrame(renderDragonScene);
    }
  }

  resizeDragonCanvas();
  window.addEventListener("resize", resizeDragonCanvas, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && dragonFrame) {
      window.cancelAnimationFrame(dragonFrame);
      dragonFrame = 0;
    } else {
      startDragonScene();
    }
  });
  startDragonScene();

  /* 2. Snow Falling Animation (#got-snow) */
  var canvas = document.getElementById("got-snow");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var flakes = [], width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), snowFrame = 0;

  function resizeSnow() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(165, Math.max(55, Math.round(width * height / 8800)));
    flakes = Array.from({ length: count }, function () {
      var depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + depth * 2.2,
        speed: 0.45 + depth * 1.35,
        drift: (Math.random() - 0.5) * 0.65,
        alpha: 0.3 + depth * 0.58,
        phase: Math.random() * Math.PI * 2
      };
    });
  }

  function drawSnow(now) {
    if (!ctx || reduceMotion || document.hidden) {
      snowFrame = 0;
      return;
    }
    ctx.clearRect(0, 0, width, height);
    var t = (now || 0) * 0.0012;
    flakes.forEach(function (f) {
      f.y += f.speed;
      f.x += f.drift + Math.sin(t + f.phase) * 0.35;
      if (f.y > height + 6) {
        f.y = -6;
        f.x = Math.random() * width;
      }
      if (f.x > width + 6) f.x = -6;
      if (f.x < -6) f.x = width + 6;
      ctx.beginPath();
      ctx.fillStyle = "rgba(242, 249, 255, " + f.alpha + ")";
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    snowFrame = window.requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (!reduceMotion && ctx && !document.hidden && !snowFrame) {
      snowFrame = window.requestAnimationFrame(drawSnow);
    }
  }

  resizeSnow();
  window.addEventListener("resize", resizeSnow, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && snowFrame) {
      window.cancelAnimationFrame(snowFrame);
      snowFrame = 0;
    } else {
      startSnow();
    }
  });
  startSnow();

  /* 3. Game of Thrones Valyrian Steel Sword Cursor */
  if (!reduceMotion && window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches && document.body) {
    var sword = document.createElement("div");
    sword.id = "got-sword-cursor";
    sword.setAttribute("aria-hidden", "true");
    sword.innerHTML = '<svg viewBox="0 0 64 92" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="got-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#607887"/><stop offset=".48" stop-color="#f2f8fb"/><stop offset="1" stop-color="#718895"/></linearGradient>' +
      '<linearGradient id="got-hilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d49b"/><stop offset="1" stop-color="#8c6634"/></linearGradient></defs>' +
      '<path d="M32 3 43 65 32 78 21 65Z" fill="url(#got-blade)" stroke="#e8f2f7" stroke-width="1.2"/>' +
      '<path d="M32 9 34 65" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/>' +
      '<path d="M12 61Q32 69 52 61L48 70Q32 76 16 70Z" fill="url(#got-hilt)" stroke="#e2c58c" stroke-width="1.2"/>' +
      '<path d="M28 70 36 70 36 87 28 87Z" fill="#263b48" stroke="#c6a66a" stroke-width="1.3"/>' +
      '<path d="M25 88Q32 82 39 88L32 92Z" fill="url(#got-hilt)" stroke="#e2c58c" stroke-width="1"/>' +
      '<circle cx="32" cy="65" r="3.4" fill="#d9e8ef" stroke="#7f98a7" stroke-width="1"/></svg>';
    document.body.appendChild(sword);
    document.documentElement.classList.add("got-sword-cursor");

    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea") {
        sword.classList.remove("visible");
        return;
      }
      sword.style.left = e.clientX + "px";
      sword.style.top = e.clientY + "px";
      sword.classList.add("visible");
    }, { passive: true });

    document.addEventListener("pointerdown", function () {
      sword.classList.remove("strike");
      void sword.offsetWidth;
      sword.classList.add("strike");
    });
    document.addEventListener("pointerleave", function () { sword.classList.remove("visible"); });
    window.addEventListener("blur", function () { sword.classList.remove("visible"); });
  }

  /* 4. DRACARYS Dragonfire Action */
  var button = document.getElementById("got-dracarys");
  if (button) {
    button.addEventListener("click", function (e) {
      dracarysBoost = 1;
      document.body.classList.add("got-dracarys-active");
      if (!reduceMotion) {
        var cx = e.clientX || window.innerWidth * 0.65;
        var cy = e.clientY || window.innerHeight * 0.4;
        var burst = document.createElement("span");
        burst.className = "got-fireburst";
        burst.style.left = cx + "px";
        burst.style.top = cy + "px";
        document.body.appendChild(burst);
        window.setTimeout(function () { burst.remove(); }, 920);

        var wave = document.createElement("div");
        wave.className = "got-dracarys-wave";
        wave.style.setProperty("--dracarys-x", (cx / window.innerWidth * 100).toFixed(1) + "%");
        wave.style.setProperty("--dracarys-y", (cy / window.innerHeight * 100).toFixed(1) + "%");
        document.body.appendChild(wave);
        window.setTimeout(function () { wave.remove(); }, 1380);
      }
      button.textContent = "DRACARYS 🔥";
      window.setTimeout(function () {
        button.innerHTML = 'DRACARYS <span aria-hidden="true">✦</span>';
      }, 1300);
    });
  }
})();
