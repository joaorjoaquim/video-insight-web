"use client";
import { useEffect, type MouseEvent } from "react";
import { useAppDispatch } from "../../core/hooks";
import { openAuthDialog } from "../../core/slices/dialogSlice";
import type { AuthMode } from "../../types/auth";

export const loadAuthSheet = () => import("./auth-sheet");

// A failure here is silent: the press asks again, and answers.
const preload = () => void loadAuthSheet().catch(() => {});

// Kept by hand because Safari does not focus a button that was pressed.
let opener: HTMLElement | null = null;

/** Gives the focus back to the button that opened the form, or to the header's when the address opened it. */
export const focusOpener = () =>
  (opener?.isConnected ? opener : document.querySelector<HTMLElement>(".header-signin"))?.focus();

/** The props of a button that opens the form. Its code loads once the page is done, or at the first sign of a press. */
export function useOpenAuth() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1500));
    const whenIdle = () => void idle(preload);
    if (document.readyState === "complete") return whenIdle();
    window.addEventListener("load", whenIdle, { once: true });
    return () => window.removeEventListener("load", whenIdle);
  }, []);

  return (mode: AuthMode) => ({
    onPointerDown: preload,
    onFocus: preload,
    onClick: (event: MouseEvent<HTMLElement>) => {
      opener = event.currentTarget;
      dispatch(openAuthDialog({ mode }));
    },
  });
}
