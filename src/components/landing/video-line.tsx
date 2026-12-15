"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils/format-duration";
import { useCurrentIndex, type Playhead } from "../../lib/video/playhead";
import type { MindMap } from "../../types/submission";
import { useExample } from "./example-provider";
import { usePlayer } from "./landing-player";

interface Stretch {
  title: string;
  /** Where it begins on the line, and where pressing it plays from. */
  from: number;
  seek: number;
  length: number;
  /** Its points, as fractions of its own length. */
  notches: number[];
}

/** The parts of the video end to end: the first one also covers what comes before it. */
function toStretches({ branches }: MindMap, duration: number, opening: number): Stretch[] {
  const timed = branches.filter((branch) => branch.startSeconds !== undefined);
  return timed.map((branch, index) => {
    const from = index ? (branch.startSeconds as number) : 0;
    const length = (timed[index + 1]?.startSeconds ?? duration) - from;
    return {
      title: branch.label,
      from,
      seek: branch.startSeconds as number,
      length,
      notches: (branch.children ?? [])
        .flatMap((point) => point.startSeconds ?? [])
        .filter((seconds) => seconds !== opening)
        .map((seconds) => (seconds - from) / length),
    };
  });
}

function useClock(playhead: Playhead): number | null {
  const read = () => {
    const seconds = playhead.get();
    return seconds === null ? null : Math.floor(seconds);
  };
  return useSyncExternalStore(playhead.subscribe, read, () => null);
}

/** The header's height: the line stops right under it. */
const STICKS_AT = 57;

/**
 * The video as a line: a stretch for each part, a notch for each point and a mark where the player is. Before anybody
 * plays, the mark rests on the second that opens the page. It stays under the header, so every time pressed anywhere
 * is seen moving on it.
 */
export function VideoLine() {
  const t = useT();
  const { video, analysis, lang } = useExample();
  const { seek, playhead } = usePlayer();
  const lineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [pointed, setPointed] = useState<number | null>(null);

  const stretches = useMemo(
    () => toStretches(analysis.mindMap, video.duration, video.openingSeconds),
    [analysis, video]
  );
  const starts = useMemo(() => stretches.map((stretch) => stretch.from), [stretches]);
  const playing = useCurrentIndex(playhead, starts);
  const clock = useClock(playhead);

  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    const stuck = new IntersectionObserver(([entry]) => line.toggleAttribute("data-stuck", entry.intersectionRatio < 1), {
      rootMargin: `-${STICKS_AT + 1}px 0px 0px 0px`,
      threshold: 1,
    });
    stuck.observe(line);
    return () => stuck.disconnect();
  }, []);

  const secondAt = (x: number) => {
    const { left, width } = (trackRef.current as HTMLDivElement).getBoundingClientRect();
    return Math.round(Math.min(1, Math.max(0, (x - left) / width)) * (video.duration - 1));
  };
  const titleAt = (seconds: number) => stretches.filter((stretch) => stretch.from <= seconds).pop()?.title;

  // A pointer plays the very second under it, and a key plays the part from its beginning. A finger may run along
  // the line first: it plays where it lifts, and the click that follows a plain tap is the same press.
  const liftedRef = useRef(false);
  const lift = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    liftedRef.current = true;
    setPointed(null);
    seek(secondAt(event.clientX));
  };
  const play = (event: MouseEvent, stretch: Stretch) => {
    if (liftedRef.current) liftedRef.current = false;
    else seek(event.detail ? secondAt(event.clientX) : stretch.seek);
  };

  const shown = pointed ?? clock;
  const at = (shown ?? video.openingSeconds) / video.duration;

  return (
    <div
      ref={lineRef}
      className="video-line"
      data-playing={clock !== null || undefined}
      style={
        {
          "--open": video.openingSeconds / video.duration,
          "--now": (clock ?? video.openingSeconds) / video.duration,
          "--pointed": at,
        } as CSSProperties
      }
    >
      <div className="landing-width video-line-row">
        <div
          ref={trackRef}
          role="group"
          aria-label={t("landing.line.name")}
          className="line-track"
          onPointerDown={(event) => {
            liftedRef.current = false;
            setPointed(secondAt(event.clientX));
          }}
          onPointerMove={(event) => setPointed(secondAt(event.clientX))}
          onPointerUp={lift}
          onPointerLeave={() => setPointed(null)}
          onPointerCancel={() => setPointed(null)}
        >
          {stretches.map((stretch, index) => (
            <button
              key={stretch.from}
              type="button"
              className="line-part"
              style={{ flexGrow: stretch.length }}
              data-current={playing === index || undefined}
              aria-label={`${t("video.seek").replace("{time}", formatDuration(stretch.seek))}: ${stretch.title}`}
              onClick={(event) => play(event, stretch)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPointed(stretch.seek)}
              onBlur={() => setPointed(null)}
            >
              {stretch.notches.map((notch, position) => (
                <i key={position} style={{ left: `${notch * 100}%` }} />
              ))}
            </button>
          ))}
          <span className="line-drop" aria-hidden="true" />
          <span className="line-mark" aria-hidden="true" />
          {pointed !== null && (
            <>
              <span className="line-ghost" aria-hidden="true" />
              <span className="line-tip" lang={lang} aria-hidden="true">
                {titleAt(pointed)}
              </span>
            </>
          )}
        </div>
        <p className="line-legend">{formatDuration(shown ?? video.duration)}</p>
      </div>
    </div>
  );
}
