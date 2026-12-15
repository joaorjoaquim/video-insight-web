"use client";
import { useI18n, useT } from "../../lib/i18n";
import { sectionTitle } from "../../lib/video/section-title";
import type { InsightSection } from "../../types/submission";
import { SeekButton } from "./seek-button";

interface InsightsPanelProps {
  sections: InsightSection[];
  onSeek: (seconds: number) => void;
}

/** What is worth remembering, part by part. Each point keeps the words that prove it one press away. */
export function InsightsPanel({ sections, onSeek }: InsightsPanelProps) {
  const t = useT();
  const { locale } = useI18n();
  const filled = sections.filter((section) => section.items.length > 0);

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
                  {item.startSeconds !== undefined && <SeekButton seconds={item.startSeconds} onSeek={onSeek} />}
                </div>
                <div className="min-w-0">
                  {item.label && <p className="insight-label">{item.label}</p>}
                  <p className="insight-text">{item.text}</p>
                  {item.evidence && (
                    <details className="evidence">
                      <summary>{t("video.evidence")}</summary>
                      <blockquote>{item.evidence}</blockquote>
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
