// Light, Dark, or System, like Worthy's Appearance setting. Dark until someone
// picks otherwise; the choice is saved, and System follows the device. A tiny script in each page's <head> applies the saved
// theme before first paint, so there is no flash of the wrong one.
(function () {
  const root = document.documentElement;
  const KEY = "xduo-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const meta = document.querySelector('meta[name="theme-color"]');

  function saved() {
    try {
      return localStorage.getItem(KEY) || "dark";
    } catch (error) {
      return "dark";
    }
  }

  function apply(choice, systemDark = system.matches) {
    const dark = choice === "dark" || (choice === "system" && systemDark);
    const theme = dark ? "dark" : "light";
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    if (meta) meta.content = dark ? "#05070b" : "#f3f5f1";
    document.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === choice));
    });
    if (changed) window.dispatchEvent(new CustomEvent("xduo:theme", { detail: theme }));
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-choice]");
    if (!button) return;
    const choice = button.dataset.themeChoice;
    try {
      localStorage.setItem(KEY, choice);
    } catch (error) {}
    apply(choice);
  });

  // Use the event's own value: re-reading the query inside the handler can still
  // return the previous answer in some browsers.
  system.addEventListener("change", (event) => {
    if (saved() === "system") apply("system", event.matches);
  });

  // Safety net for a missed change event: check again when the page comes back.
  const recheck = () => {
    if (saved() === "system" && !document.hidden) apply("system");
  };
  document.addEventListener("visibilitychange", recheck);
  window.addEventListener("focus", recheck);

  apply(saved());
})();
