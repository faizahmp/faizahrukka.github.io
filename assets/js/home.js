/* Faizah Rukka — homepage behaviour
   1. Scrolling with page fades: the page scrolls normally and each section
      fades in as it becomes the current one.
   2. Line-art glyphs for the research page.
   3. Data drawings for the leadership tiles.
*/

(() => {
  const root = document.documentElement;
  const pages = [...document.querySelectorAll(".page")];
  const dotsNav = document.querySelector("[data-dots]");
  const topbar = document.querySelector(".topbar");
  const menu = document.getElementById("menu");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Scrolling with page fades ---------------- */

  // The page scrolls normally. Whichever section crosses the middle of the
  // screen becomes the current one and fades in; the one you leave fades out.
  root.classList.add("is-fading");
  let index = -1;

  const dots = pages.map((page, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rail__dot";
    button.setAttribute("aria-label", page.dataset.title);
    button.innerHTML = `<span aria-hidden="true">${page.dataset.title}</span>`;
    button.addEventListener("click", () => goTo(i));
    dotsNav.append(button);
    return button;
  });

  const navLinks = [...document.querySelectorAll(".topnav a")];

  const setCurrent = (i) => {
    if (i === index) return;
    index = i;
    pages.forEach((p, k) => p.classList.toggle("is-current", k === i));
    dots.forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
    navLinks.forEach((a) => a.setAttribute("aria-current", String(a.hash === `#${pages[i].id}`)));
    history.replaceState(null, "", i === 0 ? location.pathname : `#${pages[i].id}`);
  };

  const goTo = (i) => {
    const page = pages[i];
    page.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    page.querySelector("[tabindex='-1']")?.focus({ preventScroll: true });
  };

  const pickCurrent = () => {
    const mid = window.innerHeight / 2;
    const i = pages.findIndex((p) => {
      const r = p.getBoundingClientRect();
      return r.top <= mid && r.bottom > mid;
    });
    if (i >= 0) setCurrent(i);
    topbar.classList.toggle("is-scrolled", window.scrollY > 4);
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        pickCurrent();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", pickCurrent);
  pickCurrent();

  // Nav links, menu links and the skip link scroll smoothly to their section.
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-goto], .skip");
    if (!link) return;
    const i = pages.findIndex((p) => `#${p.id}` === link.hash);
    if (i < 0) return;
    e.preventDefault();
    closeMenu();
    goTo(i);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
  });

  // Opening a case study fades this page out first, matching the section fades.
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || reduceMotion || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    root.classList.add("is-leaving");
    setTimeout(() => (location.href = url.href), 300);
  });
  window.addEventListener("pageshow", () => root.classList.remove("is-leaving"));

  /* ---------------- Menu ---------------- */

  function openMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
    document.body.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.querySelector(".visually-hidden").textContent = "Close menu";
    menu.querySelector("a")?.focus();
  }

  function closeMenu() {
    if (menu.hidden) return;
    menu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".visually-hidden").textContent = "Open menu";
    setTimeout(() => (menu.hidden = true), reduceMotion ? 0 : 300);
  }

  menuToggle.addEventListener("click", () => (menu.hidden ? openMenu() : closeMenu()));

  /* ---------------- Research glyphs (ref. 3 line art) ---------------- */

  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs) => {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    return node;
  };
  const line = { fill: "none", stroke: "#000", "stroke-width": "0.9" };

  const polygon = (cx, cy, r, sides, rot = 0) =>
    Array.from({ length: sides }, (_, k) => {
      const a = rot + (k / sides) * Math.PI * 2;
      return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ");

  const glyphs = {
    // Gesture research: rings sliding sideways, like a hand moving through space
    cone(svg) {
      for (let k = 0; k < 14; k++) svg.append(el("circle", { cx: 38 + k * 3.2, cy: 50, r: 40 - k * 2.6, ...line }));
      svg.append(el("circle", { cx: 86, cy: 50, r: 4, fill: "#d7141a" }));
    },
    // Thesis: nested hexagons drifting toward one corner
    hex(svg) {
      for (let k = 0; k < 11; k++) svg.append(el("polygon", { points: polygon(50 + k * 1.6, 52 - k * 1.4, 44 - k * 3.6, 6, Math.PI / 6), ...line }));
      svg.append(el("circle", { cx: 67, cy: 37, r: 5, fill: "#d7141a" }));
    },
    // Mentoring: arcs stacked like steps
    arcs(svg) {
      for (let k = 0; k < 10; k++) {
        const x = 14 + k * 3.4,
          R = 34 - k * 2.5,
          top = 92 - (44 - k * 3.2);
        svg.append(el("path", { d: `M${x} 92 V${top} A${R} ${R} 0 0 1 ${x + 2 * R} ${top} V92`, ...line }));
      }
      svg.append(el("circle", { cx: 74, cy: 60, r: 4, fill: "#d7141a" }));
    },
    // Lab assistant: a wobbling contour map of many students
    blob(svg) {
      for (let k = 0; k < 13; k++) {
        const r0 = 42 - k * 3;
        const pts = [];
        for (let s = 0; s <= 72; s++) {
          const a = (s / 72) * Math.PI * 2;
          const r = r0 * (1 + 0.16 * Math.sin(4 * a + k * 0.25) + 0.05 * Math.cos(7 * a));
          pts.push(`${(60 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
        }
        svg.append(el("polyline", { points: pts.join(" "), ...line }));
      }
      svg.append(el("circle", { cx: 60, cy: 50, r: 4.5, fill: "#d7141a" }));
    }
  };

  document.querySelectorAll("[data-glyph]").forEach((svg) => glyphs[svg.dataset.glyph]?.(svg));

  /* ---------------- Leadership drawings ---------------- */

  // 3,249 TikTok comments across 10 videos, one dot each.
  const field = document.querySelector("[data-field]");
  const drawField = () => {
    if (!field) return;
    const box = field.getBoundingClientRect();
    if (!box.width) return;
    const dpr = window.devicePixelRatio || 1;
    field.width = box.width * dpr;
    field.height = box.height * dpr;
    const ctx = field.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const sizes = [520, 410, 380, 350, 330, 310, 290, 260, 220, 179]; // sums to 3,249
    const w = box.width,
      h = box.height * 0.8;
    sizes.forEach((n, v) => {
      const cx = w * (0.12 + (v % 5) * 0.19);
      const cy = h * (v < 5 ? 0.3 : 0.72);
      const spread = Math.sqrt(n) * (w / 300);
      for (let k = 0; k < n; k++) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(-2 * Math.log(rand() + 1e-9)) * spread * 0.55;
        ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.4, 1.4);
      }
    });
  };
  drawField();
  new ResizeObserver(drawField).observe(field);
})();
