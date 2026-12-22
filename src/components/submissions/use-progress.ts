"use client";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isInProgress, useVideoStatus } from "../../lib/api/hooks";
import type { PollTrouble } from "../../lib/api/poll-trouble";
import { queryKeys } from "../../lib/api/videoInsightApi";
import type { TranslationKey } from "../../lib/i18n/locales/en";

const LONG_WAIT_MS = 90_000;

export const STEPS = {
  queued: "progress.queued",
  transcribing: "progress.transcribing",
  analyzing: "progress.analyzing",
} satisfies Record<string, TranslationKey>;
export type Step = keyof typeof STEPS;

/** What is said in place of the step while the poll is in trouble. */
export const TROUBLE = {
  offline: "progress.lostTouch",
  server: "progress.serverTrouble",
  gone: "progress.gone",
} satisfies Record<NonNullable<PollTrouble>, TranslationKey>;

/** A video being processed, followed live, for its row on the dashboard and for its own page. */
export function useProgress(id: number, createdAt: string, interval: number) {
  const queryClient = useQueryClient();
  const { data, trouble } = useVideoStatus(id, true, interval);

  // The list is the truth about what exists: it is asked once, and drops the card if the video is not there.
  useEffect(() => {
    if (trouble === "gone") void queryClient.invalidateQueries({ queryKey: queryKeys.videos });
  }, [trouble, queryClient]);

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
    trouble,
  };
}
