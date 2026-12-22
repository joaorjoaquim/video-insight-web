"use client";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import Link from "next/link";
import { useAppSelector } from "../../core/hooks";
import { VIDEO_PRICE } from "../../lib/credits/video-price";
import { useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import {
  extractYouTubeId,
  fetchVideoInfo,
  linkIn,
  linkInPaste,
  videoIdIn,
  youtubeThumbnail,
  youtubeUrl,
  type VideoInfo,
} from "../../lib/utils/youtube";
import type { Submission } from "./use-submission";

const TYPING_PAUSE_MS = 300;

// Only these are about what is in the field. For the others the link is fine and the field is not marked.
const ABOUT_THE_LINK: TranslationKey[] = [
  "composer.error.notLink",
  "composer.error.notYoutube",
  "composer.error.missing",
];

export function Composer({ submission }: { submission: Submission }) {
  const t = useT();
  const credits = useAppSelector((state) => state.auth.user?.credits);
  const { submit, isSending, error, setError } = submission;

  const [text, setText] = useState("");
  // The id on show. It follows a paste at once and typing after a pause.
  const [videoId, setVideoId] = useState<string | null>(null);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [sent, setSent] = useState(false);
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVideoId(videoIdIn(text)), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    setInfo(null);
    if (!videoId) return;
    const request = new AbortController();
    fetchVideoInfo(videoId, request.signal).then((answer) => {
      if (!request.signal.aborted) setInfo(answer);
    });
    return () => request.abort();
  }, [videoId]);

  useEffect(() => {
    if (info?.state === "missing") setError("composer.error.missing");
  }, [info, setError]);

  // A refusal may come from a card far below; the reason is read here.
  useEffect(() => {
    if (error) rootRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  const problemWith = (value: string) => {
    const link = linkIn(value);
    if (!link) return "composer.error.notLink" as const;
    if (!extractYouTubeId(link)) return "composer.error.notYoutube" as const;
    return null;
  };

  const change = (value: string) => {
    setText(value);
    setError(null);
    setSent(false);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    // A forwarded message: the field takes its link alone. The clipboard is read, not the field, because a url field
    // changes the line breaks of what is pasted and may glue the link to the next word.
    const pasted = event.clipboardData?.getData("text/plain");
    const link = pasted ? linkInPaste(pasted) : null;
    if (link) {
      event.preventDefault();
      change(link);
      setVideoId(videoIdIn(link));
      return;
    }

    const input = event.currentTarget;
    // After the browser has put the text in place.
    requestAnimationFrame(() => {
      setVideoId(videoIdIn(input.value));
      setError(problemWith(input.value));
    });
  };

  const clear = () => {
    change("");
    setVideoId(null);
    inputRef.current?.focus();
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return inputRef.current?.focus();
    const problem = problemWith(text);
    if (problem) return setError(problem);
    if (info?.state === "missing" && videoIdIn(text) === videoId) {
      return setError("composer.error.missing");
    }

    const id = videoIdIn(text)!;
    const title = info?.state === "found" && id === videoId ? info.title : undefined;
    const video = await submit(youtubeUrl(id), { title, thumbnail: youtubeThumbnail(id) });
    if (!video) return;
    clear();
    setSent(true);
  };

  const balance =
    typeof credits === "number" ? t("composer.balance").replace("{n}", String(credits)) : null;

  return (
    <form ref={rootRef} noValidate onSubmit={onSubmit} className="composer" aria-busy={isSending}>
      <div className="composer-row">
        <label htmlFor="video-url" className="sr-only">
          {t("composer.label")}
        </label>
        <input
          ref={inputRef}
          id="video-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => change(event.target.value)}
          onPaste={onPaste}
          placeholder={t("composer.placeholder")}
          aria-invalid={!!error && ABOUT_THE_LINK.includes(error)}
          aria-describedby="composer-message"
          className="composer-input"
        />
        <button type="submit" className="composer-button">
          {isSending ? t("composer.sending") : t("composer.submit")}
        </button>
      </div>

      {videoId && info?.state !== "missing" && (
        <div className="composer-preview">
          <img
            src={youtubeThumbnail(videoId)}
            alt=""
            width={112}
            height={63}
            className="aspect-video h-auto w-20 shrink-0 rounded-[8px] bg-[var(--rule-soft)] object-cover sm:w-28"
          />
          <div className="min-w-0 flex-1">
            {info?.state === "found" ? (
              <>
                <p className="line-clamp-2 text-[15px] font-medium leading-snug text-[var(--ink-1)] [overflow-wrap:anywhere]">
                  {info.title}
                </p>
                <p className="truncate text-[13px] text-[var(--ink-3)]">{info.channel}</p>
              </>
            ) : (
              <p className="text-[15px] font-medium text-[var(--ink-1)]">{t("video.untitled")}</p>
            )}
          </div>
          <button type="button" onClick={clear} className="quiet-button">
            {t("composer.clear")}
          </button>
        </div>
      )}

      <div id="composer-message" className="composer-foot">
        {error ? (
          <p role="alert" className="text-[var(--led-failed)]">
            {t(error)}{" "}
            {error === "composer.error.noCredits" && (
              <Link href="/wallet" className="font-medium underline underline-offset-2">
                {t("composer.error.noCredits.link")}
              </Link>
            )}
          </p>
        ) : (
          <p className="text-[var(--ink-3)]">
            {t("composer.price").replace("{n}", String(VIDEO_PRICE))}
            {balance && ` · ${balance}`}
          </p>
        )}
      </div>
      <p role="status" className="sr-only">
        {sent ? t("composer.sent") : ""}
      </p>
    </form>
  );
}
