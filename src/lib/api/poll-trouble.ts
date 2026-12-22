// What a failed status poll is called and how often the page asks meanwhile. It imports nothing, so that its table
// (scripts/poll-trouble.test.mjs in the workspace) runs without a browser.

export type PollTrouble = "offline" | "server" | "gone" | null;
export type PollState = { failures: number; kind: "offline" | "server" | null; isGone: boolean };

export const CALM: PollState = { failures: 0, kind: null, isGone: false };

const FAILURES_BEFORE_SAYING = 3;
const SLOW_POLL_MS = 10_000;

type AxiosFailure = { isAxiosError?: unknown; response?: { status?: number } } | null | undefined;

/** The request may have reached the API: a network failure, a time limit, or an answer the browser may not read. */
export function gotNoAnswer(error: unknown): boolean {
  const failure = error as AxiosFailure;
  return failure?.isAxiosError === true && !failure.response;
}

export function afterFailure(state: PollState, error: unknown, isOnline: boolean): PollState {
  const failure = error as AxiosFailure;
  // Not a failed poll: the tab is signed out or the session changed hands, and the request never left.
  if (failure?.isAxiosError !== true) return state;

  const status = failure.response?.status;
  if (status === 403 || status === 404) return { ...state, isGone: true };

  // A dead function is answered by the platform without CORS headers, which looks like a dead network: only the
  // browser saying it has no connection counts as one.
  const kind = gotNoAnswer(error) && !isOnline ? "offline" : "server";
  return { ...state, failures: state.failures + 1, kind };
}

export function afterAnswer(state: PollState): PollState {
  return state.failures === 0 && state.kind === null ? state : { ...state, failures: 0, kind: null };
}

export function troubleOf(state: PollState): PollTrouble {
  if (state.isGone) return "gone";
  return state.failures >= FAILURES_BEFORE_SAYING ? state.kind : null;
}

export function pollEvery(state: PollState, interval: number): number {
  return troubleOf(state) === "server" ? Math.max(interval, SLOW_POLL_MS) : interval;
}
