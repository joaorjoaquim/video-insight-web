"use client";
import { DeleteAccount } from "../../../components/account/delete-account";
import { DownloadData } from "../../../components/account/download-data";
import { LegalSentence } from "../../../components/legal/legal-links";
import PrivateHeader from "../../../components/layout/private-header";
import { useAppSelector } from "../../../core/hooks";
import { usePageTitle } from "../../../hooks/use-page-title";
import { useT } from "../../../lib/i18n";

const PROVIDER_NAME: Record<string, string> = { google: "Google", github: "GitHub", discord: "Discord" };

export default function AccountPage() {
  const t = useT();
  const user = useAppSelector((state) => state.auth.user);
  const provider = PROVIDER_NAME[user?.provider ?? ""];
  usePageTitle(t("nav.account"));

  return (
    <div className="min-h-screen bg-[var(--briefing-bg)]">
      <PrivateHeader />
      <main id="main" className="mx-auto max-w-7xl px-4 pb-24 pt-8 text-[var(--ink-1)] sm:pt-12">
        <h1 className="video-title">{t("nav.account")}</h1>
        {user ? (
          <div className="mt-2">
            <p className="break-all text-[17px]">{user.email}</p>
            <p className="text-[15px] text-[var(--ink-3)]">
              {provider ? t("account.provider").replace("{p}", provider) : t("account.password")}
            </p>
          </div>
        ) : (
          <div aria-hidden="true" className="skeleton mt-3">
            <div className="h-5 w-64 max-w-full rounded bg-[var(--rule)]" />
            <div className="mt-2 h-4 w-44 rounded bg-[var(--rule-soft)]" />
          </div>
        )}

        <div className="mt-12 grid max-w-[640px] gap-12">
          <section>
            <h2 className="text-[17px] font-semibold">{t("account.data")}</h2>
            <p className="mb-4 mt-1 text-[15px] leading-relaxed text-[var(--ink-2)]">{t("account.data.text")}</p>
            <DownloadData />
          </section>
          {user && (
            <section>
              <h2 className="text-[17px] font-semibold">{t("account.delete")}</h2>
              <p className="mb-4 mt-1 text-[15px] leading-relaxed text-[var(--ink-2)]">{t("account.delete.text")}</p>
              <DeleteAccount email={user.email} />
            </section>
          )}
          <LegalSentence text="legal.read" className="text-[15px] text-[var(--ink-3)]" />
        </div>
      </main>
    </div>
  );
}
