const KEY = "invite";
const MAX_LENGTH = 64;

// With the storage blocked, the code lasts until the page is loaded again.
let kept: string | null = null;

/** Takes the code out of the address, so that a reload or a failed provider does not lose it. */
export function keepInvite() {
  const code = new URLSearchParams(window.location.search).get("ref");
  if (!code || code.length > MAX_LENGTH) return;
  kept = code;
  try {
    sessionStorage.setItem(KEY, code);
  } catch {}
}

export function readInvite(): string | null {
  try {
    return kept ?? sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function forgetInvite() {
  kept = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

/** The shape of the codes the API makes. Any other may still be sent, but nothing is promised for it. */
export const looksLikeInvite = (code: string | null) => /^[0-9a-f]{8}$/.test(code ?? "");
