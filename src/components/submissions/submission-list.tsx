"use client";
import { useMemo, useState } from "react";
import { isInProgress, useVideos } from "../../lib/api/hooks";
import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { NoSessionError } from "../../lib/api/axios";
import { useT } from "../../lib/i18n";
import { cleanTitle } from "../../lib/utils/clean-title";
import { plain } from "../../lib/utils/search-text";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { ProcessingCard } from "./processing-card";
import { FailedCard, FinishedCard } from "./submission-card";

const TOOLBAR_FROM = 7;

const FILTERS: Array<{ value: "all" | "completed" | "failed"; label: TranslationKey }> = [
  { value: "all", label: "list.filter.all" },
  { value: "completed", label: "list.filter.ready" },
  { value: "failed", label: "list.filter.failed" },
];

// The API allows 100 requests a minute from one address, and this stays under 60 however many videos there are.
const pollInterval = (inProgress: number) => (inProgress + 1) * 1000;

interface SubmissionListProps {
  onRetry: (video: VideoSummary) => void;
  onReady: (video: VideoSummary) => void;
  firstUse: React.ReactNode;
}

export function SubmissionList({ onRetry, onReady, firstUse }: SubmissionListProps) {
  const t = useT();
  const { data, error, refetch } = useVideos();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const [search, setSearch] = useState("");
  const [newest, setNewest] = useState<number | null>(null);

  const { running, ended } = useMemo(() => {
    const videos = data?.videos ?? [];
    return {
      running: videos.filter((video) => isInProgress(video.status)),
      ended: videos.filter((video) => !isInProgress(video.status)),
    };
  }, [data]);

  if (error && !data && !(error instanceof NoSessionError)) {
    return (
      <div role="alert" className="notice">
        <p>{t("list.error")}</p>
        <button type="button" className="quiet-button" onClick={() => refetch()}>
          {t("common.retry")}
        </button>
      </div>
    );
  }

  if (!data) return <Skeletons label={t("common.loading")} />;
  if (!data.videos.length) return firstUse;

  const hasToolbar = ended.length >= TOOLBAR_FROM;
  const shown = hasToolbar
    ? ended.filter(
        (video) =>
          (filter === "all" || video.status === filter) && plain(cleanTitle(video.title)).includes(plain(search.trim()))
      )
    : ended;

  return (
    <div aria-busy="false">
      {running.length > 0 && (
        <section aria-labelledby="running-title" className="mb-10">
          <h2 id="running-title" className="section-title">
            {t("list.running")}
          </h2>
          <ul className="grid gap-3">
            {running.map((video) => (
              <ProcessingCard
                key={video.id}
                video={video}
                interval={pollInterval(running.length)}
                onEnded={(result) => {
                  setNewest(result.id);
                  if (result.status === "completed") onReady(result);
                }}
              />
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-[var(--ink-3)]">{t("list.closeTab")}</p>
        </section>
      )}

      {ended.length > 0 && (
        <section aria-labelledby="ended-title">
          <h2 id="ended-title" className={running.length ? "section-title" : "sr-only"}>
            {t("list.earlier")}
          </h2>

          {hasToolbar && (
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="sr-only" htmlFor="video-search">
                {t("list.search")}
              </label>
              <input
                id="video-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("list.search")}
                className="field sm:max-w-xs"
              />
              <div className="segmented" role="group" aria-label={t("list.filter")}>
                {FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                  >
                    {t(label)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {shown.length > 0 ? (
            <ul className="-mx-2 grid gap-x-3 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((video) =>
                video.status === "failed" ? (
                  <FailedCard key={video.id} video={video} isNew={video.id === newest} onRetry={onRetry} />
                ) : (
                  <FinishedCard key={video.id} video={video} isNew={video.id === newest} />
                )
              )}
            </ul>
          ) : (
            <div className="notice">
              <p>{search.trim() ? t("list.nothing").replace("{q}", search.trim()) : t("list.nothingHere")}</p>
              <button
                type="button"
                className="quiet-button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                {search.trim() ? t("list.clearSearch") : t("list.filter.all")}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function Skeletons({ label }: { label: string }) {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden="true" className="-mx-2 grid gap-x-3 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="video-card skeleton">
            <div className="aspect-video rounded-[8px] bg-[var(--rule)]" />
            <div className="px-1 pt-4">
              <div className="h-4 w-5/6 rounded bg-[var(--rule)]" />
              <div className="mt-2 h-4 w-1/2 rounded bg-[var(--rule)]" />
              <div className="mt-4 h-3 w-24 rounded bg-[var(--rule-soft)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
