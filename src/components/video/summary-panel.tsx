"use client";
import { useMemo } from "react";
import { useT } from "../../lib/i18n";
import type { Summary } from "../../types/submission";

const SENTENCES_PER_PARAGRAPH = 3;

// Older analyses are a single block: it is cut in paragraphs to be readable, and no word of it changes.
function paragraphsOf(text: string): string[] {
  const paragraphs = text.split(/\n{2,}/).filter((paragraph) => paragraph.trim());
  if (paragraphs.length !== 1) return paragraphs;

  const sentences = text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) ?? [text];
  if (sentences.length <= SENTENCES_PER_PARAGRAPH + 1 || sentences.join("") !== text) return paragraphs;
  const cut: string[] = [];
  for (let i = 0; i < sentences.length; i += SENTENCES_PER_PARAGRAPH) {
    cut.push(sentences.slice(i, i + SENTENCES_PER_PARAGRAPH).join(""));
  }
  return cut;
}

export function SummaryPanel({ summary }: { summary?: Summary }) {
  const t = useT();
  const paragraphs = useMemo(() => paragraphsOf(summary?.text ?? ""), [summary?.text]);

  return (
    <article className="reading">
      <h2 className="sr-only">{t("video.tab.summary")}</h2>
      {summary?.thesis && <p className="thesis">{summary.thesis}</p>}
      {paragraphs.length ? (
        paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
      ) : (
        <p className="text-[var(--ink-2)]">{t("video.summary.none")}</p>
      )}
      {!!summary?.topics?.length && (
        <p className="topics">
          <span className="sr-only">{t("video.topics")}: </span>
          {summary.topics.join("\u00a0· ")}
        </p>
      )}
    </article>
  );
}
