"use client";
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";
import { findAll, plain, type Range } from "../../lib/utils/search-text";
import { stickyTop } from "../../lib/utils/sticky-top";
import { useCurrentIndex, type Playhead } from "../../lib/video/playhead";
import { toParagraphs, type Paragraph } from "../../lib/video/transcript";
import type { InsightSection, TranscriptBlock } from "../../types/submission";
import { SeekButton } from "./seek-button";

const LEAVE_ALONE_MS = 5000;

interface TranscriptPanelProps {
  lines: TranscriptBlock[];
  parts?: InsightSection[];
  playhead: Playhead;
  onSeek: (seconds: number) => void;
  /** Whether the page scrolls to the line being spoken. */
  follow?: boolean;
  /** Language of the spoken words, when it is not the one around them. */
  spokenLang?: string;
}

export function TranscriptPanel({
  lines,
  parts,
  playhead,
  onSeek,
  follow = true,
  spokenLang,
}: TranscriptPanelProps) {
  const t = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const query = plain(useDeferredValue(search).trim().replace(/\s+/g, " "));

  const paragraphs = useMemo(() => toParagraphs(lines, parts), [lines, parts]);
  const starts = useMemo(() => paragraphs.flatMap(({ lines }) => lines.map((line) => line.at)), [paragraphs]);
  const current = useCurrentIndex(playhead, starts);
  useFollow(rootRef, current, follow && query === "");

  const matches = useMemo(() => {
    if (!query) return null;
    const found = new Map<number, Range[]>();
    for (const { index, searchable } of paragraphs) {
      const ranges = findAll(searchable, query);
      if (ranges.length) found.set(index, ranges);
    }
    return found;
  }, [paragraphs, query]);
  const total = matches ? [...matches.values()].reduce((sum, ranges) => sum + ranges.length, 0) : 0;

  // Reading selects text too: only a plain click on a line is a wish to hear it.
  const onClick = (event: MouseEvent) => {
    const at = (event.target as HTMLElement).closest<HTMLElement>("[data-at]")?.dataset.at;
    if (at && window.getSelection()?.isCollapsed !== false) onSeek(Number(at));
  };

  return (
    <div>
      <h2 className="sr-only">{t("video.tab.transcript")}</h2>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor="transcript-search" className="sr-only">
          {t("video.search")}
        </label>
        <input
          id="transcript-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("video.search")}
          autoComplete="off"
          className="field sm:max-w-xs"
        />
        <p role="status" className="text-sm text-[var(--ink-3)]">
          {matches &&
            (total
              ? t(total === 1 ? "video.search.one" : "video.search.many").replace("{n}", String(total))
              : t("video.search.none").replace("{q}", search.trim()))}
        </p>
      </div>
      <div ref={rootRef} onClick={onClick} className="reading transcript">
        {paragraphs.map((paragraph) => {
          const ranges = matches?.get(paragraph.index);
          if (matches && !ranges) return null;
          const first = paragraph.lines[0].index;
          const isHere = current >= first && current < first + paragraph.lines.length;
          return (
            <TranscriptParagraph
              key={paragraph.index}
              paragraph={paragraph}
              ranges={ranges}
              current={isHere ? current : -1}
              onSeek={onSeek}
              lang={spokenLang}
            />
          );
        })}
      </div>
    </div>
  );
}

interface TranscriptParagraphProps {
  paragraph: Paragraph;
  ranges?: Range[];
  current: number;
  onSeek: (seconds: number) => void;
  lang?: string;
}

/**
 * One text while nobody touches it, which is what a long transcript is made of. It becomes lines, each with its time,
 * under the pointer and while it is being spoken.
 */
const TranscriptParagraph = memo(function TranscriptParagraph({
  paragraph,
  ranges,
  current,
  onSeek,
  lang,
}: TranscriptParagraphProps) {
  const [isTouched, setIsTouched] = useState(false);
  const hasLines = paragraph.at !== undefined && (isTouched || current >= 0);

  return (
    <>
      {paragraph.heading && <h3>{paragraph.heading}</h3>}
      <div className="spoken" onPointerEnter={() => setIsTouched(true)}>
        {paragraph.at !== undefined && <SeekButton seconds={paragraph.at} onSeek={onSeek} />}
        <p lang={lang}>
          {hasLines
            ? paragraph.lines.map((line) => (
                <span key={line.index} data-at={line.at} data-now={line.index === current || undefined}>
                  {marked(line.text, line.offset, ranges)}{" "}
                </span>
              ))
            : marked(paragraph.text, 0, ranges)}
        </p>
      </div>
    </>
  );
});

/** A text with what the search found in it. A match may begin in one line and end in the next. */
function marked(text: string, offset: number, ranges?: Range[]): ReactNode {
  if (!ranges) return text;
  const pieces: ReactNode[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    const left = Math.max(0, start - offset);
    const right = Math.min(text.length, end - offset);
    if (left >= right) continue;
    pieces.push(text.slice(from, left), <mark key={left}>{text.slice(left, right)}</mark>);
    from = right;
  }
  return pieces.length ? [...pieces, text.slice(from)] : text;
}

/** Keeps the line being spoken in view, unless the person has just scrolled: then they are reading something else. */
function useFollow(rootRef: React.RefObject<HTMLDivElement | null>, current: number, enabled: boolean) {
  const movedAt = useRef(0);

  useEffect(() => {
    const note = () => {
      movedAt.current = Date.now();
    };
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    events.forEach((name) => window.addEventListener(name, note, { passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, note));
  }, []);

  useEffect(() => {
    if (!enabled || current < 0 || Date.now() - movedAt.current < LEAVE_ALONE_MS) return;
    const line = rootRef.current?.querySelector("[data-now]");
    if (!line) return;
    const { top, bottom } = line.getBoundingClientRect();
    const ceiling = stickyTop() + 16;
    const floor = window.innerHeight - 96;
    if (top >= ceiling && bottom <= floor) return;
    window.scrollBy({
      top: top - ceiling - (floor - ceiling) * 0.25,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }, [current, enabled, rootRef]);
}
