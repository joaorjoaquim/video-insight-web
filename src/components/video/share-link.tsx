"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { isAxiosError } from "axios";
import { useShareLink } from "../../lib/api/hooks";
import { useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { cleanTitle } from "../../lib/utils/clean-title";
import type { Submission } from "../../types/submission";

const REFUSALS = ["NOT_SHAREABLE", "VIDEO_NOT_PUBLIC", "SHARE_BLOCKED", "SHARE_LIMIT"] as const;
const COPY_RESULT_MS = 2500;

function refusalOf(error: unknown): TranslationKey {
  const code = isAxiosError<{ code?: string }>(error) ? error.response?.data?.code : undefined;
  return `share.error.${REFUSALS.find((refusal) => refusal === code) ?? "other"}`;
}

/** Opens a public page for a summary, hands out its address and closes it. */
export function ShareLink({ video }: { video: Submission }) {
  const t = useT();
  const { shareId } = video;
  const { open, close } = useShareLink(String(video.id));
  const [closed, setClosed] = useState<TranslationKey | null>(null);
  const { wasCopied, copy } = useCopy();
  const createRef = useRef<HTMLButtonElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);
  const error = open.error ?? close.error;

  // The button that was pressed gives its place to another set, and the focus goes with it.
  const hasActed = useRef(false);
  useEffect(() => {
    if (hasActed.current) (shareId ? copyRef : createRef).current?.focus();
  }, [shareId]);

  const create = async () => {
    if (open.isPending) return;
    hasActed.current = true;
    setClosed(null);
    close.reset();
    const created = await open.mutateAsync().catch(() => null);
    if (created) void copy(addressOf(created.shareId), { saysWhenItFails: false });
  };

  const stop = async () => {
    if (close.isPending) return;
    hasActed.current = true;
    const answer = await close.mutateAsync().catch(() => null);
    if (answer) setClosed(answer.purged ? "share.closed" : "share.closed.slow");
  };

  return (
    <div className="share-link">
      {shareId ? (
        <OpenLink
          url={addressOf(shareId)}
          title={cleanTitle(video.title) || t("video.untitled")}
          copyRef={copyRef}
          wasCopied={wasCopied}
          onCopy={() => copy(addressOf(shareId))}
          isStopping={close.isPending}
          onStop={stop}
        />
      ) : (
        <>
          <button
            ref={createRef}
            type="button"
            className="outline-button"
            aria-describedby="share-what"
            aria-disabled={open.isPending}
            aria-busy={open.isPending}
            onClick={create}
          >
            {t(open.isPending ? "share.creating" : "share.create")}
          </button>
          <p id="share-what" className="field-hint">
            {t("share.what")}
          </p>
        </>
      )}
      {error && (
        <p role="alert" className="field-error">
          {t(refusalOf(error))}
        </p>
      )}
      <p role="status" className="share-status">
        {closed && t(closed)}
      </p>
    </div>
  );
}

const addressOf = (shareId: string) => `${window.location.origin}/v/${shareId}`;

/** Whether the last copy worked, for as long as it takes to read. */
function useCopy() {
  const [wasCopied, setWasCopied] = useState<boolean | null>(null);

  useEffect(() => {
    if (wasCopied === null) return;
    const timer = setTimeout(() => setWasCopied(null), COPY_RESULT_MS);
    return () => clearTimeout(timer);
  }, [wasCopied]);

  const copy = async (text: string, { saysWhenItFails = true } = {}) => {
    try {
      await navigator.clipboard.writeText(text);
      setWasCopied(true);
    } catch {
      if (saysWhenItFails) setWasCopied(false);
    }
  };
  return { wasCopied, copy };
}

interface OpenLinkProps {
  url: string;
  title: string;
  copyRef: RefObject<HTMLButtonElement | null>;
  wasCopied: boolean | null;
  onCopy: () => void;
  isStopping: boolean;
  onStop: () => void;
}

function OpenLink({ url, title, copyRef, wasCopied, onCopy, isStopping, onStop }: OpenLinkProps) {
  const t = useT();
  const [isAsking, setIsAsking] = useState(false);
  const questionRef = useRef<HTMLParagraphElement>(null);
  const stopRef = useRef<HTMLButtonElement>(null);

  const message = t("share.whatsapp.text")
    .replace("{title}", () => title)
    .replace("{link}", () => url);
  const hasSystemSheet = "share" in navigator && window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    if (isAsking) questionRef.current?.focus();
  }, [isAsking]);

  const cancel = () => {
    setIsAsking(false);
    requestAnimationFrame(() => stopRef.current?.focus());
  };

  const copyResult = wasCopied === null ? null : t(wasCopied ? "share.copied" : "share.copyFailed");

  return (
    <>
      <label htmlFor="share-address" className="field-label">
        {t("share.open")}
      </label>
      <input
        id="share-address"
        className="field"
        readOnly
        value={url}
        onFocus={(event) => event.currentTarget.select()}
      />
      {isAsking ? (
        <div className="share-question">
          <p ref={questionRef} tabIndex={-1}>
            {t("share.ask")}
          </p>
          <div className="share-actions">
            <button
              type="button"
              className="outline-button"
              aria-disabled={isStopping}
              aria-busy={isStopping}
              onClick={onStop}
            >
              {t("share.ask.yes")}
            </button>
            <button type="button" className="quiet-button" onClick={cancel}>
              {t("share.ask.no")}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="share-actions">
            <button ref={copyRef} type="button" className="outline-button" onClick={onCopy}>
              {copyResult ?? t("share.copy")}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-button"
            >
              {t("share.whatsapp")}
            </a>
          </div>
          <div className="share-actions" data-quiet>
            {hasSystemSheet && (
              <button
                type="button"
                className="quiet-button"
                // It also rejects when the person closes the sheet, which is no error.
                onClick={() => navigator.share({ title, url }).catch(() => {})}
              >
                {t("share.more")}
              </button>
            )}
            <a href={url} target="_blank" rel="noopener" className="quiet-button">
              {t("share.visit")}
            </a>
            <button ref={stopRef} type="button" className="quiet-button" onClick={() => setIsAsking(true)}>
              {t("share.close")}
            </button>
          </div>
        </>
      )}
      <p role="status" className="sr-only">
        {copyResult}
      </p>
    </>
  );
}
