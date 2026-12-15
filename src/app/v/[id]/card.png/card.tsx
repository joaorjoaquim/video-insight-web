import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { translate } from "../../../../lib/i18n/translate";
import { localeOf } from "../../../../lib/shared";
import { formatDuration } from "../../../../lib/utils";
import { cleanTitle } from "../../../../lib/utils/clean-title";
import type { PublicSummary } from "../../../../types/shared";

// Colors and fonts of src/app/opengraph-image.tsx: the drawing takes inline styles only, without CSS variables.
const INK = "#0F1117";
const INK_SOFT = "#5C6370";
const PAPER = "#F2F0EA";
const PLAY = "#F2A240";

const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]/gu;
const withoutEmoji = (text: string) => text.replace(EMOJI, "").replace(/\s+/g, " ").trim();

/** The thesis fills the card: the shorter it is, the larger it is written. */
function thesisSize(thesis: string): number {
  if (thesis.length <= 45) return 112;
  if (thesis.length <= 80) return 92;
  if (thesis.length <= 120) return 80;
  if (thesis.length <= 170) return 66;
  return 54;
}

/** How long each part lasts, or the same for all when a time is missing. */
function partLengths({ sections, duration = 0 }: PublicSummary): number[] {
  const starts = sections.map((section) => section.startSeconds);
  if (!starts.every((start) => start !== undefined)) return sections.map(() => 1);
  const end = Math.max(duration, starts.at(-1)! + 1);
  return starts.map((start, index) => Math.max(1, (starts[index + 1] ?? end) - start));
}

export async function drawCard(shared: PublicSummary): Promise<ArrayBuffer> {
  const asset = (file: string) => readFile(join(process.cwd(), file));
  const [serif, mono, logo] = await Promise.all([
    asset("assets/og/InstrumentSerif-Regular.ttf"),
    asset("assets/og/IBMPlexMono-Medium.ttf"),
    asset("public/summary_videos_logo.png"),
  ]);

  const locale = localeOf(shared);
  const title = withoutEmoji(cleanTitle(shared.title));
  const thesis = withoutEmoji(shared.summary.thesis || shared.summary.text);
  const parts = shared.sections.length;
  const details = [
    `${parts} ${translate(locale, parts === 1 ? "map.part" : "map.parts")}`,
    shared.duration && formatDuration(shared.duration),
  ].filter(Boolean);

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          padding: "52px 64px 52px",
          color: INK,
          /* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */
          fontFamily: "Instrument Serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={`data:image/png;base64,${logo.toString("base64")}`} width={45} height={44} alt="" />
          <div style={{ fontSize: 34 }}>SummaryVideos</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {title && (
            <div style={{ display: "block", lineClamp: 2, fontSize: 38, lineHeight: 1.2, color: INK_SOFT }}>{title}</div>
          )}
          <div
            style={{
              display: "block",
              lineClamp: 4,
              textWrap: "balance",
              fontSize: thesisSize(thesis),
              lineHeight: 1.06,
              letterSpacing: -1.2,
            }}
          >
            {thesis}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 32,
              background: PLAY,
            }}
          >
            <svg width="22" height="26" viewBox="0 0 22 26" style={{ marginLeft: 5 }}>
              <path d="M0 0L22 13L0 26Z" fill={INK} />
            </svg>
          </div>
          <div style={{ display: "flex", flex: 1, gap: 7 }}>
            {partLengths(shared).map((length, index) => (
              <div
                key={index}
                style={{ flexGrow: length, flexBasis: 0, minWidth: 10, height: 14, borderRadius: 3, background: INK }}
              />
            ))}
          </div>
          {/* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */}
          <div style={{ fontFamily: "IBM Plex Mono", fontSize: 28 }}>{details.join(" · ")}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "IBM Plex Mono", data: mono, style: "normal", weight: 500 },
      ],
    }
  );
  return image.arrayBuffer();
}
