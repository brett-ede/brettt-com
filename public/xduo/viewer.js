(function () {
  const figure = document.querySelector(".viewer");
  if (!figure) return;
  const img = figure.querySelector("#shot");
  const caption = figure.querySelector("figcaption");
  const tabs = Array.from(figure.querySelectorAll(".thumbs [role='tab']"));
  let index = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  if (index < 0) index = 0;

  function show(next) {
    index = (next + tabs.length) % tabs.length;
    const tab = tabs[index];
    const src = tab.dataset.src;
    if (img.getAttribute("src") !== src) {
      img.classList.add("fading");
      const loaded = new Image();
      loaded.onload = loaded.onerror = () => {
        if (tabs[index] !== tab) return;
        img.src = src;
        img.classList.remove("fading");
      };
      loaded.src = src;
    }
    img.alt = tab.dataset.alt;
    caption.textContent = tab.dataset.caption;
    tabs.forEach((item, i) => {
      item.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    const ahead = new Image();
    ahead.src = tabs[(index + 1) % tabs.length].dataset.src;
  }

  figure.addEventListener("click", (event) => {
    const step = event.target.closest("[data-step]");
    if (step) {
      show(index + Number(step.dataset.step));
      return;
    }
    const tab = event.target.closest("[role='tab']");
    if (tab) show(tabs.indexOf(tab));
  });

  const warm = () => tabs.forEach((tab) => { new Image().src = tab.dataset.src; });
  if ("requestIdleCallback" in window) requestIdleCallback(warm);
  else setTimeout(warm, 1500);

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.target.closest("input, textarea, select, summary")) return;
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  const stage = figure.querySelector(".stage");
  let startX = null;
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    startX = event.clientX;
  });
  stage.addEventListener("pointerup", (event) => {
    if (startX == null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) < 40) return;
    show(index + (delta < 0 ? 1 : -1));
  });
  stage.addEventListener("pointercancel", () => {
    startX = null;
  });
})();
