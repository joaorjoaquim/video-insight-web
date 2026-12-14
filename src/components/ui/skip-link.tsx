"use client";
import type { MouseEvent } from "react";
import { useT } from "../../lib/i18n";

/**
 * First tab stop of every page. Focuses the page's <main id="main"> without touching the URL or the history; the
 * href is only the fallback before hydration. `main` gets a tabindex just for this focus and loses it on blur, so a
 * mouse click inside the content never moves focus to the container.
 */
export function SkipLink() {
  const t = useT();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = document.getElementById("main");
    if (!main) return;
    main.setAttribute("tabindex", "-1");
    main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <a href="#main" className="skip-link" onClick={onClick}>
      {t("a11y.skip")}
    </a>
  );
}
