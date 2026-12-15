"use client";
import { useMemo } from "react";
import { useI18n, useT } from "../../lib/i18n";
import { useCurrentStart, type Playhead } from "../../lib/video/playhead";
import { sectionTitle } from "../../lib/video/section-title";
import type { InsightSection } from "../../types/submission";
import { SeekButton } from "./seek-button";

interface InsightsPanelProps {
  sections: InsightSection[];
  onSeek: (seconds: number) => void;
  /** Marks the point being played. */
  playhead?: Playhead;
  /** Every time of the video, when `sections` holds only some of its points: a point ends where the next one begins. */
  times?: number[];
  openEvidence?: boolean;
  /** Language of the spoken words, when it is not the one around them. */
  spokenLang?: string;
}

/** What is worth remembering, part by part. Each point keeps the words that prove it one press away. */
export function InsightsPanel({
  sections,
  onSeek,
  playhead,
  times,
  openEvidence = false,
  spokenLang,
}: InsightsPanelProps) {
  const t = useT();
  const { locale } = useI18n();
  const filled = sections.filter((section) => section.items.length > 0);
  const ownTimes = useMemo(
    () => sections.flatMap((section) => [section.startSeconds, ...section.items.map((item) => item.startSeconds)]),
    [sections]
  );
  const current = useCurrentStart(playhead, times ?? ownTimes);

  return (
    <div>
      <h2 className="sr-only">{t("video.tab.insights")}</h2>
      {!filled.length && <p className="text-[var(--ink-2)]">{t("video.insights.none")}</p>}
      {filled.map((section, index) => (
        <section key={index} className="insight-part">
          <h3>{sectionTitle(section.title, locale)}</h3>
          <ul>
            {section.items.map((item, position) => (
              <li key={position} className="insight">
                <div className="insight-time">
                  {item.startSeconds !== undefined && (
                    <SeekButton seconds={item.startSeconds} onSeek={onSeek} isCurrent={item.startSeconds === current} />
                  )}
                </div>
                <div className="min-w-0">
                  {item.label && <p className="insight-label">{item.label}</p>}
                  <p className="insight-text">{item.text}</p>
                  {item.evidence && (
                    <details className="evidence" open={openEvidence}>
                      <summary>{t("video.evidence")}</summary>
                      <blockquote lang={spokenLang}>{item.evidence}</blockquote>
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
