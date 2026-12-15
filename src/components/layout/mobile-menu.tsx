"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCardIcon,
  Github01Icon,
  DashboardSquare01Icon,
  Logout01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useT } from "../../lib/i18n";
import { REPO_URL } from "../../lib/links";
import type { User } from "../../types/auth";
import { Sheet } from "../ui/sheet";
import { UserAvatar } from "../ui/user-avatar";
import { LanguageButton, ThemeButton } from "./header-controls";

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClosed: () => void;
  user: User | null;
  credits: string;
  onLogout: () => void;
}

export default function MobileMenu({
  open,
  onOpenChange,
  onClosed,
  user,
  credits,
  onLogout,
}: MobileMenuProps) {
  const t = useT();
  const pathname = usePathname();
  const close = () => onOpenChange(false);

  // The trigger only exists on narrow screens: turning the phone or resizing past them must not leave the sheet behind.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const closeWhenWide = () => wide.matches && onOpenChange(false);
    wide.addEventListener("change", closeWhenWide);
    return () => wide.removeEventListener("change", closeWhenWide);
  }, [onOpenChange]);

  const current = (path: string) => (pathname === path ? "page" : undefined);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("nav.menu")}
      titleHidden
      closeLabel={t("nav.closeMenu")}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        onClosed();
      }}
    >
      <div className="mb-3 flex items-center gap-3 pr-12">
        <UserAvatar name={user?.name} email={user?.email} src={user?.avatarUrl} size={32} />
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-[var(--ink-1)]">
            {user?.name || t("nav.userFallback")}
          </div>
          <div className="truncate text-xs text-[var(--ink-3)]">{user?.email}</div>
        </div>
      </div>

      <nav aria-label={t("nav.menu")} className="menu-rows">
        <Link href="/dashboard" className="menu-row" aria-current={current("/dashboard")} onClick={close}>
          <HugeiconsIcon icon={DashboardSquare01Icon} size={20} aria-hidden="true" />
          {t("nav.dashboard")}
        </Link>
        <Link href="/wallet" className="menu-row" aria-current={current("/wallet")} onClick={close}>
          <HugeiconsIcon icon={CreditCardIcon} size={20} aria-hidden="true" />
          {t("nav.wallet")}
          <span className="ml-auto tabular-nums text-[var(--ink-3)]">{credits}</span>
        </Link>
        <Link href="/account" className="menu-row" aria-current={current("/account")} onClick={close}>
          <HugeiconsIcon icon={UserCircleIcon} size={20} aria-hidden="true" />
          {t("nav.account")}
        </Link>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="menu-row" onClick={close}>
          <HugeiconsIcon icon={Github01Icon} size={20} aria-hidden="true" />
          {t("nav.github")}
        </a>
      </nav>

      <div className="mt-3 flex items-center gap-2">
        <LanguageButton />
        <ThemeButton />
        <button type="button" onClick={onLogout} className="menu-logout">
          <HugeiconsIcon icon={Logout01Icon} size={18} aria-hidden="true" />
          {t("nav.logout")}
        </button>
      </div>
    </Sheet>
  );
}
