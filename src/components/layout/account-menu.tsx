"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  CreditCardIcon,
  Github01Icon,
  Logout01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useT } from "../../lib/i18n";
import { REPO_URL } from "../../lib/links";
import type { User } from "../../types/auth";
import { UserAvatar } from "../ui/user-avatar";

interface AccountMenuProps {
  user: User | null;
  onLogout: () => void;
}

export function AccountMenu({ user, onLogout }: AccountMenuProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef<"first" | "last">("first");

  const items = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  const openAt = (position: "first" | "last") => {
    focusOnOpen.current = position;
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    items().at(focusOnOpen.current === "first" ? 0 : -1)?.focus();

    const closeFromOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeFromOutside);
    return () => document.removeEventListener("pointerdown", closeFromOutside);
  }, [open]);

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    openAt(event.key === "ArrowDown" ? "first" : "last");
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const all = items();
    const index = all.indexOf(document.activeElement as HTMLElement);
    const focusAt = (next: number) => {
      event.preventDefault();
      all[(next + all.length) % all.length]?.focus();
    };

    switch (event.key) {
      case "ArrowDown":
        return focusAt(index + 1);
      case "ArrowUp":
        return focusAt(index - 1);
      case "Home":
        return focusAt(0);
      case "End":
        return focusAt(-1);
      case " ":
        // A link answers to Enter on its own, but not to Space.
        event.preventDefault();
        return all[index]?.click();
      case "Escape":
        triggerRef.current?.focus();
        return setOpen(false);
      case "Tab":
        // From the trigger, the browser moves on to what comes next on the page.
        triggerRef.current?.focus();
        return setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className="header-control rounded-full"
        aria-label={t("nav.account")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openAt("first"))}
        onKeyDown={onTriggerKeyDown}
      >
        <UserAvatar name={user?.name} email={user?.email} src={user?.avatarUrl} size={28} />
      </button>

      {open && (
        <div className="account-menu" onKeyDown={onMenuKeyDown}>
          <div className="border-b border-[var(--rule)] px-4 py-3">
            <div className="truncate text-sm font-medium text-[var(--ink-1)]">
              {user?.name || t("nav.userFallback")}
            </div>
            <div className="truncate text-xs text-[var(--ink-3)]">{user?.email}</div>
          </div>
          <div role="menu" aria-label={t("nav.account")} className="p-1.5">
            <Link
              href="/wallet"
              role="menuitem"
              tabIndex={-1}
              className="account-menu-item"
              onClick={() => setOpen(false)}
            >
              <HugeiconsIcon icon={CreditCardIcon} size={16} aria-hidden="true" />
              {t("nav.wallet")}
            </Link>
            <Link
              href="/account"
              role="menuitem"
              tabIndex={-1}
              className="account-menu-item"
              onClick={() => setOpen(false)}
            >
              <HugeiconsIcon icon={UserCircleIcon} size={16} aria-hidden="true" />
              {t("nav.account")}
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              tabIndex={-1}
              className="account-menu-item"
              onClick={() => setOpen(false)}
            >
              <HugeiconsIcon icon={Github01Icon} size={16} aria-hidden="true" />
              {t("nav.github")}
            </a>
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="account-menu-item text-[var(--led-failed)]"
              onClick={onLogout}
            >
              <HugeiconsIcon icon={Logout01Icon} size={16} aria-hidden="true" />
              {t("nav.logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
