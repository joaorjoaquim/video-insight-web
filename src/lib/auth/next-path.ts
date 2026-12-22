// Where a person goes back to after signing in. This module imports nothing and touches `window` only inside its
// functions: the middleware (edge) loads it too.

/** The pages that need a session. */
export const PRIVATE_PREFIXES = ["/dashboard", "/wallet", "/submissions", "/account"];

const MAX_LENGTH = 512;
// Path segments of letters, digits, `_` and `-`, and a plain query. No `%`, `\`, `//`, `@`, `:` or dot in the path can
// pass, so there is nothing to decode and nothing a browser could read as another site.
const PLAIN = /^\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*(\?[A-Za-z0-9_=&.-]*)?$/;
const CHECK_ORIGIN = "https://next.invalid";

const STORAGE_KEY = "sv_next";
const NEXT_TTL_MS = 30 * 60_000;

/** The value when it names a private page of this site, without its hash; `null` for anything else. */
export function safeNext(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.length > MAX_LENGTH) return null;
  const place = value.split("#")[0];
  if (!PLAIN.test(place) || place.includes("..")) return null;
  const path = place.split("?")[0];
  if (!PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return null;
  // The pattern is the lock; this is the second one.
  if (new URL(place, CHECK_ORIGIN).origin !== CHECK_ORIGIN) return null;
  return place;
}

/** The address of the start, carrying the place to return to and, when it is why, that the session expired. */
export function signInAddress(path: string, reason?: "session_expired"): string {
  const place = safeNext(path);
  if (!place) return "/";
  return `/?next=${encodeURIComponent(place)}${reason ? `&error=${reason}` : ""}`;
}

/** Keeps the place in this tab: a provider's sign-in leaves the site, and a sheet may be closed by mistake. */
export function keepNext(path: string): void {
  const place = safeNext(path);
  if (!place) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, `${Date.now()}|${place}`);
  } catch {
    // Storage is blocked: the person lands on their videos.
  }
}

/** The place kept in this tab, once: it is forgotten as it is read. An old one is not used. */
export function takeNext(): string | null {
  try {
    const kept = window.sessionStorage.getItem(STORAGE_KEY);
    if (kept === null) return null;
    window.sessionStorage.removeItem(STORAGE_KEY);
    const at = kept.indexOf("|");
    const age = Date.now() - Number(kept.slice(0, at));
    if (at < 1 || !(age >= 0 && age < NEXT_TTL_MS)) return null;
    return safeNext(kept.slice(at + 1));
  } catch {
    return null;
  }
}
