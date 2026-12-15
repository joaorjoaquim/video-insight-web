"use client";
import { useEffect, useState } from "react";
import { useI18n, useT } from "../../lib/i18n";
import type { VideoTab } from "../../lib/video/to-markdown";
import type { Submission } from "../../types/submission";

type What = "tab" | "all";

export function VideoActions({ video, tab }: { video: Submission; tab: VideoTab }) {
  const t = useT();
  const { locale } = useI18n();
  const [result, setResult] = useState<{ what: What; ok: boolean } | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async (what: What) => {
    try {
      const { toMarkdown } = await import("../../lib/video/to-markdown");
      await navigator.clipboard.writeText(toMarkdown(video, what === "all" ? "all" : tab, locale));
      setResult({ what, ok: true });
    } catch {
      setResult({ what, ok: false });
    }
  };

  const label = (what: What, idle: string) =>
    result?.what === what ? t(result.ok ? "video.copied" : "video.copyFailed") : idle;

  return (
    <div className="video-actions">
      <button type="button" className="quiet-button" onClick={() => copy("tab")}>
        {label("tab", t("video.copyTab"))}
      </button>
      <button type="button" className="quiet-button" onClick={() => copy("all")}>
        {label("all", t("video.copyAll"))}
      </button>
      <button type="button" className="quiet-button" onClick={() => window.print()}>
        {t("video.pdf")}
      </button>
      <p role="status" className="sr-only">
        {result && t(result.ok ? "video.copied" : "video.copyFailed")}
      </p>
    </div>
  );
}
