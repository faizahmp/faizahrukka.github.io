/* Case study pages: menu, reading progress, and a fade when changing page. */

(() => {
  const root = document.documentElement;
  const topbar = document.querySelector(".topbar");
  const menu = document.getElementById("menu");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const progress = document.querySelector(".rail__progress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menu */
  const openMenu = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
    document.body.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.querySelector(".visually-hidden").textContent = "Close menu";
    menu.querySelector("a")?.focus();
  };

  const closeMenu = () => {
    if (menu.hidden) return;
    menu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".visually-hidden").textContent = "Open menu";
    setTimeout(() => (menu.hidden = true), reduceMotion ? 0 : 300);
  };

  menuToggle.addEventListener("click", () => (menu.hidden ? openMenu() : closeMenu()));
  window.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* Top bar rule and reading progress */
  const onScroll = () => {
    const max = root.scrollHeight - window.innerHeight;
    topbar.classList.toggle("is-scrolled", window.scrollY > 4);
    progress?.style.setProperty("--read", max > 0 ? Math.min(1, window.scrollY / max).toFixed(3) : 1);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* Fade out before going to another page of this site */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || reduceMotion || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    closeMenu();
    root.classList.add("is-leaving");
    setTimeout(() => (location.href = url.href), 300);
  });

  // Coming back with the browser's back button restores the faded page.
  window.addEventListener("pageshow", () => root.classList.remove("is-leaving"));
})();
