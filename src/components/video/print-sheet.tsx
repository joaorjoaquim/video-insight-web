"use client";
import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { useI18n, useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils";
import { cleanTitle } from "../../lib/utils/clean-title";
import { formatSubmissionDate } from "../../lib/utils/date-formatter";
import { youtubeAt } from "../../lib/utils/youtube";
import { sectionTitle } from "../../lib/video/section-title";
import type { Submission } from "../../types/submission";
import { PrintMap } from "./print-map";

/** The video on paper, or in a PDF. It exists only while the browser prints, however the printing started. */
export function PrintSheet({ video }: { video: Submission }) {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    // The browser takes its picture as soon as this returns, so React may not leave the sheet for later.
    const show = () => flushSync(() => setIsPrinting(true));
    const hide = () => setIsPrinting(false);
    window.addEventListener("beforeprint", show);
    window.addEventListener("afterprint", hide);
    return () => {
      window.removeEventListener("beforeprint", show);
      window.removeEventListener("afterprint", hide);
    };
  }, []);

  return isPrinting ? createPortal(<Sheet video={video} />, document.body) : null;
}

function Sheet({ video }: { video: Submission }) {
  const t = useT();
  const { locale } = useI18n();
  const { summary, insights, videoUrl } = video;
  const parts = (insights?.sections ?? []).filter((section) => section.items.length > 0);
  const details = [
    typeof video.duration === "number" && video.duration > 0 && formatDuration(video.duration),
    formatSubmissionDate(video.createdAt, locale),
  ].filter(Boolean);
  const time = (seconds: number | undefined) =>
    seconds === undefined ? null : <a href={youtubeAt(videoUrl, seconds)}>{formatDuration(seconds)}</a>;

  return (
    <article className="print-sheet">
      <header>
        <img src="/logo-mark.webp" alt="" width={21} height={20} />
        <span>SummaryVideos</span>
        <span className="print-details">{details.join(" · ")}</span>
      </header>
      <h1>{cleanTitle(video.title)}</h1>
      <p className="print-link">
        <a href={videoUrl}>{videoUrl}</a>
      </p>
      {summary?.thesis && <p className="print-thesis">{summary.thesis}</p>}
      {summary?.text && (
        <section className="print-summary">
          {summary.text.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </section>
      )}
      {parts.length > 1 && (
        <section className="print-index">
          <h2>{t("video.parts")}</h2>
          <ol>
            {parts.map((part, index) => (
              <li key={index}>
                {time(part.startSeconds)}
                <span>{sectionTitle(part.title, locale)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <PrintMap map={video.mindMap} title={cleanTitle(video.title)} videoUrl={videoUrl} />
      {parts.map((part, index) => (
        <section key={index} className="print-part">
          <h2>{sectionTitle(part.title, locale)}</h2>
          {part.items.map((item, position) => (
            <div key={position} className="print-point">
              <div>{time(item.startSeconds)}</div>
              <div>
                {item.label && <h3>{item.label}</h3>}
                <p>{item.text}</p>
                {item.evidence && <blockquote>{item.evidence}</blockquote>}
              </div>
            </div>
          ))}
        </section>
      ))}
      <footer>{t("video.print.foot")}</footer>
    </article>
  );
}
