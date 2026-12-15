"use client";
import { formatDuration } from "../../lib/utils/format-duration";
import { useT } from "../../lib/i18n";

interface SeekButtonProps {
  seconds: number;
  onSeek: (seconds: number) => void;
  isCurrent?: boolean;
}

/** A time that plays the video from there. */
export function SeekButton({ seconds, onSeek, isCurrent }: SeekButtonProps) {
  const t = useT();
  const time = formatDuration(seconds);

  return (
    <button
      type="button"
      className="seek"
      aria-label={t("video.seek").replace("{time}", time)}
      aria-current={isCurrent || undefined}
      onClick={() => onSeek(seconds)}
    >
      <i aria-hidden="true" />
      {time}
    </button>
  );
}
