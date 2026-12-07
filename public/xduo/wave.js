// Glowing light strands behind the hero, after the XDuo App Store motion.
// Runs only in the two-column layout, pauses when the hero is off screen or the
// tab is hidden, and draws one still frame when the viewer prefers reduced motion.
(function () {
  const canvas = document.querySelector(".hero .wave");
  if (!canvas || !canvas.getContext) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const wide = matchMedia("(min-width: 941px)");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const TAU = Math.PI * 2;
  // Overall brightness of the strands. 1 is the full App Store look; lower is calmer.
  const INTENSITY = 0.55;
  const LIGHT_INTENSITY = 0.9;

  // Each strand is two sine waves moving in opposite directions, so it bends
  // and drifts instead of sliding sideways. y and amplitudes are fractions of
  // the hero's height; k is cycles across its width; s is radians per second.
  const strands = [
    { y: 0.7, a: 0.1, k: 1.05, s: 0.34, p: 0.0, a2: 0.045, k2: 2.2, s2: -0.22, p2: 1.3, width: 1, glow: 1 },
    { y: 0.6, a: 0.12, k: 0.8, s: -0.26, p: 2.1, a2: 0.04, k2: 1.8, s2: 0.29, p2: 0.4, width: 0.85, glow: 0.8 },
    { y: 0.8, a: 0.07, k: 1.45, s: 0.2, p: 4.2, a2: 0.05, k2: 2.7, s2: -0.31, p2: 2.6, width: 0.7, glow: 0.55 },
  ];
  // Wide soft halo first, bright thin core last; additive blending makes the
  // crossings flare like the video.
  const darkPasses = [
    { w: 46, rgb: "50, 190, 18", a: 0.045 },
    { w: 22, rgb: "80, 220, 24", a: 0.09 },
    { w: 9, rgb: "112, 234, 26", a: 0.22 },
    { w: 3.6, rgb: "150, 245, 60", a: 0.55 },
    { w: 1.6, rgb: "190, 250, 130", a: 0.95 },
  ];
  // On the light theme a glow can't add light, so the strands are drawn as
  // deeper green lines with a soft halo instead.
  const lightPasses = [
    { w: 40, rgb: "112, 234, 26", a: 0.07 },
    { w: 18, rgb: "90, 205, 24", a: 0.1 },
    { w: 7, rgb: "70, 175, 18", a: 0.2 },
    { w: 2.6, rgb: "52, 145, 12", a: 0.5 },
    { w: 1.3, rgb: "36, 115, 8", a: 0.85 },
  ];
  const isLight = () => document.documentElement.dataset.theme === "light";

  let w = 0;
  let h = 0;
  let dpr = 1;
  // A soft-edged cutout over the copy and the screenshot caption, built at a
  // quarter of the hero's size and stretched; the blur hides the scaling.
  const mask = document.createElement("canvas");
  const maskCtx = mask.getContext("2d");
  const MASK_SCALE = 0.25;
  const protect = [".hero-copy", ".viewer figcaption", ".viewer .thumbs"];
  let t = 7;
  let last = null;
  let raf = 0;
  let onScreen = true;

  function measure() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    buildMask();
  }

  function buildMask() {
    const hr = hero.getBoundingClientRect();
    mask.width = Math.max(1, Math.round(w * MASK_SCALE));
    mask.height = Math.max(1, Math.round(h * MASK_SCALE));
    maskCtx.setTransform(MASK_SCALE, 0, 0, MASK_SCALE, 0, 0);
    maskCtx.clearRect(0, 0, w, h);
    maskCtx.fillStyle = "#000";
    maskCtx.shadowColor = "#000";
    maskCtx.shadowBlur = 70 * MASK_SCALE;
    protect.forEach((selector) => {
      const el = hero.querySelector(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const pad = 18;
      maskCtx.fillRect(r.left - hr.left - pad, r.top - hr.top - pad, r.width + pad * 2, r.height + pad * 2);
    });
  }

  function draw(time) {
    if (!w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    const light = isLight();
    const passes = light ? lightPasses : darkPasses;
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    strands.forEach((st, i) => {
      const drift = 0.025 * Math.sin(time * 0.11 + i * 2);
      const pulse = 0.85 + 0.15 * Math.sin(time * 0.5 + i * 1.7);
      const path = new Path2D();
      for (let x = -30; x <= w + 30; x += 8) {
        const u = x / w;
        const y =
          h *
          (st.y + drift +
            st.a * Math.sin(TAU * st.k * u + st.s * time + st.p) +
            st.a2 * Math.sin(TAU * st.k2 * u + st.s2 * time + st.p2));
        if (x === -30) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      passes.forEach((pass) => {
        ctx.lineWidth = pass.w * st.width;
        ctx.strokeStyle = `rgba(${pass.rgb}, ${Math.min(1, pass.a * st.glow * pulse * (light ? LIGHT_INTENSITY : INTENSITY))})`;
        ctx.stroke(path);
      });
    });

    // Let the strands pass behind the copy and caption so the text stays easy to read.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 0.9;
    ctx.drawImage(mask, 0, 0, w, h);
    ctx.globalAlpha = 1;
    canvas.classList.add("on");
  }

  function frame(now) {
    if (last !== null) t += Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(t);
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = null;
  }

  function update() {
    if (!wide.matches) {
      stop();
      return;
    }
    if (still.matches) {
      stop();
      draw(t);
      return;
    }
    if (onScreen && !document.hidden) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      stop();
    }
  }

  function refresh() {
    if (!wide.matches) return update();
    measure();
    draw(t);
    update();
  }

  new ResizeObserver(refresh).observe(hero);
  new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    update();
  }).observe(hero);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("xduo:theme", () => draw(t));
  wide.addEventListener("change", refresh);
  still.addEventListener("change", update);
  refresh();
})();
