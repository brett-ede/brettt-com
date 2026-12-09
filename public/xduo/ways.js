// "Hold it the way the game wants": pick a way to play and the Duo on the stage
// changes pose. It steps through the ways on its own until someone picks one;
// a progress line under the active way shows when the next one comes.
(function () {
  const root = document.querySelector(".ways");
  if (!root) return;
  const ways = Array.from(root.querySelectorAll(".way"));
  const scenes = Array.from(root.querySelectorAll(".scene"));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;

  function show(next) {
    index = (next + ways.length) % ways.length;
    ways.forEach((way, i) => {
      const on = i === index;
      way.classList.toggle("is-active", on);
      way.setAttribute("aria-pressed", on ? "true" : "false");
    });
    scenes.forEach((scene, i) => scene.classList.toggle("is-active", i === index));
  }

  // Give every device panel a body: slabs stacked behind it read as the edge.
  // Each slab is its own 3D layer, so phones get fewer: the stage is small there
  // and the edge still reads, without the layer count that crashed Safari.
  const slabs = matchMedia("(max-width: 940px)").matches ? 4 : 8;
  root.querySelectorAll(".ways-stage .panel").forEach((panel) => {
    const holder = panel.parentElement;
    holder.style.transformStyle = "preserve-3d";
    holder.style.setProperty("--n", slabs);
    for (let i = slabs; i >= 1; i--) {
      const slab = document.createElement("span");
      slab.className = "slab";
      slab.style.setProperty("--i", i);
      holder.insertBefore(slab, panel);
    }
  });

  if (still.matches) root.classList.add("no-auto");

  root.addEventListener("click", (event) => {
    const way = event.target.closest(".way");
    if (!way) return;
    root.classList.add("no-auto");
    show(ways.indexOf(way));
  });

  root.addEventListener("animationend", (event) => {
    if (event.animationName !== "way-progress") return;
    if (root.classList.contains("no-auto")) return;
    show(index + 1);
  });

  const pause = (on) => root.classList.toggle("is-paused", on);
  let hovering = false;
  let onScreen = false;
  const sync = () => pause(hovering || !onScreen || document.hidden);
  root.addEventListener("pointerenter", () => { hovering = true; sync(); });
  root.addEventListener("pointerleave", () => { hovering = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    sync();
  }, { threshold: 0.35 }).observe(root);
  sync();
})();
