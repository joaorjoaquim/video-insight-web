import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export type PlayStatus = "idle" | "playing" | "paused" | "ended";

interface PlayState {
  status: PlayStatus;
  index: number | null;
}

interface Options {
  count: number;
  stepMs: (index: number) => number;
  /** Called when the timer moves to the next part (not on start or jump: the caller did those). */
  onAdvance: (index: number) => void;
  /** Interactions inside this element never pause the play (it holds the play, previous and next buttons). */
  controlsRef: RefObject<HTMLElement | null>;
}

const IDLE: PlayState = { status: "idle", index: null };

/**
 * The clock behind "Percorrer": one timeout at a time, a pause that keeps the time left in the
 * current step, and a pause on anything that looks like the person taking over (WCAG 2.2.2).
 */
export function useIdeaMapPlay({ count, stepMs, onAdvance, controlsRef }: Options) {
  const [state, setState] = useState<PlayState>(IDLE);
  const stateRef = useRef<PlayState>(IDLE);
  const remainingRef = useRef<number | null>(null);
  const clockRef = useRef<{ startedAt: number; wait: number } | null>(null);
  const latest = useRef({ stepMs, onAdvance });

  useEffect(() => {
    latest.current = { stepMs, onAdvance };
  });

  const commit = useCallback((next: PlayState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  /** Starts at `from`, or resumes when paused on that same part. Returns true when it resumed. */
  const start = useCallback((from: number) => {
    const current = stateRef.current;
    const resumed = current.status === "paused" && current.index === from;
    if (!resumed) remainingRef.current = null;
    commit({ status: "playing", index: from });
    return resumed;
  }, [commit]);

  const pause = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== "playing") return;
    const clock = clockRef.current;
    remainingRef.current = clock ? Math.max(0, clock.wait - (performance.now() - clock.startedAt)) : null;
    commit({ ...current, status: "paused" });
  }, [commit]);

  const reset = useCallback(() => {
    remainingRef.current = null;
    if (stateRef.current.status !== "idle") commit(IDLE);
  }, [commit]);

  useEffect(() => {
    if (state.status !== "playing" || state.index === null) return;
    const index = state.index;
    const wait = remainingRef.current ?? latest.current.stepMs(index);
    clockRef.current = { startedAt: performance.now(), wait };
    const timer = window.setTimeout(() => {
      remainingRef.current = null;
      if (index >= count - 1) {
        commit({ status: "ended", index });
        return;
      }
      commit({ status: "playing", index: index + 1 });
      latest.current.onAdvance(index + 1);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [state.status, state.index, count, commit]);

  useEffect(() => {
    if (state.status !== "playing") return;
    const outsideControls = (event: Event) =>
      !(event.target instanceof Node && controlsRef.current?.contains(event.target));
    const onWheel = () => pause();
    const onTouchOrKey = (event: Event) => {
      if (outsideControls(event)) pause();
    };
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("touchstart", onTouchOrKey, { passive: true });
    document.addEventListener("keydown", onTouchOrKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("wheel", onWheel);
      document.removeEventListener("touchstart", onTouchOrKey);
      document.removeEventListener("keydown", onTouchOrKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [state.status, pause, controlsRef]);

  return { status: state.status, index: state.index, start, pause, reset };
}
