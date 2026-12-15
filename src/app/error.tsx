"use client";
import { BrokenPage } from "../components/layout/broken-page";
import { usePageTitle } from "../hooks/use-page-title";
import { useT } from "../lib/i18n";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useT();
  usePageTitle(t("error.title"));

  // A failed import stays failed for the whole visit, so only a reload brings the missing file.
  const retry = () => (error.name === "ChunkLoadError" ? window.location.reload() : reset());

  return <BrokenPage t={t} digest={error.digest} onRetry={retry} />;
}
