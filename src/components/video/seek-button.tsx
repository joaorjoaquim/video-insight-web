"use client";
import { formatDuration } from "../../lib/utils";
import { useT } from "../../lib/i18n";

interface SeekButtonProps {
  seconds: number;
  onSeek: (seconds: number) => void;
}

/** A time that plays the video from there. */
export function SeekButton({ seconds, onSeek }: SeekButtonProps) {
  const t = useT();
  const time = formatDuration(seconds);

  return (
    <button
      type="button"
      className="seek"
      aria-label={t("video.seek").replace("{time}", time)}
      onClick={() => onSeek(seconds)}
    >
      <i aria-hidden="true" />
      {time}
    </button>
  );
}
