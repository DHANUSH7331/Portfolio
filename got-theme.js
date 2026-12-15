/* Westeros visual effects: local snowfall, SVG sword cursor and Dracarys interaction. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Play the user's selected Vlipsy clip as an unfiltered background. */
  var backgroundVideo = document.querySelector(".got-dragon-video");
  if (backgroundVideo) {
    backgroundVideo.muted = true;
    backgroundVideo.defaultMuted = true;
    backgroundVideo.playsInline = true;
    var startBackgroundVideo = function () {
      if (document.hidden) return;
      var playResult = backgroundVideo.play();
      if (playResult && typeof playResult.catch === "function") {
        playResult.catch(function () {});
      }
    };
    backgroundVideo.addEventListener("error", function () {
      backgroundVideo.setAttribute("data-failed", "true");
    });
    backgroundVideo.addEventListener("playing", function () {
      backgroundVideo.removeAttribute("data-failed");
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) backgroundVideo.pause();
      else startBackgroundVideo();
    });
    startBackgroundVideo();
  }

  /* Dragon footage is an official YouTube embed; the CSS gradient stays beneath it as a fallback. */

  /* Local snow animation pauses when the tab is hidden. */
  var canvas = document.getElementById("got-snow");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var flakes = [], width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), snowFrame = 0;
  function resizeSnow() {
    if (!canvas || !ctx) return;
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(110, Math.max(35, Math.round(width * height / 12500)));
    flakes = Array.from({ length: count }, function () {
      return { x: Math.random() * width, y: Math.random() * height, radius: .55 + Math.random() * 1.8,
        speed: .35 + Math.random() * .95, drift: (Math.random() - .5) * .48, alpha: .24 + Math.random() * .5 };
    });
  }
  function drawSnow() {
    if (!ctx || reduceMotion || document.hidden) { snowFrame = 0; return; }
    ctx.clearRect(0, 0, width, height);
    flakes.forEach(function (f) {
      f.y += f.speed; f.x += f.drift + Math.sin(f.y * .009) * .18;
      if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
      ctx.beginPath(); ctx.fillStyle = "rgba(231,243,250," + f.alpha + ")";
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2); ctx.fill();
    });
    snowFrame = window.requestAnimationFrame(drawSnow);
  }
  function startSnow() {
    if (!reduceMotion && ctx && !document.hidden && !snowFrame) snowFrame = window.requestAnimationFrame(drawSnow);
  }
  resizeSnow();
  window.addEventListener("resize", resizeSnow, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && snowFrame) { window.cancelAnimationFrame(snowFrame); snowFrame = 0; }
    else startSnow();
  });
  startSnow();

  /* Inline SVG sword: no external cursor asset and no invisible-cursor failure mode. */
  if (!reduceMotion && window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches && document.body) {
    var sword = document.createElement("div");
    sword.id = "got-sword-cursor"; sword.setAttribute("aria-hidden", "true");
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
      sword.style.left = e.clientX + "px"; sword.style.top = e.clientY + "px";
      sword.classList.add("visible");
    }, { passive: true });
    document.addEventListener("pointerdown", function () {
      sword.classList.remove("strike"); void sword.offsetWidth; sword.classList.add("strike");
    });
    document.addEventListener("pointerleave", function () { sword.classList.remove("visible"); });
    window.addEventListener("blur", function () { sword.classList.remove("visible"); });
  }

  /* Dracarys is a visual-only fireburst; it does not play audio. */
  var button = document.getElementById("got-dracarys");
  if (button) button.addEventListener("click", function (e) {
    if (!reduceMotion) {
      var burst = document.createElement("span"); burst.className = "got-fireburst";
      burst.style.left = e.clientX + "px"; burst.style.top = e.clientY + "px";
      document.body.appendChild(burst); window.setTimeout(function () { burst.remove(); }, 900);
    }
    button.textContent = "DRACARYS ✦";
    window.setTimeout(function () { button.innerHTML = 'DRACARYS <span aria-hidden="true">✦</span>'; }, 1100);
  });
})();
