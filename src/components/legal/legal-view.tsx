"use client";
import Link from "next/link";
import type { LegalText } from "../../content/legal/types";
import { usePageTitle } from "../../hooks/use-page-title";
import { useI18n, useT } from "../../lib/i18n";
import { LOCALE_TAG } from "../../lib/i18n/config";
import { Brand } from "../layout/brand";
import { LanguageButton, ThemeButton } from "../layout/header-controls";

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
              <p className="reading mt-2">{body}</p>
              {rows && (
                <dl className="legal-rows">
                  {rows.map(([what, detail]) => (
                    <div key={what}>
                      <dt>{what}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {after && <p className="reading mt-3">{after}</p>}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
