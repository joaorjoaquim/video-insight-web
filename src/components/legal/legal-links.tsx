"use client";
import { isLegalReady } from "../../content/legal/controller";
import { useT } from "../../lib/i18n";

/**
 * The two pages, named inside a sentence that holds {terms} and {privacy}. Nothing until they exist. Plain links,
 * because the landing page has no other use for the router's.
 */
export function LegalSentence({ text, className }: { text: "legal.accept" | "legal.read"; className?: string }) {
  const t = useT();
  if (!isLegalReady) return null;

  return (
    <p className={className}>
      {t(text)
        .split(/\{(terms|privacy)\}/)
        .map((part, i) =>
          i % 2 ? (
            <a key={part} href={`/${part}`} className="text-link">
              {t(part === "terms" ? "legal.terms" : "legal.privacy")}
            </a>
          ) : (
            part
          )
        )}
    </p>
  );
}
