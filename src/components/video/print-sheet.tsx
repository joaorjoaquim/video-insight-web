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

/** public/logo-mark.svg, inline: the browser prints before a picture asked for now could arrive. */
function Mark() {
  return (
    <svg width="21" height="20" viewBox="0 0 496 484" fill="none" aria-hidden="true">
      <path
        fill="#ff8011"
        d="M15 45.4A32.5 32.5 0 0 1 64.7 17.8L277.6 150.9A30.5 30.5 0 0 1 277.6 202.6L64.7 335.7A32.5 32.5 0 0 1 15 308.1Z"
      />
      <path stroke="#684dff" strokeLinecap="round" strokeWidth="54" d="M257 64H460M352 160H460M320 255.5H460M171 351H460M83 446.5H460" />
    </svg>
  );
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
        <Mark />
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
