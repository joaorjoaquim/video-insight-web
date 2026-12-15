export type Theme = "light" | "dark";

declare global {
  interface Window {
    __applyTheme?: (choice?: Theme) => void;
  }
}

/**
 * Runs in <head>, before the first paint, and owns the theme for the whole visit: the saved choice or the device's
 * scheme on load, later changes of the device, and choices made in another tab. Pages with no React reader (404,
 * callback) follow it too. The choice also lives in memory, so it holds when storage is blocked.
 */
export const THEME_SCRIPT = `(function () {
  var root = document.documentElement, device = matchMedia("(prefers-color-scheme: dark)"), choice = null;
  function valid(v) { return v === "light" || v === "dark" ? v : null; }
  try { choice = valid(localStorage.getItem("theme")); } catch (e) {}
  function apply(next) {
    if (next) choice = next;
    var dark = choice ? choice === "dark" : device.matches;
    root.classList.toggle("dark", dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = dark ? "#0F1117" : "#F2F0EA";
  }
  window.__applyTheme = apply;
  device.addEventListener("change", function () { apply(); });
  addEventListener("storage", function (e) {
    if (e.key !== "theme") return;
    choice = valid(e.newValue);
    apply();
  });
  apply();
})();`;

/** For a page drawn without the server's <head>: React inserts scripts that never run, so this one is started by hand. */
export function startTheme(): void {
  if (window.__applyTheme) return window.__applyTheme();
  const script = document.createElement("script");
  script.textContent = THEME_SCRIPT;
  document.head.appendChild(script).remove();
}

export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setTheme(theme: Theme): void {
  window.__applyTheme?.(theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage blocked: the choice still holds for this visit.
  }
}

export function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}
