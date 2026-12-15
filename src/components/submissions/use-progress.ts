"use client";
import { useEffect, useRef, useState } from "react";
import { isInProgress, useVideoStatus } from "../../lib/api/hooks";
import type { TranslationKey } from "../../lib/i18n/locales/en";

const LONG_WAIT_MS = 90_000;

export const STEPS = {
  queued: "progress.queued",
  transcribing: "progress.transcribing",
  analyzing: "progress.analyzing",
} satisfies Record<string, TranslationKey>;
export type Step = keyof typeof STEPS;

/** A video being processed, followed live, for its row on the dashboard and for its own page. */
export function useProgress(id: number, createdAt: string, interval: number) {
  const { data, lostTouch } = useVideoStatus(id, true, interval);

  // Two polls may be answered out of order, and a bar that goes back reads as something gone wrong.
  const highest = useRef(0);
  highest.current = Math.max(highest.current, data?.progress ?? 0);

  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const age = Date.now() - new Date(createdAt).getTime();
    const timer = setTimeout(() => setIsSlow(true), Math.max(0, LONG_WAIT_MS - age));
    return () => clearTimeout(timer);
  }, [createdAt]);

  const hasEnded = !!data && !isInProgress(data.status);
  const step: Step = data?.step ?? (hasEnded ? "analyzing" : "queued");

  return {
    data,
    hasEnded,
    step,
    progress: data?.status === "completed" ? 100 : highest.current,
    isSlow,
    lostTouch,
  };
}
