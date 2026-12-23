import type { TranslationKey } from "../../lib/i18n/locales/en";

interface Failure {
  reason: TranslationKey;
  /** Whether sending the same link again may end differently. */
  canRetry: boolean;
}

const FAILURES: Record<string, Failure> = {
  VIDEO_INACCESSIBLE: { reason: "failure.inaccessible", canRetry: false },
  VIDEO_TOO_LONG: { reason: "failure.tooLong", canRetry: false },
  DAILY_CAP_REACHED: { reason: "failure.dailyCap", canRetry: false },
  ALL_TRANSCRIPT_PROVIDERS_FAILED: { reason: "failure.noTranscript", canRetry: true },
  NO_SPEECH: { reason: "failure.noSpeech", canRetry: false },
  // Pressing at once meets the same limit, and each try spends the person's minutes of the day.
  PROVIDER_BUSY: { reason: "failure.busy", canRetry: false },
  ANALYSIS_FAILED: { reason: "failure.analysis", canRetry: true },
  PROCESSING_TIMEOUT: { reason: "failure.timeout", canRetry: true },
};

export const failureOf = (code: string | undefined): Failure =>
  FAILURES[code ?? ""] ?? { reason: "failure.other", canRetry: true };
