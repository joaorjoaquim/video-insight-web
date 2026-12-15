import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { cn, formatDuration } from "../../lib/utils";
import { extractYouTubeId, youtubeThumbnail } from "../../lib/utils/youtube";

interface VideoThumbnailProps {
  video: Pick<VideoSummary, "videoUrl" | "thumbnail">;
  duration?: number;
  className?: string;
}

/** The picture comes from the link: old rows carry another service's id, and new ones no picture yet. */
export function VideoThumbnail({ video, duration, className }: VideoThumbnailProps) {
  const id = extractYouTubeId(video.videoUrl);
  const src = id ? youtubeThumbnail(id) : video.thumbnail;

  return (
    <div className={cn("relative aspect-video overflow-hidden rounded-[8px] bg-[var(--rule-soft)]", className)}>
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="play-glyph" aria-hidden="true" />
      )}
      {!!duration && <span className="duration-badge">{formatDuration(duration)}</span>}
    </div>
  );
}
