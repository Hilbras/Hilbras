const THEME_KEY = "hilbras-theme";
const root = document.documentElement;

root.setAttribute("data-ui-ready", "");

/* -------------------------------------------------------------- *
 * Theme
 * -------------------------------------------------------------- */
const themeButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]"),
);

function currentTheme(): "light" | "dark" {
  return root.dataset.theme === "light" ? "light" : "dark";
}

function syncThemeButton(): void {
  const theme = currentTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  for (const button of themeButtons) {
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  }
}

function applyTheme(theme: "light" | "dark", persist: boolean): void {
  root.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage can be blocked; the theme still applies for this page */
    }
  }
  syncThemeButton();
}

for (const button of themeButtons) {
  button.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.classList.add("theme-anim");
    applyTheme(next, true);
    window.setTimeout(() => root.classList.remove("theme-anim"), 480);
  });
}

syncThemeButton();

const colourScheme = window.matchMedia("(prefers-color-scheme: light)");
colourScheme.addEventListener("change", (event) => {
  let stored: string | null;
  try {
    stored = localStorage.getItem(THEME_KEY);
  } catch {
    stored = null;
  }
  if (!stored) applyTheme(event.matches ? "light" : "dark", false);
});

window.addEventListener("pageshow", syncThemeButton);

/* -------------------------------------------------------------- *
 * Product dropdown
 * -------------------------------------------------------------- */
const productsRoot = document.querySelector<HTMLElement>("[data-nav-products]");
const productsButton = productsRoot?.querySelector<HTMLButtonElement>("[data-nav-products-toggle]");
const productsPanel = document.querySelector<HTMLElement>("[data-nav-products-panel]");
const productsChevron = productsRoot?.querySelector<HTMLElement>("[data-nav-chevron]");
let productsTimer = 0;

function setProductsOpen(open: boolean): void {
  if (!productsButton || !productsPanel) return;
  productsButton.setAttribute("aria-expanded", String(open));
  productsPanel.dataset.state = open ? "open" : "closed";
  productsPanel.setAttribute("aria-hidden", String(!open));
  productsPanel.toggleAttribute("inert", !open);
  productsChevron?.classList.toggle("rotate-180", open);
}

if (productsRoot && productsButton && productsPanel) {
  productsButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setProductsOpen(productsButton.getAttribute("aria-expanded") !== "true");
  });

  productsRoot.addEventListener("mouseenter", () => {
    window.clearTimeout(productsTimer);
    setProductsOpen(true);
  });

  productsRoot.addEventListener("mouseleave", () => {
    window.clearTimeout(productsTimer);
    productsTimer = window.setTimeout(() => setProductsOpen(false), 160);
  });

  productsPanel.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setProductsOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!productsRoot.contains(event.target as Node)) setProductsOpen(false);
  });

  productsRoot.addEventListener("focusout", (event) => {
    const next = (event as FocusEvent).relatedTarget;
    if (next instanceof Node && !productsRoot.contains(next)) setProductsOpen(false);
  });
}

/* -------------------------------------------------------------- *
 * Mobile navigation
 * -------------------------------------------------------------- */
const mobilePanel = document.querySelector<HTMLElement>("[data-nav-mobile]");
const mobileButton = document.querySelector<HTMLButtonElement>("[data-nav-mobile-toggle]");
const mobileOpenIcon = document.querySelector<HTMLElement>("[data-nav-mobile-open]");
const mobileCloseIcon = document.querySelector<HTMLElement>("[data-nav-mobile-close]");

function setMobileOpen(open: boolean): void {
  if (!mobilePanel || !mobileButton) return;
  mobilePanel.hidden = !open;
  mobilePanel.dataset.state = open ? "open" : "closed";
  mobilePanel.setAttribute("aria-hidden", String(!open));
  mobilePanel.toggleAttribute("inert", !open);
  mobileButton.setAttribute("aria-expanded", String(open));
  mobileButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  mobileOpenIcon?.classList.toggle("hidden", open);
  mobileCloseIcon?.classList.toggle("hidden", !open);
  if (open) setProductsOpen(false);
}

if (mobilePanel && mobileButton) {
  mobileButton.addEventListener("click", () => {
    setMobileOpen(mobileButton.getAttribute("aria-expanded") !== "true");
  });

  mobilePanel.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setMobileOpen(false);
  });

  window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
    if (event.matches) setMobileOpen(false);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  setProductsOpen(false);
  setMobileOpen(false);
});

/* -------------------------------------------------------------- *
 * Scroll reveals. The CSS only hides reveals on wide screens with
 * motion allowed, so phones skip the observer entirely. If the viewport
 * grows past the breakpoint, the observer is set up then.
 * -------------------------------------------------------------- */
const revealElements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wideScreen = window.matchMedia("(min-width: 640px)");
let revealsInitialized = false;

function initReveals(): void {
  if (revealsInitialized || reducedMotion || !("IntersectionObserver" in window)) return;
  if (!wideScreen.matches) return;
  revealsInitialized = true;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );

  for (const element of revealElements) observer.observe(element);

  window.addEventListener(
    "load",
    () => {
      for (const element of revealElements) {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) element.classList.add("is-visible");
      }
    },
    { once: true },
  );
}

initReveals();
wideScreen.addEventListener("change", initReveals);

/* -------------------------------------------------------------- *
 * Decorative particles. Loaded on idle and skipped when the visitor
 * asked for reduced motion (the canvas still draws one static frame).
 * -------------------------------------------------------------- */
const canvas = document.getElementById("particle-canvas");
if (canvas && window.matchMedia("(min-width: 768px)").matches) {
  const start = () => {
    void import("./particles").then(({ startParticles }) => startParticles());
  };

  window.setTimeout(start, 1200);
}
