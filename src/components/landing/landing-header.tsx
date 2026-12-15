"use client";
import { useHeaderRule } from "../../hooks/use-header-rule";
import { useT } from "../../lib/i18n";
import { REPO_URL } from "../../lib/links";
import { Brand } from "../layout/brand";
import { LanguageButton, ThemeButton } from "../layout/header-controls";
import { AuthButton } from "./auth-button";

export function LandingHeader() {
  const t = useT();
  const scrolled = useHeaderRule();

  return (
    <header data-sticks className="site-header" data-scrolled={scrolled || undefined}>
      <div className="landing-width flex h-14 items-center justify-between">
        <Brand compact />
        <nav aria-label={t("nav.main")} className="flex items-center gap-2 sm:gap-3">
          <span className="mr-2 hidden sm:block">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="nav-link">
              {t("nav.github")}
            </a>
          </span>
          <LanguageButton />
          <ThemeButton />
          <AuthButton mode="login" className="header-signin">
            {t("nav.signIn")}
          </AuthButton>
        </nav>
      </div>
    </header>
  );
}
