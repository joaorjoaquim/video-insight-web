"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useAppDispatch, useAppSelector } from "../../core/hooks";
import { logoutUser } from "../../core/slices/authSlice";
import { useHeaderRule } from "../../hooks/use-header-rule";
import { useT } from "../../lib/i18n";
import { AccountMenu } from "./account-menu";
import { Brand } from "./brand";
import { LanguageButton, ThemeButton } from "./header-controls";

const loadMenu = () => import("./mobile-menu");
const MobileMenu = dynamic(loadMenu, { ssr: false });

export default function PrivateHeader() {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const scrolled = useHeaderRule();
  const [menuOpen, setMenuOpen] = useState(false);
  // The sheet's code loads on its own; once asked for, it stays mounted so that closing can animate.
  const [menuWanted, setMenuWanted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1500));
    idle(() => void loadMenu());
  }, []);

  const credits = typeof user?.credits === "number" ? String(user.credits) : "–";

  const handleLogout = () => {
    dispatch(logoutUser());
    router.push("/");
  };

  const navLink = (path: string, label: string, detail?: string) => (
    <Link
      href={path}
      className="nav-link"
      aria-current={pathname === path ? "page" : undefined}
    >
      {label}
      {detail && <span className="ml-1.5 tabular-nums text-[var(--ink-3)]">{detail}</span>}
    </Link>
  );

  return (
    <header data-sticks className="site-header" data-scrolled={scrolled || undefined}>
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/dashboard" className="header-brand" aria-label="SummaryVideos">
          <Brand />
        </Link>

        <nav aria-label={t("nav.main")} className="hidden items-center gap-6 md:flex">
          {navLink("/dashboard", t("nav.dashboard"))}
          {navLink("/wallet", t("nav.wallet"), credits)}
          <span className="flex items-center gap-2">
            <LanguageButton />
            <ThemeButton />
            <AccountMenu user={user} onLogout={handleLogout} />
          </span>
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <Link
            href="/wallet"
            className="header-control header-balance"
            aria-label={`${t("nav.wallet")}: ${credits} ${t("nav.credits")}`}
          >
            <span className="tabular-nums">{credits}</span>
            <span className="text-[var(--ink-3)]">{t("nav.credits")}</span>
          </Link>
          <button
            ref={triggerRef}
            type="button"
            className="header-control"
            aria-label={t("nav.openMenu")}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onPointerDown={() => void loadMenu()}
            onClick={() => {
              setMenuWanted(true);
              setMenuOpen(true);
            }}
          >
            <HugeiconsIcon icon={Menu01Icon} size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuWanted && (
        <MobileMenu
          open={menuOpen}
          onOpenChange={setMenuOpen}
          onClosed={() => triggerRef.current?.focus()}
          user={user}
          credits={credits}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
}
