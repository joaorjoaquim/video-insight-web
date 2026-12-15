"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useT } from "../../lib/i18n";
import { cn } from "../../lib/utils";
import { useCurrentStart, type Playhead } from "../../lib/video/playhead";
import { stickyTop } from "../../lib/utils/sticky-top";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";
import { formatTime, stepMsFor, two } from "./idea-map-data";
import type { IdeaPart } from "./idea-map-data";
import { Icon } from "./idea-map-icons";
import { buildLinks, layoutMap, unionBox } from "./idea-map-layout";
import type { Box, MapLayout, MapMode, MapNode } from "./idea-map-layout";
import { useAnimatedLayout } from "./use-animated-layout";
import { useIdeaMapPlay } from "./use-idea-map-play";
import { fitScale, useMapCamera } from "./use-map-camera";

interface IdeaCanvasProps {
  parts: IdeaPart[];
  centralIdea: string;
  onSeek?: (seconds: number) => void;
  playhead?: Playhead;
  initialOpen?: readonly number[];
}

// Below this stage width the two-sided map cannot stay readable: the tree hangs from a trunk in the page flow.
const SIDES_FROM = 720;
const HOME = { pad: 28, kMin: 0.55, kMax: 1.1 };
const FOCUS = { pad: 56, kMin: 0.75, kMax: 1 };
const ZOOM_STEP = 1.25;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The mind map: the central idea in the middle, one branch per part around it, one leaf per point,
 * every one joined by a drawn link. Positions come from `layoutMap`, never from measuring nodes.
 */
export default function IdeaCanvas({ parts, centralIdea, onSeek, playhead, initialOpen }: IdeaCanvasProps) {
  const t = useT();
  const last = parts.length - 1;
  const withPoints = useMemo(() => parts.flatMap((part, index) => (part.points.length > 0 ? [index] : [])), [parts]);

  const times = useMemo(
    () => parts.flatMap((part) => [part.startSeconds, ...part.points.map((point) => point.startSeconds)]),
    [parts]
  );
  const playing = useCurrentStart(playhead, times);

  // The stage's width and the window's height are the only things read from the page.
  const [stage, setStage] = useState<{ width: number; viewport: number } | null>(null);
  const [open, setOpen] = useState<ReadonlySet<number> | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [revealRequest, setRevealRequest] = useState<{ index: number } | null>(null);

  const mode: MapMode | null = stage ? (stage.width >= SIDES_FROM ? "sides" : "trunk") : null;
  const trunkWidth = stage ? clamp(stage.width - 32, 260, 420) : 311;
  const camera = useMapCamera(mode === "sides");
  const { stageRef, worldRef, setBounds, frame } = camera;
  const playGroupRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<ReadonlySet<number>>(new Set());
  // The branch "Percorrer" opened by itself closes again when the play moves on.
  const openedByPlayRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    // Width only: the stage's own height follows the layout, and a taller window is no reason to move the camera.
    const read = () => {
      const width = Math.round(element.getBoundingClientRect().width);
      setStage((previous) => (previous && previous.width === width ? previous : { width, viewport: window.innerHeight }));
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [stageRef]);

  const layoutFor = useCallback(
    (openSet: ReadonlySet<number>, forMode: MapMode) => layoutMap(centralIdea, parts, openSet, forMode, trunkWidth),
    [centralIdea, parts, trunkWidth],
  );

  // The stage is sized for the map with every part open, so it never jumps when a branch opens.
  const stageHeight = useMemo(() => {
    if (!stage || mode !== "sides") return 320;
    const tallest = layoutFor(new Set(withPoints), "sides").bounds.h;
    return clamp(tallest + 120, 320, Math.max(320, Math.min(680, 0.74 * stage.viewport)));
  }, [stage, mode, layoutFor, withPoints]);

  // Decided once, when the stage is first measured: a short video opens whole when it fits readably.
  useLayoutEffect(() => {
    if (!stage || !mode || open !== null) return;
    if (initialOpen) {
      openRef.current = new Set(initialOpen);
      setOpen(openRef.current);
      return;
    }
    const all = new Set(withPoints);
    let whole = parts.length <= 6;
    if (whole && mode === "sides") whole = fitScale(layoutFor(all, "sides").bounds, stage.width, stageHeight, HOME.pad) >= 0.7;
    openRef.current = whole ? all : new Set();
    setOpen(openRef.current);
  }, [stage, mode, open, initialOpen, parts.length, withPoints, layoutFor, stageHeight]);

  const layout = useMemo(() => (mode && open ? layoutFor(open, mode) : null), [mode, open, layoutFor]);
  const shown = useAnimatedLayout(layout, initialOpen === undefined);
  const boxOf = (node: MapNode): Box => {
    const at = shown.get(node.id);
    return { x: at?.x ?? node.x, y: at?.y ?? node.y, w: node.w, h: node.h };
  };

  const goHome = useCallback(
    (target: MapLayout, glide: boolean) => {
      setBounds(target.bounds);
      const center = target.nodes[0];
      frame(target.bounds, { ...HOME, anchor: { x: center.x + center.w / 2, y: center.y + center.h / 2 }, glide });
    },
    // The camera's functions are stable; depending on the whole object would send the map home on every render.
    [setBounds, frame],
  );

  // Home at mount and whenever the stage changes size; opening parts moves the camera from the handlers instead.
  const homeKey = layout && mode === "sides" ? stage?.width ?? null : null;
  const layoutRef = useRef<MapLayout | null>(null);
  layoutRef.current = layout;
  useLayoutEffect(() => {
    if (homeKey && layoutRef.current) goHome(layoutRef.current, false);
  }, [homeKey, goHome]);

  useEffect(() => {
    if (layout && mode === "sides") setBounds(layout.bounds);
  }, [layout, mode, setBounds]);

  const commitOpen = (next: ReadonlySet<number>) => {
    openRef.current = next;
    setOpen(next);
  };

  /** Brings a branch and its leaves into view: the camera frames them, or (in the page flow) the page reveals them. */
  const focusPart = (index: number, openSet: ReadonlySet<number>, scrollPage: boolean) => {
    if (mode !== "sides") {
      if (scrollPage) setRevealRequest({ index });
      return;
    }
    const target = layoutFor(openSet, "sides");
    camera.setBounds(target.bounds);
    const subtree = unionBox(target.nodes.filter((node) => node.part === index));
    const withCenter = unionBox([subtree, target.nodes[0]]);
    const element = stageRef.current;
    const roomy = element ? fitScale(withCenter, element.clientWidth, element.clientHeight, FOCUS.pad) >= 0.9 : false;
    camera.frame(roomy ? withCenter : subtree, { ...FOCUS, glide: true });
  };

  useEffect(() => {
    if (!revealRequest) return;
    const reduced = prefersReducedMotion();
    // Wait for the layout to settle: a part closing above would move the branch after the scroll was aimed.
    const timer = window.setTimeout(() => {
      const element = stageRef.current;
      const branch = element?.querySelector(`.mm-branch[data-part="${revealRequest.index}"]`);
      if (!element || !branch) return;
      // One scroll that shows the branch under the sticky header and, when they fit, its points too.
      const leaves = element.querySelectorAll(`.mm-leaf[data-part="${revealRequest.index}"]`);
      const top = branch.getBoundingClientRect().top - stickyTop() - 39;
      const bottom = (leaves[leaves.length - 1] ?? branch).getBoundingClientRect().bottom + 24 - window.innerHeight;
      const delta = top < 0 ? top : bottom > 0 ? Math.min(bottom, top) : 0;
      if (delta !== 0) window.scrollBy({ top: delta, behavior: reduced ? "instant" : "smooth" });
    }, reduced ? 0 : 400);
    return () => window.clearTimeout(timer);
  }, [revealRequest, stageRef]);

  const announce = (index: number) =>
    setAnnouncement(`${t("map.partName")} ${index + 1} ${t("map.of")} ${parts.length}: ${parts[index].label}`);

  const enterStep = (index: number, byPerson: boolean) => {
    setActive(index);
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
    focusPart(index, next, byPerson || !prefersReducedMotion());
    announce(index);
  };
  const enterStepRef = useRef(enterStep);
  enterStepRef.current = enterStep;

  const play = useIdeaMapPlay({
    count: parts.length,
    stepMs: useCallback((index: number) => stepMsFor(parts[index]), [parts]),
    onAdvance: useCallback((index: number) => enterStepRef.current(index, false), []),
    controlsRef: playGroupRef,
  });

  const activate = (index: number) => {
    play.reset();
    setActive(index);
  };

  const pressBranch = (index: number) => {
    activate(index);
    if (openedByPlayRef.current === index) openedByPlayRef.current = null;
    const next = new Set(openRef.current);
    if (parts[index].points.length > 0) {
      if (next.delete(index)) {
        commitOpen(next);
        return;
      }
      next.add(index);
      commitOpen(next);
    }
    focusPart(index, next, true);
  };

  const allOpen = open !== null && withPoints.every((index) => open.has(index));
  const toggleAll = () => {
    openedByPlayRef.current = null;
    const next: ReadonlySet<number> = allOpen ? new Set() : new Set(withPoints);
    commitOpen(next);
    if (mode === "sides") goHome(layoutFor(next, "sides"), true);
  };

  const move = (delta: -1 | 1) => {
    const target = active === null ? 0 : active + delta;
    if (target < 0 || target > last) return;
    if (play.status === "playing") {
      play.start(target);
      enterStep(target, true);
      return;
    }
    play.reset();
    setActive(target);
    const next = new Set(openRef.current);
    if (parts[target].points.length > 0) next.add(target);
    commitOpen(next);
    focusPart(target, next, true);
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

  const pauseOnPointer = (event: PointerEvent<HTMLElement>) => {
    if (play.status !== "playing") return;
    if (event.target instanceof Node && playGroupRef.current?.contains(event.target)) return;
    play.pause();
  };

  const onStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (mode !== "sides" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") camera.zoomBy(ZOOM_STEP);
    else if (event.key === "-") camera.zoomBy(1 / ZOOM_STEP);
    else if (event.key === "0" && layout) goHome(layout, true);
    else return;
    event.preventDefault();
  };

  const hoverProps = (index: number) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !camera.isPointerDown()) setHovered(index);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(null);
    },
  });

  const timeButton = (seconds: number | undefined, node: MapNode | undefined) => {
    if (seconds === undefined || !onSeek) return null;
    const text = formatTime(seconds);
    return (
      <button
        type="button"
        className="map-time"
        aria-label={`${t("map.seek")} ${text}`}
        aria-current={seconds === playing || undefined}
        onClick={() => onSeek(seconds)}
        onFocus={(event) => {
          if (mode === "sides" && node && event.currentTarget.matches(":focus-visible")) camera.reveal(node, 24);
        }}
      >
        {text}
      </button>
    );
  };

  const lit = hovered ?? active;
  const inSession = play.status !== "idle" && play.index !== null;
  const running = inSession && play.status !== "ended" ? play.index : null;
  const visited = (part: number) => inSession && (part < play.index! || (play.status === "ended" && part === play.index));
  const playLabel = play.status === "playing" ? t("map.pause") : play.status === "ended" ? t("map.replay") : t("map.play");
  const playIcon = play.status === "playing" ? "pause" : play.status === "ended" ? "replay" : "play";

  const nodes = layout?.nodes ?? [];
  const nodeOf = new Map(nodes.map((node) => [node.id, node]));
  const place = (node: MapNode | undefined): CSSProperties => {
    if (!node) return { display: "none" };
    const at = shown.get(node.id);
    const opacity = at ? at.o : 0;
    return {
      transform: `translate(${at?.x ?? node.x}px, ${at?.y ?? node.y}px)`,
      width: node.w,
      height: node.h,
      opacity: opacity < 1 ? opacity : undefined,
      "--lines": node.lines,
    } as CSSProperties;
  };
  const links = layout ? buildLinks(layout, boxOf) : [];
  const flowHeight = mode === "trunk" && nodes.length > 0 ? Math.max(...nodes.map((node) => boxOf(node).y + node.h)) + 32 : undefined;
  const center = nodeOf.get("c");

  return (
    <section
      className="mm-view"
      aria-labelledby="map-central-idea"
      data-lit={lit !== null ? "" : undefined}
      onPointerDownCapture={pauseOnPointer}
    >
      <div
        ref={stageRef}
        className="mm-stage"
        data-mode={mode ?? undefined}
        style={{ height: flowHeight ?? stageHeight }}
        onKeyDown={onStageKeyDown}
        {...camera.handlers}
      >
        {layout && (
          <div ref={worldRef} className="mm-world" style={mode === "trunk" ? { transform: "translate(16px, 16px)" } : undefined}>
            <svg className="mm-links" width="1" height="1" aria-hidden="true" focusable="false">
              {links.map((link) => (
                <path
                  key={link.id}
                  // The running part's own link stays plain: the accent drawn over it is the progress.
                  className={cn(
                    "mm-link",
                    link.point < 0 && "mm-link-part",
                    !(link.point < 0 && link.part === running) && (link.part === lit || visited(link.part)) && "mm-link-lit",
                  )}
                  data-part={link.part}
                  data-point={link.point >= 0 ? link.point : undefined}
                  d={link.d}
                />
              ))}
              {links.map((link) =>
                link.point < 0 && link.part === running ? (
                  <path
                    key={`run-${link.id}`}
                    className={play.status === "paused" ? "mm-link-run mm-link-paused" : "mm-link-run"}
                    style={{ "--step-ms": `${stepMsFor(parts[link.part])}ms` } as CSSProperties}
                    pathLength={1}
                    d={link.d}
                  />
                ) : null,
              )}
            </svg>

            <div className="mm-center" style={place(center)} data-clamped={center?.clamped ? "" : undefined} title={center?.clamped ? centralIdea : undefined}>
              <p className="mm-eyebrow">{t("map.central")}</p>
              <h2 id="map-central-idea" className="mm-text">{centralIdea}</h2>
            </div>

            <ul className="mm-tree">
              {parts.map((part, index) => {
                const branch = nodeOf.get(`b${index}`);
                const isOpen = open?.has(index) ?? false;
                const count = part.points.length;
                const leavesId = `map-branch-${index + 1}-points`;
                const countText = count > 0 ? `, ${count} ${t(count === 1 ? "map.point" : "map.points")}` : "";
                return (
                  <li key={index}>
                    <button
                      type="button"
                      className="mm-branch"
                      style={place(branch)}
                      data-part={index}
                      data-side={branch && branch.side < 0 ? "left" : undefined}
                      data-on={index === lit ? "" : undefined}
                      data-clamped={branch?.clamped ? "" : undefined}
                      title={branch?.clamped ? part.label : undefined}
                      aria-label={`${t("map.partName")} ${two(index)}: ${part.label}${countText}`}
                      aria-current={index === lit ? "step" : undefined}
                      aria-expanded={count > 0 ? isOpen : undefined}
                      aria-controls={count > 0 ? leavesId : undefined}
                      onClick={() => pressBranch(index)}
                      onFocus={(event) => {
                        // Keyboard focus only: a mouse press focuses the button too, and a drag must not light it.
                        if (!event.currentTarget.matches(":focus-visible")) return;
                        if (active !== index) activate(index);
                        if (mode === "sides" && branch) camera.reveal(branch, 24);
                      }}
                      {...hoverProps(index)}
                    >
                      <span className="mm-index" aria-hidden="true">{two(index)}</span>
                      <span className="mm-text">{part.label}</span>
                      {count > 0 && <span className="mm-marker" aria-hidden="true">{isOpen ? <i /> : count}</span>}
                    </button>
                    {part.startSeconds !== undefined && onSeek && (
                      <div className="mm-time-row" style={place(nodeOf.get(`t${index}`))} data-side={branch && branch.side < 0 ? "left" : undefined}>
                        {timeButton(part.startSeconds, nodeOf.get(`t${index}`))}
                      </div>
                    )}
                    {count > 0 && (
                      <ul id={leavesId} hidden={!isOpen}>
                        {isOpen &&
                          part.points.map((point, pointIndex) => {
                            const leaf = nodeOf.get(`l${index}.${pointIndex}`);
                            return (
                              <li
                                key={pointIndex}
                                className="mm-leaf"
                                style={place(leaf)}
                                data-part={index}
                                data-side={leaf && leaf.side < 0 ? "left" : undefined}
                                data-on={index === lit ? "" : undefined}
                                data-clamped={leaf?.clamped ? "" : undefined}
                                title={leaf?.clamped ? point.label : undefined}
                              >
                                <span className="mm-text">{point.label}</span>
                                {timeButton(point.startSeconds, leaf)}
                              </li>
                            );
                          })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <div className="map-controls">
        {parts.length > 1 && (
          <div ref={playGroupRef} className="map-play-group">
            <button type="button" className="map-play" onClick={togglePlay}>
              <Icon name={playIcon} />
              {playLabel}
            </button>
            <button type="button" className="map-step" aria-label={t("map.prev")} aria-disabled={active === 0 ? true : undefined} onClick={() => move(-1)}>
              <Icon name="prev" />
            </button>
            <button type="button" className="map-step" aria-label={t("map.next")} aria-disabled={active === last ? true : undefined} onClick={() => move(1)}>
              <Icon name="next" />
            </button>
          </div>
        )}
        <div className="map-play-group">
          {mode === "sides" && (
            <>
              <button type="button" className="map-step" aria-label={t("map.zoomOut")} onClick={() => camera.zoomBy(1 / ZOOM_STEP)}>
                <Icon name="zoomOut" />
              </button>
              <button type="button" className="map-step" aria-label={t("map.zoomIn")} onClick={() => camera.zoomBy(ZOOM_STEP)}>
                <Icon name="zoomIn" />
              </button>
              <button type="button" className="map-step" aria-label={t("map.fit")} onClick={() => layout && goHome(layout, true)}>
                <Icon name="fit" />
              </button>
            </>
          )}
          {parts.length >= 7 && withPoints.length > 0 && (
            <button type="button" className="map-ghost" onClick={toggleAll}>
              {allOpen ? t("map.collapseAll") : t("map.expandAll")}
            </button>
          )}
        </div>
      </div>
      {mode === "sides" && (
        <p className="mm-hint" aria-hidden="true">
          <span className="mm-hint-fine">{t("map.hint.fine")}</span>
          <span className="mm-hint-coarse">{t("map.hint.coarse")}</span>
        </p>
      )}

      <p role="status" className="sr-only">{announcement}</p>
    </section>
  );
}
