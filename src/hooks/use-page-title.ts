"use client";
import { useEffect } from "react";

/**
 * Sets the tab title to "<title> | SummaryVideos" (or the title as given, with `suffix: false`) and keeps it there
 * while the page is mounted.
 * Next streams its metadata <title> (in dev and on dynamic routes it lands in <body>) and swaps it on every soft
 * navigation, so a one-shot write would be undone; the observer re-applies it. Use it from one component per screen:
 * two connected instances with different titles would rewrite each other without end.
 */
export function usePageTitle(title?: string, options?: { suffix?: boolean }) {
  const suffix = options?.suffix ?? true;
  useEffect(() => {
    if (!title) return;
    const wanted = suffix ? `${title} | SummaryVideos` : title;
    let foreign: string | null = null;
    let applied: string | null = null;

    const apply = () => {
      if (document.title === applied) return;
      foreign = document.title;
      document.title = wanted;
      // Read back: the getter strips and collapses whitespace, so comparing with `wanted` would never match a title
      // with a double or trailing space, and each write would wake the observer again.
      applied = document.title;
    };

    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      if (foreign !== null && document.title === applied) document.title = foreign;
    };
  }, [title, suffix]);
}
