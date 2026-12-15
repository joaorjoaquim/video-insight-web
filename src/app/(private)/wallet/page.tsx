"use client";
import type { ReactNode } from "react";
import PrivateHeader from "../../../components/layout/private-header";
import { History } from "../../../components/credits/history";
import { Invite } from "../../../components/credits/invite";
import { RedeemCode } from "../../../components/credits/redeem-code";
import { VIDEO_PRICE } from "../../../components/submissions/use-submission";
import { useAppSelector } from "../../../core/hooks";
import { usePageTitle } from "../../../hooks/use-page-title";
import { useI18n, useT } from "../../../lib/i18n";
import { REPO_URL } from "../../../lib/links";
import { nextRestore } from "../../../lib/utils/next-restore";

// The balance everybody goes back to once a week (WEEKLY_CREDIT_FLOOR in the API).
const WEEKLY_FLOOR = 100;

export default function CreditsPage() {
  const t = useT();
  const { locale } = useI18n();
  const credits = useAppSelector((state) => state.auth.user?.credits);
  usePageTitle(t("nav.wallet"));

  return (
    <div className="min-h-screen bg-[var(--briefing-bg)]">
      <PrivateHeader />
      <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-8 text-[var(--ink-1)] sm:pt-12">
        <h1 className="video-title">{t("nav.wallet")}</h1>

        {typeof credits === "number" ? (
          <div className="mt-2">
            <p className="balance">{credits}</p>
            <p className="mt-3 text-[17px] leading-relaxed">{enoughFor(Math.floor(credits / VIDEO_PRICE))}</p>
            <p className="text-[15px] leading-relaxed text-[var(--ink-3)]">
              {t(credits < WEEKLY_FLOOR ? "credits.restore.below" : "credits.restore.above").replace(
                "{day}",
                nextRestore(locale)
              )}
            </p>
          </div>
        ) : (
          <div aria-hidden="true" className="skeleton mt-4">
            <div className="h-24 w-44 rounded-xl bg-[var(--rule)]" />
            <div className="mt-5 h-5 w-72 max-w-full rounded bg-[var(--rule-soft)]" />
          </div>
        )}

        <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="history-title">
            <h2 id="history-title" className="section-title">
              {t("credits.history")}
            </h2>
            <History />
          </section>

          <div className="grid content-start gap-10">
            <Block title={t("credits.invite")} text={t("credits.invite.text")}>
              <Invite />
            </Block>
            <Block title={t("credits.code")}>
              <RedeemCode />
            </Block>
            <Block title={t("credits.open")} text={t("credits.open.text")}>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="quiet-button -ml-2.5 inline-flex items-center">
                {t("credits.open.link")}
              </a>
            </Block>
          </div>
        </div>
      </main>
    </div>
  );

  function enoughFor(videos: number): string {
    if (videos === 0) return t("credits.enough.none");
    return t(videos === 1 ? "credits.enough.one" : "credits.enough.many")
      .replace("{n}", String(videos))
      .replace("{price}", String(VIDEO_PRICE));
  }
}

function Block({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {text && <p className="mt-1 text-[15px] leading-relaxed text-[var(--ink-2)]">{text}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}
