"use client";
import { useMemo } from "react";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils/format-duration";
import { useCurrentIndex, type Playhead } from "../../lib/video/playhead";
import type { InsightSection } from "../../types/submission";

interface PartsListProps {
  sections: InsightSection[];
  playhead: Playhead;
  onSeek: (seconds: number) => void;
}

/** The video's parts, in order. Each one plays from where it begins, and the one playing is marked. */
export function PartsList({ sections, playhead, onSeek }: PartsListProps) {
  const t = useT();
  const parts = useMemo(
    () => sections.flatMap(({ title, startSeconds }) => (startSeconds === undefined ? [] : [{ title, startSeconds }])),
    [sections]
  );
  const starts = useMemo(() => parts.map((part) => part.startSeconds), [parts]);
  const current = useCurrentIndex(playhead, starts);
  if (!parts.length) return null;

  return (
    <nav className="parts" aria-labelledby="parts-title">
      <h2 id="parts-title" className="section-title">
        {t("video.parts")}
      </h2>
      <ol>
        {parts.map((part, index) => (
          <li key={part.startSeconds}>
            <button
              type="button"
              aria-current={index === current || undefined}
              onClick={() => onSeek(part.startSeconds)}
            >
              <span className="part-time">{formatDuration(part.startSeconds)}</span>
              <span className="min-w-0">{part.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
