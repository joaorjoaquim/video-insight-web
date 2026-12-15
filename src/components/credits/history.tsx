"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useCredits } from "../../lib/api/hooks";
import { NoSessionError } from "../../lib/api/axios";
import { toHistory } from "../../lib/credits/history";
import { useI18n, useT } from "../../lib/i18n";
import { formatSubmissionDate } from "../../lib/utils/date-formatter";

export function History() {
  const t = useT();
  const { locale } = useI18n();
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useCredits();
  const rows = useMemo(() => toHistory(data?.pages.flatMap((page) => page.transactions) ?? []), [data]);

  if (error && !data && !(error instanceof NoSessionError)) {
    return (
      <div role="alert" className="notice">
        <p>{t("credits.history.error")}</p>
        <button type="button" className="quiet-button" onClick={() => refetch()}>
          {t("common.retry")}
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div aria-busy="true">
        <p role="status" className="sr-only">
          {t("common.loading")}
        </p>
        <div aria-hidden="true" className="skeleton">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="movement">
              <span className="h-4 w-2/3 rounded bg-[var(--rule)]" />
              <span className="h-4 w-10 rounded bg-[var(--rule-soft)]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!rows.length) return <p className="text-[var(--ink-2)]">{t("credits.history.empty")}</p>;

  return (
    <>
      <ul>
        {rows.map(({ key, createdAt, amount, video, label, isRefunded }) => {
          const name = video
            ? video.title || t(video.isDeleted ? "credits.movement.deleted" : "video.untitled")
            : t(label!);
          return (
            <li key={key} className="movement">
              <div className="min-w-0">
                {video?.id ? (
                  <Link href={`/submissions/${video.id}`} className="movement-name">
                    {name}
                  </Link>
                ) : (
                  <span className="movement-name">{name}</span>
                )}
                <time dateTime={createdAt}>{formatSubmissionDate(createdAt, locale)}</time>
              </div>
              {isRefunded ? (
                <span className="text-sm text-[var(--ink-3)]">{t("credits.refunded")}</span>
              ) : (
                <span className="movement-amount">{amount > 0 ? `+${amount}` : `−${Math.abs(amount)}`}</span>
              )}
            </li>
          );
        })}
      </ul>
      {hasNextPage && (
        <button
          type="button"
          className="outline-button mt-6"
          aria-disabled={isFetchingNextPage}
          onClick={() => !isFetchingNextPage && fetchNextPage()}
        >
          {isFetchingNextPage ? t("common.loading") : t("credits.history.more")}
        </button>
      )}
    </>
  );
}
