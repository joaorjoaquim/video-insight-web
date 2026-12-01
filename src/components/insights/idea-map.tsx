"use client";
import { useMemo, useState } from "react";
import { useT } from "../../lib/i18n";
import type { MindMap } from "../../types/submission";
import IdeaCanvas from "./idea-canvas";
import { centralIdeaOf, toParts } from "./idea-map-data";
import IdeaOutline from "./idea-outline";

interface IdeaMapProps {
  data?: MindMap;
  title: string;
  onSeek?: (seconds: number) => void;
  onShowInsights: () => void;
}

type View = "map" | "outline";

/**
 * The Mapa tab: the mind map and its linear reading ("Roteiro"), two views of the same parts.
 */
export default function IdeaMap({ data, title, onSeek, onShowInsights }: IdeaMapProps) {
  const t = useT();
  const parts = useMemo(() => toParts(data), [data]);
  const [view, setView] = useState<View>("map");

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
      <div className="map-toolbar">
        <p className="map-eyebrow">
          {parts.length} {t(parts.length === 1 ? "map.part" : "map.parts")}
          {pointTotal > 0 && ` · ${pointTotal} ${t(pointTotal === 1 ? "map.point" : "map.points")}`}
        </p>
        <div className="map-view" role="group" aria-label={t("map.view.label")}>
          {(["map", "outline"] as const).map((option) => (
            <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}>
              {t(`map.view.${option}`)}
            </button>
          ))}
        </div>
      </div>
      {view === "map" ? (
        <IdeaCanvas parts={parts} centralIdea={centralIdea} onSeek={onSeek} />
      ) : (
        <IdeaOutline parts={parts} centralIdea={centralIdea} onSeek={onSeek} />
      )}
    </div>
  );
}
