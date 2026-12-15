"use client";
import { useMemo, type CSSProperties } from "react";
import { useT } from "../../lib/i18n";
import { youtubeUrl } from "../../lib/utils/youtube";
import { SummaryPanel } from "../video/summary-panel";
import { useExample } from "./example-provider";
import { PlayTime } from "./play-time";

/**
 * The finished result, right under the video's line. On one side a single point hangs from its second on that line:
 * the sentence, the words that prove it. On the other, the summary it belongs to.
 */
export function RecordedResult() {
  const t = useT();
  const { analysis, video, lang } = useExample();
  const { summary, points } = analysis;
  const rest = useMemo(() => ({ ...summary, thesis: undefined }), [summary]);
  const opening = points.flatMap((section) => section.items).find((item) => item.startSeconds === video.openingSeconds);

  return (
    <div className="landing-width">
      <article
        id="exemplo"
        tabIndex={-1}
        className="example"
        aria-labelledby="result-caption"
        style={{ "--at": video.openingSeconds / video.duration } as CSSProperties}
      >
        <div className="example-proof">
          {opening && (
            <div className="result-point" lang={lang}>
              <PlayTime seconds={video.openingSeconds} />
              <p className="insight-label">{opening.label}</p>
              <p className="insight-text">{opening.text}</p>
              <blockquote lang={video.lang} className="result-words">
                {opening.evidence}
              </blockquote>
            </div>
          )}
          <p className="result-hint">{t("landing.example.hint")}</p>
        </div>
        <div className="example-summary">
          <Caption />
          <div lang={lang}>
            <p className="thesis">{summary.thesis}</p>
            <SummaryPanel summary={rest} />
          </div>
        </div>
      </article>
    </div>
  );
}

function Caption() {
  const t = useT();
  const { video, isUntranslated } = useExample();
  const [before, between, after] = t("landing.example.caption").split(/\{channel\}|\{title\}/);

  return (
    <p id="result-caption" className="credit">
      <span>
        {before}
        <span lang={video.lang}>{video.channel}</span>
        {between}
        <a href={youtubeUrl(video.id)} target="_blank" rel="noopener noreferrer" lang={video.lang}>
          {video.title}
        </a>
        {isUntranslated && ` (${t("landing.example.otherLanguage")})`}
        {after}
      </span>
    </p>
  );
}
