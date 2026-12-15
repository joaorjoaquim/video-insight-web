"use client";
import type { ReactNode } from "react";
import type { AuthMode } from "../../types/auth";
import { useOpenAuth } from "../auth/open-auth";

interface AuthButtonProps {
  mode: AuthMode;
  className: string;
  children: ReactNode;
}

export function AuthButton({ mode, className, children }: AuthButtonProps) {
  const openAuth = useOpenAuth();
  return (
    <button type="button" className={className} {...openAuth(mode)}>
      {children}
    </button>
  );
}
