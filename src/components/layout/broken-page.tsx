import { useLayoutEffect } from "react";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { startTheme } from "../../lib/theme";
import { MessagePage } from "./message-page";

interface BrokenPageProps {
  t: (key: TranslationKey) => string;
  digest?: string;
  onRetry: () => void;
}

/** What error.tsx and global-error.tsx show. */
export function BrokenPage({ t, digest, onRetry }: BrokenPageProps) {
  // After an error on the server, Next sends an empty page and the whole document is drawn here, layout included.
  useLayoutEffect(startTheme, []);

  return (
    <MessagePage role="alert" title={t("error.title")} text={t("error.text")}>
      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" className="outline-button" onClick={onRetry}>
          {t("common.retry")}
        </button>
        {/* A full load on purpose: the router may be what broke, and from "/" a client link would go nowhere. */}
        <a href="/" className="quiet-button inline-flex items-center">
          {t("common.home")}
        </a>
      </div>
      {digest && (
        <p className="mt-6 font-[family-name:var(--font-mono-br)] text-[13px] text-[var(--ink-3)]">
          {t("error.code").replace("{code}", digest)}
        </p>
      )}
    </MessagePage>
  );
}
