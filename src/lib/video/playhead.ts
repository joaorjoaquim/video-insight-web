"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";

export interface Playhead {
  set: (seconds: number | null) => void;
  get: () => number | null;
  subscribe: (onChange: () => void) => () => void;
}

/** Where the video is. Kept out of React's state: it changes several times a second and only two places read it. */
export function createPlayhead(): Playhead {
  let seconds: number | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => seconds,
    set: (next) => {
      seconds = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/**
 * Index of the last start that has already passed, or -1. Renders again only when the index changes.
 * `starts` is in order and may have holes: what has no time is never current.
 */
export function useCurrentIndex(playhead: Playhead, starts: Array<number | undefined>): number {
  const getIndex = useCallback(() => {
    const seconds = playhead.get();
    if (seconds === null) return -1;
    let current = -1;
    for (let i = 0; i < starts.length; i++) {
      const start = starts[i];
      if (start === undefined) continue;
      if (start > seconds + 0.25) break;
      current = i;
    }
    return current;
  }, [playhead, starts]);

  return useSyncExternalStore(playhead.subscribe, getIndex, () => -1);
}

const STOPPED = createPlayhead();

/** Which of these times is being played, or null. They come in any order, and without a playhead none ever is. */
export function useCurrentStart(playhead: Playhead | undefined, times: Array<number | undefined>): number | null {
  const starts = useMemo(() => times.filter((time) => time !== undefined).sort((a, b) => a - b), [times]);
  return starts[useCurrentIndex(playhead ?? STOPPED, starts)] ?? null;
}
