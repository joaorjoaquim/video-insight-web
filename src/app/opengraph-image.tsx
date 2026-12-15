import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DEFAULT_LOCALE } from "../lib/i18n/config";
import { translate } from "../lib/i18n/translate";

// Social card, generated once at build. Satori renders inline styles only (no CSS variables, no next/font), so the
// house tokens are written as hex values from globals.css and the fonts are read from assets/og (OFL, unmodified).
// Layout: docs/audit/2026-12-14/T2.13-card-shape.md.
export const alt = translate(DEFAULT_LOCALE, "meta.card.alt");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0F1117";
const EYEBROW = "#5C6370";
const PAPER = "#F2F0EA";
const PLAY = "#F2A240";
const RULE = "rgba(15, 17, 23, 0.12)";

export default async function OpengraphImage() {
  const asset = (file: string) => readFile(join(process.cwd(), file));
  const [serif, serifItalic, mono, logo] = await Promise.all([
    asset("assets/og/InstrumentSerif-Regular.ttf"),
    asset("assets/og/InstrumentSerif-Italic.ttf"),
    asset("assets/og/IBMPlexMono-Medium.ttf"),
    asset("public/summary_videos_logo.png"),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const t = (key: Parameters<typeof translate>[1]) => translate(DEFAULT_LOCALE, key);

  const lead = t("landing.hero.headline").split(" ");
  const accent = t("landing.hero.headlineAccent");
  const tail = t("landing.hero.headlineSuffix").split(" ");
  const eyebrow = t("landing.hero.note").replace(/\.$/, "").toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          padding: "64px 72px 56px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={logoSrc} width={49} height={48} alt="" />
          {/* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */}
          <div style={{ fontFamily: "Instrument Serif", fontSize: 36, color: INK }}>SummaryVideos</div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            columnGap: 18,
            maxWidth: 1056,
            /* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */
            fontFamily: "Instrument Serif",
            fontSize: 88,
            lineHeight: 1.04,
            letterSpacing: -1.76,
            color: INK,
          }}
        >
          {lead.map((word, i) => (
            <span key={`l${i}`}>{word}</span>
          ))}
          <span
            style={{
              display: "flex",
              flexDirection: "column",
              /* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */
              fontFamily: "Instrument Serif Italic",
            }}
          >
            <span>{accent}</span>
            <span style={{ height: 6, marginTop: 4, borderRadius: 3, background: PLAY }} />
          </span>
          {tail.map((word, i) => (
            <span key={`t${i}`}>{word}</span>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ height: 1, background: RULE, marginBottom: 28 }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              /* vi-allow:inline-font Satori renders inline styles only; no CSS, no next/font */
              fontFamily: "IBM Plex Mono",
              fontSize: 20,
              letterSpacing: 2.8,
              color: EYEBROW,
            }}
          >
            <span>{eyebrow}</span>
            <span>SUMMARYVIDEOS.COM</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Instrument Serif Italic", data: serifItalic, style: "italic", weight: 400 },
        { name: "IBM Plex Mono", data: mono, style: "normal", weight: 500 },
      ],
    }
  );
}
