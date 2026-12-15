"use client";
import { useMemo } from "react";
import { useT } from "../../lib/i18n";
import type { Playhead } from "../../lib/video/playhead";
import type { MindMap } from "../../types/submission";
import IdeaCanvas from "./idea-canvas";
import { centralIdeaOf, toParts } from "./idea-map-data";
import IdeaOutline from "./idea-outline";

interface IdeaMapProps {
  /** "map": the mind map (Mapa tab). "outline": its linear reading (Roteiro tab). Same parts, two views. */
  view: "map" | "outline";
  data?: MindMap;
  title: string;
  onSeek?: (seconds: number) => void;
  onShowInsights: () => void;
  /** Marks the point being played, on the map. */
  playhead?: Playhead;
  /** Parts the map starts with open, at once and in their places, when it takes over from a drawing of itself. */
  initialOpen?: readonly number[];
}

export default function IdeaMap({ view, data, title, onSeek, onShowInsights, playhead, initialOpen }: IdeaMapProps) {
  const t = useT();
  const parts = useMemo(() => toParts(data), [data]);

  if (parts.length === 0) {
    return (
      <section className="idea-map" aria-labelledby="map-empty-title">
        <div>
          <h2 id="map-empty-title" className="map-empty-title">{t("map.empty.title")}</h2>
          <p className="map-empty-body">{t("map.empty.body")}</p>
          <button type="button" className="map-ghost" onClick={onShowInsights}>
            {t("map.empty.action")}
          </button>
        </div>
      </section>
    );
  }

  const centralIdea = centralIdeaOf(data, title);
  const pointTotal = parts.reduce((sum, part) => sum + part.points.length, 0);

  return (
    <div className="idea-map">
      <p className="map-eyebrow">
        {parts.length} {t(parts.length === 1 ? "map.part" : "map.parts")}
        {pointTotal > 0 && ` · ${pointTotal} ${t(pointTotal === 1 ? "map.point" : "map.points")}`}
      </p>
      {view === "map" ? (
        <IdeaCanvas
          parts={parts}
          centralIdea={centralIdea}
          onSeek={onSeek}
          playhead={playhead}
          initialOpen={initialOpen}
        />
      ) : (
        <IdeaOutline parts={parts} centralIdea={centralIdea} onSeek={onSeek} />
      )}
    </div>
  );
}
