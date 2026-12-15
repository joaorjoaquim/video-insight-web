"use client";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import PrivateHeader from "../../../components/layout/private-header";
import { Composer } from "../../../components/submissions/composer";
import { SubmissionList } from "../../../components/submissions/submission-list";
import { useSubmission } from "../../../components/submissions/use-submission";
import { usePageTitle } from "../../../hooks/use-page-title";
import { VIDEO_PRICE } from "../../../lib/credits/video-price";
import { useT } from "../../../lib/i18n";

// A video that is already processed, so the first result takes a couple of seconds.
const EXAMPLE_URL = "https://www.youtube.com/watch?v=HWhwJUw-ToA";

export default function DashboardPage() {
  const t = useT();
  const router = useRouter();
  const submission = useSubmission();
  const example = useRef<number | null>(null);
  usePageTitle(t("nav.dashboard"));

  const tryExample = async () => {
    const video = await submission.submit(EXAMPLE_URL);
    example.current = video?.id ?? null;
  };

  return (
    <div className="min-h-screen bg-[var(--briefing-bg)]">
      <PrivateHeader />
      <main id="main" className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:pt-12">
        <h1 className="mb-5 text-[2rem] leading-tight tracking-[-0.015em] text-[var(--ink-1)] sm:text-[2.5rem] font-[family-name:var(--font-display-br)]">
          {t("dashboard.title")}
        </h1>

        <Composer submission={submission} />

        <div className="mt-10">
          <SubmissionList
            onRetry={(video) => void submission.submit(video.videoUrl, video)}
            onReady={(video) => {
              if (video.id === example.current) router.push(`/submissions/${video.id}`);
            }}
            firstUse={
              <section className="first-use" aria-labelledby="first-use-title">
                <h2
                  id="first-use-title"
                  className="text-2xl leading-tight text-[var(--ink-1)] font-[family-name:var(--font-display-br)]"
                >
                  {t("firstUse.title")}
                </h2>
                <p className="mt-2 max-w-[52ch] leading-relaxed text-[var(--ink-2)]">{t("firstUse.text")}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button type="button" className="outline-button" onClick={tryExample}>
                    {submission.isSending ? t("composer.sending") : t("firstUse.button")}
                  </button>
                  <span className="text-[13px] text-[var(--ink-3)]">
                    {t("composer.price").replace("{n}", String(VIDEO_PRICE))}
                  </span>
                </div>
              </section>
            }
          />
        </div>
      </main>
    </div>
  );
}
