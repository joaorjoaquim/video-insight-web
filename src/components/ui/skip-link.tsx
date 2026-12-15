"use client";
import type { MouseEvent } from "react";
import { useT } from "../../lib/i18n";
import { focusMain } from "../../lib/utils/focus-main";

/**
 * First tab stop of every page. Focuses the page's <main id="main"> without touching the URL or the history; the
 * href is only the fallback before hydration.
 */
export function SkipLink() {
  const t = useT();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (focusMain()) window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <a href="#main" className="skip-link" onClick={onClick}>
      {t("a11y.skip")}
    </a>
  );
}
