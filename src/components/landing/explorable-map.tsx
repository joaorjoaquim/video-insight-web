"use client";
import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useT } from "../../lib/i18n";
import type IdeaMap from "../insights/idea-map";
import { useExample } from "./example-provider";
import { usePlayer } from "./landing-player";

const loadMap = () => import("../insights/idea-map");
const preloadMap = () => void loadMap().catch(() => {});

interface LiveMap {
  Map: typeof IdeaMap;
  /** Parts open in the drawing the live map takes over from, and the room that drawing had. */
  open: number[];
  height: number;
}

interface ExplorableMapProps {
  /** Id of the section's heading, which takes the focus when the button gives way to the map. */
  headingId: string;
}

/** The drawing of the map until somebody asks for the live one, which then takes its place and its size. */
export function ExplorableMap({ headingId }: ExplorableMapProps) {
  const t = useT();
  const { analysis, drawings, video, lang } = useExample();
  const { seek, playhead } = usePlayer();
  const rootRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<LiveMap | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { root, branches } = analysis.mindMap;
  const pointTotal = branches.reduce((sum, branch) => sum + (branch.children?.length ?? 0), 0);

  const explore = async () => {
    if (isLoading) return;
    setIsLoading(true);
    const chunk = await loadMap().catch(() => null);
    setIsLoading(false);
    const shown = [...(rootRef.current?.querySelectorAll<HTMLElement>(".map-drawing") ?? [])].find(
      (drawing) => drawing.offsetHeight > 0
    );
    if (!chunk || !shown?.dataset.open) return;
    setLive({ Map: chunk.default, open: shown.dataset.open.split(",").map(Number), height: shown.offsetHeight });
    document.getElementById(headingId)?.focus({ preventScroll: true });
  };

  // The drawing looks like the map, so a press on it asks for the map too; its times have their own answer.
  const onDrawingClick = (event: MouseEvent) => {
    const isOnButton = event.target instanceof Element && event.target.closest("button");
    if (!isOnButton && window.getSelection()?.isCollapsed !== false) void explore();
  };

  if (live) {
    return (
      <div className="landing-map" lang={lang} style={{ "--drawing-h": `${live.height}px` } as CSSProperties}>
        <live.Map
          key={root}
          view="map"
          data={analysis.mindMap}
          title={video.title}
          onSeek={seek}
          onShowInsights={() => {}}
          playhead={playhead}
          initialOpen={live.open}
        />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="landing-map" lang={lang}>
      <div className="landing-map-still">
        <p className="map-eyebrow">
          {branches.length} {t("map.parts")} · {pointTotal} {t("map.points")}
        </p>
        <div onClick={onDrawingClick}>{drawings}</div>
        <div className="map-controls">
          <button
            type="button"
            className="outline-button"
            aria-busy={isLoading || undefined}
            onPointerEnter={preloadMap}
            onFocus={preloadMap}
            onClick={explore}
          >
            {t("landing.map.explore")}
          </button>
        </div>
      </div>
    </div>
  );
}
