import { isAxiosError } from "axios";
import type { AuthError, AuthMode } from "../../types/auth";

/** CORS hides the Retry-After header from the page, so the wait comes from the text of the answer. */
function waitIn(message: string): AuthError["wait"] {
  const [, amount, unit] = message.match(/retry in (\d+) (second|minute|hour)s?/) ?? [];
  return Number(amount) ? { amount: Number(amount), unit } : undefined;
}

export function toAuthError(error: unknown, mode: AuthMode): AuthError {
  if (!isAxiosError(error)) return { code: "server" };
  if (!error.response) return { code: "offline" };

  const { status, data } = error.response;
  const message = String(data?.message);
  if (status === 400 && message.startsWith("body/email")) return { code: "email" };
  if (status === 400 && message.startsWith("body/password")) {
    return { code: mode === "login" ? "credentials" : "password" };
  }
  if (status === 401) return { code: "credentials" };
  if (status === 409) return { code: "taken" };
  if (status === 429) return { code: "limited", wait: waitIn(message) };
  return { code: "server" };
}
