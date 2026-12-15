/**
 * Moves focus to the page's <main id="main"> without scrolling to it. `main` gets a tabindex just for this focus and
 * loses it on blur, so a click inside the content never moves focus to the container. False when the page has none.
 */
export function focusMain(): boolean {
  const main = document.getElementById("main");
  if (!main) return false;
  main.setAttribute("tabindex", "-1");
  main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
  main.focus({ preventScroll: true });
  return true;
}
