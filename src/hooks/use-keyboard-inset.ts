"use client";
import { useEffect, type RefObject } from "react";

/**
 * Phones lay the keyboard over the page. This tells the sheet around `insideRef` how much of the screen it covers,
 * and keeps the field being typed in view.
 */
export function useKeyboardInset(insideRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = insideRef.current?.closest<HTMLElement>(".sheet-root");
    if (!viewport || !root) return;

    const measure = () => {
      // Zoomed in, the visible part is smaller for another reason.
      if (viewport.scale !== 1) return;
      const covered = window.innerHeight - viewport.height - viewport.offsetTop;
      root.style.setProperty("--keyboard", `${Math.max(0, Math.round(covered))}px`);
    };
    const onResize = () => {
      measure();
      root.querySelector(":focus")?.scrollIntoView({ block: "nearest" });
    };

    measure();
    viewport.addEventListener("resize", onResize);
    viewport.addEventListener("scroll", measure);
    return () => {
      viewport.removeEventListener("resize", onResize);
      viewport.removeEventListener("scroll", measure);
    };
  }, [insideRef]);
}
