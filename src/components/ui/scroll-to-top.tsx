"use client";
import React, { useEffect, useState } from "react";
import { useT } from "../../lib/i18n";
import { focusMain } from "../../lib/utils/focus-main";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";

/** The way back to the top, once the page has gone far enough to need one. It takes the focus there too. */
export function ScrollToTop() {
  const t = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    // A page that opens already scrolled (reload, Back) sends no scroll event.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    focusMain();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      className={`scroll-top-btn${visible ? " visible" : ""}`}
      aria-label={t("scrollTop.label")}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 12V4M4 8l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
