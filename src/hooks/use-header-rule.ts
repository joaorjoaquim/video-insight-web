"use client";
import { useEffect, useState } from "react";

/** True once the page has moved under the sticky header, which is when the header needs an edge. */
export function useHeaderRule(): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return scrolled;
}
