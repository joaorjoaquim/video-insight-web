import type { User } from "../../types/auth";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
const SIGNED_OUT_KEY = "sv_signed_out";
const LOCK = "sv-auth";
const LOCK_WAIT = 5_000;
const REFRESH_LIMIT = 10_000;
const SIGN_OUT_LIMIT = 4_000;

export interface Session {
  user: User;
  accessToken: string;
}

/** "refused": the API knows no session here. "unanswered": it said nothing. "superseded": someone got in or out meanwhile. */
export class SessionCheckError extends Error {
  constructor(public readonly reason: "refused" | "unanswered" | "superseded") {
    super(`Session check ${reason}`);
    this.name = "SessionCheckError";
  }
}

/* One of these per sign-in and sign-out. What was asked in an earlier one says nothing about this one. */
let turn = new AbortController();
export const currentTurn = (): AbortSignal => turn.signal;

function nextTurn(): void {
  turn.abort();
  turn = new AbortController();
  running = null;
}

/** Ends after `ms`, or with `outer`. By hand, because iPhones before iOS 17.4 have no AbortSignal.any. */
function limit(ms: number, outer?: AbortSignal): AbortSignal {
  const own = new AbortController();
  setTimeout(() => own.abort(), ms);
  outer?.addEventListener("abort", () => own.abort(), { once: true });
  return own.signal;
}

/**
 * Runs one at a time across the tabs, because they share the cookie. Without the lock, or when a stuck tab holds it,
 * goes ahead: the API accepts the same cookie twice within a minute.
 */
async function inOrder<T>(run: () => Promise<T>): Promise<T> {
  if (!navigator.locks) return run();
  const patience = new AbortController();
  const timer = setTimeout(() => patience.abort(), LOCK_WAIT);
  let hasStarted = false;
  try {
    return await navigator.locks.request(LOCK, { signal: patience.signal }, () => {
      clearTimeout(timer);
      hasStarted = true;
      return run();
    });
  } catch (error) {
    if (!hasStarted && patience.signal.aborted) return run();
    throw error;
  }
}

/* ─── The sign-out that has not reached the API yet ─── */

const isSignOutPending = () => {
  try {
    return localStorage.getItem(SIGNED_OUT_KEY) !== null;
  } catch {
    return false;
  }
};

function setSignOutPending(isPending: boolean): void {
  try {
    if (isPending) localStorage.setItem(SIGNED_OUT_KEY, "1");
    else localStorage.removeItem(SIGNED_OUT_KEY);
  } catch {}
}

const sendSignOut = () =>
  inOrder(async () => {
    try {
      const { status } = await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
        // It survives the tab being closed.
        keepalive: true,
        signal: limit(SIGN_OUT_LIMIT),
      });
      if (status === 204) setSignOutPending(false);
    } catch {}
  });

/* ─── The other tabs ─── */

type News = { type: "in"; userId: number } | { type: "out" };

let channel: BroadcastChannel | undefined;
const tellOtherTabs = (news: News) => channel?.postMessage(news);

export function listenToOtherTabs(onNews: (news: News) => void): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const mine = (channel = new BroadcastChannel(LOCK));
  mine.onmessage = (event: MessageEvent<News>) => onNews(event.data);
  return () => mine.close();
}

/* ─── Refresh, sign in, sign out ─── */

async function askForSession(signal: AbortSignal): Promise<Session> {
  const ask = () =>
    fetch(`${API}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      signal: limit(REFRESH_LIMIT, signal),
    });

  return inOrder(async () => {
    let answer: Session | undefined;
    let status = 0;
    // A second try at once when no answer came: the first may have been lost on the way back.
    for (let attempt = 0; attempt < 2 && !status && !signal.aborted; attempt++) {
      try {
        const response = await ask();
        if (response.ok) answer = await response.json();
        status = response.status;
      } catch {}
    }
    if (signal.aborted) throw new SessionCheckError("superseded");
    if (answer) return answer;
    throw new SessionCheckError(status === 401 ? "refused" : "unanswered");
  });
}

let running: Promise<Session> | null = null;

/** The only way to renew the session. Whoever asks while one is on its way gets the same answer. */
export function requestRefresh(): Promise<Session> {
  if (running) return running;
  const mine = askForSession(currentTurn()).finally(() => {
    if (running === mine) running = null;
  });
  return (running = mine);
}

/** Runs a sign-in after any sign-out still on its way, so that a late one cannot undo it. */
export async function signIn<T extends Session>(request: () => Promise<T>): Promise<T> {
  const session = await inOrder(request);
  nextTurn();
  confirmSignIn(session.user.id);
  return session;
}

/** Somebody is in: a sign-out left over from before no longer applies, and the other tabs should look again. */
export function confirmSignIn(userId: number): void {
  setSignOutPending(false);
  tellOtherTabs({ type: "in", userId });
}

/** Drops what is on its way in this tab. The page must forget the token and the person itself. */
export const leaveThisTab = () => nextTurn();

/** Ends the session everywhere. Does not wait for the API: the person is out as soon as this returns. */
export function signOut(): void {
  nextTurn();
  setSignOutPending(true);
  tellOtherTabs({ type: "out" });
  void sendSignOut();
}

/** Finishes a sign-out the API never confirmed. True when there was one, and then nobody is signed in here. */
export function finishSignOut(): boolean {
  if (!isSignOutPending()) return false;
  void sendSignOut();
  return true;
}

/** A provider has just brought somebody back, so a sign-out left over from before no longer applies. */
export const forgetSignOut = () => setSignOutPending(false);
