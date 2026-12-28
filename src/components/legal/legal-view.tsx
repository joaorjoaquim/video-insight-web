"use client";
import Link from "next/link";
import { CONTROLLER } from "../../content/legal/controller";
import type { LegalText } from "../../content/legal/types";
import { usePageTitle } from "../../hooks/use-page-title";
import { useI18n, useT } from "../../lib/i18n";
import { LOCALE_TAG } from "../../lib/i18n/config";
import { Brand } from "../layout/brand";
import { LanguageButton, ThemeButton } from "../layout/header-controls";

// The only addresses the texts carry: the contact and two pages of other companies. Nothing is found by pattern.
const LINKS: Record<string, string> = {
  [CONTROLLER.contact]: `mailto:${CONTROLLER.contact}`,
  "policies.google.com/privacy": "https://policies.google.com/privacy",
  "youtube.com/t/terms": "https://youtube.com/t/terms",
};
const ADDRESSES = Object.keys(LINKS).filter(Boolean);

function linked(text: string) {
  const parts: Array<string | { address: string }> = [text];
  for (const address of ADDRESSES) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      if (typeof part !== "string" || !part.includes(address)) continue;
      const pieces = part.split(address);
      parts.splice(i, 1, ...pieces.flatMap((piece, n) => (n === 0 ? [piece] : [{ address }, piece])));
    }
  }
  return parts.map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <a key={i} href={LINKS[part.address]} className="text-link">
        {part.address}
      </a>
    )
  );
}

export function LegalView({ text, date }: { text: LegalText; date: string }) {
  const t = useT();
  const { locale } = useI18n();
  const { title, sections } = text[locale];
  usePageTitle(title);
  const day = new Date(`${date}T12:00:00Z`).toLocaleDateString(LOCALE_TAG[locale], { dateStyle: "long" });

  return (
    <div className="min-h-dvh bg-[var(--briefing-bg)] text-[var(--ink-1)]">
      <header className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="header-brand">
          <Brand />
        </Link>
        <div className="flex items-center gap-1">
          <LanguageButton />
          <ThemeButton />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:pt-12">
        <h1 className="video-title">{title}</h1>
        <p className="mt-2 text-[15px] text-[var(--ink-3)]">
          <time dateTime={date}>{t("legal.date").replace("{day}", day)}</time>
        </p>
        <div className="mt-10 grid max-w-[68ch] gap-10">
          {sections.map(({ title: heading, text: body, rows, after }) => (
            <section key={heading}>
              <h2 className="text-[20px] font-semibold">{heading}</h2>
              <p className="reading mt-2">{linked(body)}</p>
              {rows && (
                <dl className="legal-rows">
                  {rows.map(([what, detail]) => (
                    <div key={what}>
                      <dt>{what}</dt>
                      <dd>{linked(detail)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {after && <p className="reading mt-3">{linked(after)}</p>}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
