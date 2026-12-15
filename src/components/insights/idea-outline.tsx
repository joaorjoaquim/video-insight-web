"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useT } from "../../lib/i18n";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";
import { formatTime, stepMsFor, two } from "./idea-map-data";
import type { IdeaPart } from "./idea-map-data";
import { Icon } from "./idea-map-icons";
import { useIdeaMapPlay } from "./use-idea-map-play";

interface IdeaOutlineProps {
  parts: IdeaPart[];
  centralIdea: string;
  onSeek?: (seconds: number) => void;
}

// Up to six parts the whole idea fits on screen at once; from seven on, parts open in place.
const COLLAPSE_FROM = 7;

/**
 * The linear reading of the map ("Roteiro"): the video line with one segment per part, in order,
 * and the parts with their points below it. It is also the map's equivalent for screen readers.
 */
export default function IdeaOutline({ parts, centralIdea, onSeek }: IdeaOutlineProps) {
  const t = useT();
  const collapsible = parts.length >= COLLAPSE_FROM;
  const last = parts.length - 1;

  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const [scrollRequest, setScrollRequest] = useState<{ index: number; reveal: boolean } | null>(null);

  const lineRef = useRef<HTMLOListElement>(null);
  const segmentRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const partRefs = useRef<Array<HTMLLIElement | null>>([]);
  const playGroupRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<ReadonlySet<number>>(open);
  // The part "Percorrer" opened by itself: it closes again when the play moves on. Parts the person opened stay open.
  const openedByPlayRef = useRef<number | null>(null);

  const commitOpen = useCallback((next: ReadonlySet<number>) => {
    openRef.current = next;
    setOpen(next);
  }, []);

  const announce = useCallback(
    (index: number) => {
      setAnnouncement(`${t("map.partName")} ${index + 1} ${t("map.of")} ${parts.length}: ${parts[index].label}`);
    },
    [t, parts],
  );

  const enterStep = useCallback(
    (index: number, alwaysScroll: boolean) => {
      setActive(index);
      if (collapsible) {
        const next = new Set(openRef.current);
        const previous = openedByPlayRef.current;
        if (previous !== null && previous !== index) next.delete(previous);
        if (parts[index].points.length > 0 && !next.has(index)) {
          next.add(index);
          openedByPlayRef.current = index;
        } else {
          openedByPlayRef.current = null;
        }
        commitOpen(next);
      }
      if (alwaysScroll || !prefersReducedMotion()) setScrollRequest({ index, reveal: true });
      announce(index);
    },
    [collapsible, parts, commitOpen, announce],
  );

  const play = useIdeaMapPlay({
    count: parts.length,
    stepMs: useCallback((index: number) => stepMsFor(parts[index]), [parts]),
    onAdvance: useCallback((index: number) => enterStep(index, false), [enterStep]),
    controlsRef: playGroupRef,
  });

  useEffect(() => {
    if (!scrollRequest) return;
    const behavior: ScrollBehavior = prefersReducedMotion() ? "instant" : "smooth";
    const line = lineRef.current;
    const segment = segmentRefs.current[scrollRequest.index];
    // Only the line scrolls here: scrollIntoView on a segment would move the page as well.
    if (line && segment && line.scrollWidth > line.clientWidth) {
      line.scrollTo({ left: segment.offsetLeft - (line.clientWidth - segment.offsetWidth) / 2, behavior });
    }
    if (scrollRequest.reveal) {
      partRefs.current[scrollRequest.index]?.scrollIntoView({ block: "nearest", behavior });
    }
  }, [scrollRequest]);

  /** The person points at a part (focus or click): the play session, if any, is over. */
  const activate = (index: number) => {
    play.reset();
    setActive(index);
  };

  const openForPerson = (index: number) => {
    if (openedByPlayRef.current === index) openedByPlayRef.current = null;
    if (!collapsible || parts[index].points.length === 0 || openRef.current.has(index)) return;
    commitOpen(new Set(openRef.current).add(index));
  };

  const selectSegment = (index: number) => {
    activate(index);
    openForPerson(index);
    setScrollRequest({ index, reveal: true });
  };

  const togglePart = (index: number) => {
    if (openedByPlayRef.current === index) openedByPlayRef.current = null;
    const next = new Set(openRef.current);
    if (!next.delete(index)) next.add(index);
    commitOpen(next);
  };

  const withPoints = parts.flatMap((part, index) => (part.points.length > 0 ? [index] : []));
  const allOpen = withPoints.every((index) => open.has(index));
  const toggleAll = () => {
    openedByPlayRef.current = null;
    commitOpen(allOpen ? new Set() : new Set(withPoints));
  };

  const move = (delta: -1 | 1) => {
    const target = active === null ? 0 : active + delta;
    if (target < 0 || target > last) return;
    if (play.status === "playing") {
      play.start(target);
      enterStep(target, true);
      return;
    }
    selectSegment(target);
    announce(target);
  };

  const togglePlay = () => {
    if (play.status === "playing") {
      play.pause();
      return;
    }
    const from = play.status === "ended" ? 0 : (active ?? 0);
    if (!play.start(from)) enterStep(from, false);
  };

  const onLineKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    const current = segmentRefs.current.findIndex((segment) => segment === document.activeElement);
    const targets: Record<string, number> = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: last };
    const target = targets[event.key];
    if (current < 0 || target === undefined) return;
    event.preventDefault();
    segmentRefs.current[Math.min(last, Math.max(0, target))]?.focus();
  };

  const pauseOnPointer = (event: PointerEvent<HTMLElement>) => {
    if (play.status !== "playing") return;
    if (event.target instanceof Node && playGroupRef.current?.contains(event.target)) return;
    play.pause();
  };

  const hoverProps = (index: number) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(index);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(null);
    },
  });

  const timeButton = (seconds: number | undefined) => {
    if (seconds === undefined || !onSeek) return null;
    const text = formatTime(seconds);
    return (
      <button type="button" className="map-time" aria-label={`${t("map.seek")} ${text}`} onClick={() => onSeek(seconds)}>
        {text}
      </button>
    );
  };

  const lit = hovered ?? active;
  const inSession = play.status !== "idle" && play.index !== null;
  const rovingIndex = active ?? 0;

  const fillClass = (index: number) => {
    if (inSession && play.status !== "ended" && play.index === index) {
      return play.status === "paused" ? "map-fill map-fill-run map-fill-paused" : "map-fill map-fill-run";
    }
    const visited = inSession && (index < play.index! || (play.status === "ended" && index === play.index));
    return index === lit || visited ? "map-fill map-fill-on" : "map-fill";
  };

  const playLabel = play.status === "playing" ? t("map.pause") : play.status === "ended" ? t("map.replay") : t("map.play");
  const playIcon = play.status === "playing" ? "pause" : play.status === "ended" ? "replay" : "play";

  return (
    <section
      className="map-outline"
      aria-labelledby="map-central-idea"
      data-lit={lit !== null ? "" : undefined}
      style={{ "--n": parts.length } as CSSProperties}
      onPointerDownCapture={pauseOnPointer}
    >
      <header className="map-center">
        <p className="map-eyebrow">{t("map.central")}</p>
        <h2 id="map-central-idea" className="map-idea">{centralIdea}</h2>
      </header>

      {parts.length > 1 && (
        <div>
          <p className="map-eyebrow">{t("map.line")}</p>
          <ol ref={lineRef} className="map-line" aria-label={t("map.lineLabel")} onKeyDown={onLineKeyDown}>
            {parts.map((part, index) => (
              <li key={index}>
                <button
                  ref={(node) => { segmentRefs.current[index] = node; }}
                  type="button"
                  className="map-seg"
                  tabIndex={index === rovingIndex ? 0 : -1}
                  aria-label={`${t("map.partName")} ${two(index)}: ${part.label}`}
                  aria-current={index === lit ? "step" : undefined}
                  onFocus={() => {
                    activate(index);
                    setScrollRequest({ index, reveal: false });
                  }}
                  onClick={() => selectSegment(index)}
                  {...hoverProps(index)}
                >
                  <span aria-hidden="true">{two(index)}</span>
                  <span className="map-bar" style={{ "--i": index } as CSSProperties}>
                    <span className={fillClass(index)} style={{ "--step-ms": `${stepMsFor(part)}ms` } as CSSProperties} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="map-caption" aria-hidden="true">
            {lit !== null && (
              <>
                <span>{two(lit)}</span>
                {parts[lit].label}
              </>
            )}
          </p>

          <div className="map-controls">
            <div ref={playGroupRef} className="map-play-group">
              <button type="button" className="map-play" onClick={togglePlay}>
                <Icon name={playIcon} />
                {playLabel}
              </button>
              <button
                type="button"
                className="map-step"
                aria-label={t("map.prev")}
                aria-disabled={active === 0 ? true : undefined}
                onClick={() => move(-1)}
              >
                <Icon name="prev" />
              </button>
              <button
                type="button"
                className="map-step"
                aria-label={t("map.next")}
                aria-disabled={active === last ? true : undefined}
                onClick={() => move(1)}
              >
                <Icon name="next" />
              </button>
            </div>
            {collapsible && withPoints.length > 0 && (
              <button type="button" className="map-ghost" onClick={toggleAll}>
                {allOpen ? t("map.collapseAll") : t("map.expandAll")}
              </button>
            )}
          </div>
        </div>
      )}

      <ol className="map-parts">
        {parts.map((part, index) => {
          const number = index + 1;
          const pointsId = `map-part-${number}-points`;
          const canToggle = collapsible && part.points.length > 0;
          const isOpen = !collapsible || open.has(index);
          const count = part.points.length > 0 && (
            <span className="map-count">
              {part.points.length}
              <span className="sr-only"> {t(part.points.length === 1 ? "map.point" : "map.points")}</span>
            </span>
          );
          return (
            <li
              key={index}
              ref={(node) => { partRefs.current[index] = node; }}
              id={`map-part-${number}`}
              className="map-part"
              data-on={index === lit ? "" : undefined}
              style={{ "--i": index } as CSSProperties}
              onFocus={() => activate(index)}
              onClick={() => activate(index)}
              {...hoverProps(index)}
            >
              <div className="map-part-head">
                <span className="map-index" aria-hidden="true">{two(index)}</span>
                <h3 className="map-label">
                  {canToggle ? (
                    <button
                      type="button"
                      className="map-disclosure"
                      aria-expanded={isOpen}
                      aria-controls={pointsId}
                      onClick={() => togglePart(index)}
                    >
                      <span>{part.label}</span>
                      {count}
                      <span className={isOpen ? "map-chevron map-chevron-open" : "map-chevron"} aria-hidden="true" />
                    </button>
                  ) : (
                    part.label
                  )}
                </h3>
                {!canToggle && count}
              </div>
              {part.startSeconds !== undefined && onSeek && (
                <div className="map-part-time">{timeButton(part.startSeconds)}</div>
              )}
              {part.points.length > 0 && (
                <ul id={pointsId} className="map-points" hidden={!isOpen}>
                  {part.points.map((point, pointIndex) => (
                    <li key={pointIndex} className="map-point" style={{ "--i": pointIndex } as CSSProperties}>
                      {point.label}
                      {timeButton(point.startSeconds)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <p role="status" className="sr-only">{announcement}</p>
    </section>
  );
}
