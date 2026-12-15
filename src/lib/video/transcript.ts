import type { InsightSection, Submission, TranscriptBlock } from "../../types/submission";
import { plain } from "../utils/search-text";

const PARAGRAPH_SECONDS = 45;
const PARAGRAPH_CHARS = 420;
// Captions may come without punctuation: no paragraph waits for the end of a sentence beyond this.
const LONGEST_PARAGRAPH = 700;

export interface Line {
  text: string;
  /** Position in the whole transcript, and of the text inside its paragraph. */
  index: number;
  offset: number;
  at?: number;
}

export interface Paragraph {
  index: number;
  /** Title of the part of the video that starts here. */
  heading?: string;
  at?: number;
  lines: Line[];
  text: string;
  /** The text to search in: without case or accents, as long as the original. */
  searchable: string;
}

export function toSeconds(time: string): number | undefined {
  if (!/^\d+(:\d{2}){1,2}$/.test(time)) return undefined;
  return time.split(":").reduce((total, piece) => total * 60 + Number(piece), 0);
}

/**
 * Times the API measured, and not ones it once worked out from the length of the text: those send people to the
 * wrong second, so an old row without a known source of times gets none.
 */
export function hasRealTimes(video: Submission): boolean {
  return (
    (video.analysisVersion ?? 0) >= 2 ||
    ["gemini", "supadata"].includes(video.processingProvider ?? "")
  );
}

export function linesOf(video: Submission): TranscriptBlock[] {
  if (video.transcript?.length) {
    return hasRealTimes(video) ? video.transcript : video.transcript.map(({ text }) => ({ time: "", text }));
  }
  const sentences = video.transcription?.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [];
  return sentences.map((text) => ({ time: "", text: text.trim() })).filter(({ text }) => text);
}

/** Joins the short lines of speech in paragraphs, cut at the end of a sentence and wherever a part begins. */
export function toParagraphs(
  lines: TranscriptBlock[],
  parts: Array<Pick<InsightSection, "title" | "startSeconds">> = []
): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const pending = parts.filter((part) => part.startSeconds !== undefined);
  let current: Paragraph | undefined;
  let length = 0;
  let sentenceEnded = true;

  lines.forEach(({ time, text }, index) => {
    const at = toSeconds(time);
    let heading: string | undefined;
    while (pending.length && at !== undefined && pending[0].startSeconds! <= at) heading = pending.shift()!.title;

    const isLong =
      length >= PARAGRAPH_CHARS ||
      (at !== undefined && current?.at !== undefined && at - current.at >= PARAGRAPH_SECONDS);
    if (!current || heading || (isLong && sentenceEnded) || length >= LONGEST_PARAGRAPH) {
      current = { index: paragraphs.length, heading, at, lines: [], text: "", searchable: "" };
      paragraphs.push(current);
      length = 0;
    }
    const spoken = text.normalize("NFC");
    current.lines.push({ text: spoken, index, offset: length, at });
    length += spoken.length + 1;
    sentenceEnded = /[.!?…]["”')]*$/.test(spoken.trim());
  });

  for (const paragraph of paragraphs) {
    paragraph.text = paragraph.lines.map((line) => line.text).join(" ");
    paragraph.searchable = plain(paragraph.text);
  }
  return paragraphs;
}
