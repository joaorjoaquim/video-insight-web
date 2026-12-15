import { useLayoutEffect, type ReactNode } from "react";
import { startTheme } from "../../lib/theme";
import { Brand } from "./brand";

interface MessagePageProps {
  title: string;
  text: string;
  role?: "alert";
  children?: ReactNode;
}

/** A whole page with one thing to say and the way out. Uses no provider, so it also works where those are broken. */
export function MessagePage({ title, text, role, children }: MessagePageProps) {
  // After an error, or a page that turns out not to exist, Next sends an empty document and draws all of it in the
  // browser, without the script that picks the theme.
  useLayoutEffect(startTheme, []);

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
