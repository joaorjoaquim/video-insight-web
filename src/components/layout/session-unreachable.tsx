"use client";
import { useT } from "../../lib/i18n";
import { Brand } from "./brand";

/** Shown in place of a private page when the session check got no answer. */
export default function SessionUnreachable() {
  const t = useT();

  return (
    <main id="main" className="flex min-h-screen flex-col bg-[var(--briefing-bg)] px-6 py-5 text-[var(--ink-1)]">
      <Brand />
      <div role="alert" className="m-auto max-w-[40ch] pb-24">
        <h1 className="text-[2rem] leading-tight tracking-[-0.015em] font-[family-name:var(--font-display-br)]">
          {t("session.unreachable.title")}
        </h1>
        <p className="mt-3 leading-relaxed text-[var(--ink-2)]">{t("session.unreachable.text")}</p>
        <button type="button" className="outline-button mt-6" onClick={() => window.location.reload()}>
          {t("common.retry")}
        </button>
      </div>
    </main>
  );
}
