"use client";
import { useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useSubmitVideo } from "../../lib/api/hooks";
import { gotNoAnswer } from "../../lib/api/poll-trouble";
import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { useI18n } from "../../lib/i18n";
import { LOCALE_TAG } from "../../lib/i18n/config";
import type { TranslationKey } from "../../lib/i18n/locales/en";

const REFUSALS: Record<string, TranslationKey> = {
  UNSUPPORTED_URL: "composer.error.notYoutube",
  INSUFFICIENT_CREDITS: "composer.error.noCredits",
  TOO_MANY_IN_PROGRESS: "composer.error.tooMany",
  RATE_LIMITED: "composer.error.rateLimited",
};

function reasonOf(error: unknown): TranslationKey {
  if (gotNoAnswer(error)) return "composer.error.noAnswer";
  const code = isAxiosError(error) ? error.response?.data?.code : undefined;
  return REFUSALS[code] ?? "composer.error.generic";
}

export interface VideoPreview {
  title?: string;
  thumbnail?: string;
}

/** One submission at a time, from wherever it starts: the field, "try again" on a failed card, or the example. */
export function useSubmission() {
  const { locale } = useI18n();
  const mutation = useSubmitVideo();
  const busy = useRef(false);
  const [error, setError] = useState<TranslationKey | null>(null);

  const submit = async (videoUrl: string, preview?: VideoPreview): Promise<VideoSummary | null> => {
    if (busy.current) return null;
    // Read at the press, not at the failure: a request that left and then lost its connection may have arrived.
    if (navigator.onLine === false) {
      setError("composer.error.offline");
      return null;
    }
    busy.current = true;
    setError(null);
    try {
      return await mutation.mutateAsync({ videoUrl, language: LOCALE_TAG[locale], ...preview });
    } catch (refusal) {
      setError(reasonOf(refusal));
      return null;
    } finally {
      busy.current = false;
    }
  };

  return { submit, isSending: mutation.isPending, error, setError };
}

export type Submission = ReturnType<typeof useSubmission>;
