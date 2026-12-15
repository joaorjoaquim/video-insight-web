"use client";
import type { CSSProperties } from "react";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils";
import { youtubeAt } from "../../lib/utils/youtube";
import type { MindMap } from "../../types/submission";
import { centralIdeaOf, toParts, two } from "../insights/idea-map-data";
import { buildLinks, layoutMap, type MapNode } from "../insights/idea-map-layout";

// What an A4 page lying down leaves inside its margins, in CSS pixels.
const PAGE = { width: 990, height: 640 };
const MAX_PARTS = 9;
// Points are 15 px in the layout: under this scale they would print smaller than 6.5 pt.
const MIN_SCALE = 0.58;

interface PrintMapProps {
  map?: MindMap;
  title: string;
  videoUrl?: string;
}

/** The whole mind map on a page of its own, drawn by the same layout as the one on screen. */
export function PrintMap({ map, title, videoUrl }: PrintMapProps) {
  const t = useT();
  const parts = toParts(map);
  if (!parts.length || parts.length > MAX_PARTS) return null;

  const centralIdea = centralIdeaOf(map, title);
  const layout = layoutMap(centralIdea, parts, new Set(parts.keys()), "sides");
  const { bounds } = layout;
  const scale = Math.min(1, PAGE.width / bounds.w, PAGE.height / bounds.h);
  if (scale < MIN_SCALE) return null;

  const place = (node: MapNode): CSSProperties =>
    ({
      transform: `translate(${node.x - bounds.x}px, ${node.y - bounds.y}px)`,
      width: node.w,
      height: node.h,
      "--lines": node.lines,
    }) as CSSProperties;
  const time = (seconds: number | undefined) =>
    seconds === undefined ? null : (
      <a className="map-time" href={youtubeAt(videoUrl, seconds)}>
        {formatDuration(seconds)}
      </a>
    );

  return (
    <section className="print-map">
      <h2>{t("video.tab.mapLong")}</h2>
      <div style={{ width: bounds.w * scale, height: bounds.h * scale }}>
        <div className="print-map-world" style={{ transform: `scale(${scale})` }}>
          <svg className="mm-links" width="1" height="1" aria-hidden="true">
            <g transform={`translate(${-bounds.x} ${-bounds.y})`}>
              {buildLinks(layout, (node) => node).map((link) => (
                <path key={link.id} className={link.point < 0 ? "mm-link mm-link-part" : "mm-link"} d={link.d} />
              ))}
            </g>
          </svg>
          {layout.nodes.map((node) => {
            const part = parts[node.part];
            const side = node.side < 0 ? "left" : undefined;
            if (node.kind === "center") {
              return (
                <div key={node.id} className="mm-center" style={place(node)}>
                  <p className="mm-eyebrow">{t("map.central")}</p>
                  <p className="mm-text">{centralIdea}</p>
                </div>
              );
            }
            if (node.kind === "time") {
              return (
                <div key={node.id} className="mm-time-row" data-side={side} style={place(node)}>
                  {time(part.startSeconds)}
                </div>
              );
            }
            if (node.kind === "branch") {
              return (
                <div key={node.id} className="mm-branch" data-side={side} style={place(node)}>
                  <span className="mm-index">{two(node.part)}</span>
                  <span className="mm-text">{part.label}</span>
                </div>
              );
            }
            const point = part.points[node.point];
            return (
              <div key={node.id} className="mm-leaf" data-side={side} style={place(node)}>
                <span className="mm-text">{point.label}</span>
                {time(point.startSeconds)}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
