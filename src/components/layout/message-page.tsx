import type { ReactNode } from "react";
import { Brand } from "./brand";

interface MessagePageProps {
  title: string;
  text: string;
  role?: "alert";
  children?: ReactNode;
}

/** A whole page with one thing to say and the way out. Uses no provider, so it also works where those are broken. */
export function MessagePage({ title, text, role, children }: MessagePageProps) {
  return (
    <main id="main" className="flex min-h-dvh flex-col bg-[var(--briefing-bg)] px-6 py-5 text-[var(--ink-1)]">
      <Brand />
      <div role={role} className="m-auto w-full max-w-[40ch] pb-[12dvh]">
        <h1 className="video-title">{title}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-[var(--ink-2)]">{text}</p>
        {children}
      </div>
    </main>
  );
}
