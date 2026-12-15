"use client";
import type { ReactNode } from "react";
import { clsx } from "clsx";
import { useTheme } from "../../hooks/use-theme";
import { preloadLocale, useI18n, useT } from "../../lib/i18n";

// Drawn here instead of taken from the icon package, which the landing page would otherwise load for two icons.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/**
 * Shows both languages, with the one of the page as the strong one, so that nobody reads it backwards. One control:
 * a press changes the language, and its name says to which.
 */
export function LanguageButton({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const other = locale === "en" ? "pt-br" : "en";
  const preload = () => preloadLocale(other);
  return (
    <button
      type="button"
      onPointerEnter={preload}
      onFocus={preload}
      onClick={() => setLocale(other)}
      aria-label={t("lang.switchTo")}
      className={clsx("header-control header-control-text", className)}
    >
      <span className="lang-code" data-on={locale === "pt-br" || undefined}>
        PT
      </span>{" "}
      <span className="lang-code" data-on={locale === "en" || undefined}>
        EN
      </span>
    </button>
  );
}

/** Both faces are in the markup and CSS shows the one that applies, so the server's HTML is right in either theme. */
export function ThemeButton({ className }: { className?: string }) {
  const { toggleTheme } = useTheme();
  const t = useT();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={clsx("header-control", className)}
    >
      <span className="dark:hidden">
        <Icon>
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </Icon>
        <span className="sr-only">{t("nav.theme.toDark")}</span>
      </span>
      <span className="hidden dark:inline">
        <Icon>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </Icon>
        <span className="sr-only">{t("nav.theme.toLight")}</span>
      </span>
    </button>
  );
}
