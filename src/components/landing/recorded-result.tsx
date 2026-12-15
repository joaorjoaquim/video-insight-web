"use client";
import { useMemo } from "react";
import { useT } from "../../lib/i18n";
import { youtubeUrl } from "../../lib/utils/youtube";
import { SummaryPanel } from "../video/summary-panel";
import { useExample } from "./example-provider";
import { PlayTime } from "./play-time";

/** The finished result that opens the page: what it is, the thesis, one point with its words and its second, the summary. */
export function RecordedResult() {
  const t = useT();
  const { analysis, video, lang } = useExample();
  const { summary, points } = analysis;
  const rest = useMemo(() => ({ ...summary, thesis: undefined }), [summary]);
  const opening = points.flatMap((section) => section.items).find((item) => item.startSeconds === video.openingSeconds);

  return (
    <article id="exemplo" tabIndex={-1} className="result" aria-labelledby="result-caption">
      <Caption />
      <div lang={lang}>
        <p className="thesis">{summary.thesis}</p>
        {opening && (
          <div className="result-point">
            <PlayTime seconds={video.openingSeconds} />
            <div>
              <p className="insight-label">{opening.label}</p>
              <p className="insight-text">{opening.text}</p>
              <blockquote lang={video.lang} className="result-words">
                {opening.evidence}
              </blockquote>
            </div>
          </div>
        )}
      </div>
      <p className="result-hint">{t("landing.example.hint")}</p>
      <div lang={lang}>
        <SummaryPanel summary={rest} />
      </div>
    </article>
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
