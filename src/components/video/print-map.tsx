"use client";
import type { CSSProperties } from "react";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils";
import { youtubeAt } from "../../lib/utils/youtube";
import type { MindMap } from "../../types/submission";
import { centralIdeaOf, toParts, two, type IdeaPart } from "../insights/idea-map-data";
import { buildLinks, layoutMap, type MapLayout, type MapNode } from "../insights/idea-map-layout";

// What a page lying down leaves inside its margins, in CSS pixels: the width of Letter, the height of A4.
const PAGE = { width: 940, height: 640 };
// Points are 15 px in the layout: under this scale they would print smaller than 6.5 pt.
const MIN_SCALE = 0.58;

interface PrintMapProps {
  map?: MindMap;
  title: string;
  videoUrl?: string;
}

interface MapPage {
  /** Position of the page's first part in the whole map. */
  first: number;
  parts: IdeaPart[];
  layout: MapLayout;
  scale: number;
}

/** The map in as few pages as keep it readable, its parts in order; none when not even one part a page would. */
function toPages(centralIdea: string, parts: IdeaPart[]): MapPage[] {
  for (let count = 1; count <= parts.length; count++) {
    const size = Math.ceil(parts.length / count);
    const pages: MapPage[] = [];
    for (let first = 0; first < parts.length; first += size) {
      const run = parts.slice(first, first + size);
      const layout = layoutMap(centralIdea, run, new Set(run.keys()), "sides");
      const scale = Math.min(1, PAGE.width / layout.bounds.w, PAGE.height / layout.bounds.h);
      pages.push({ first, parts: run, layout, scale });
    }
    if (pages.every((page) => page.scale >= MIN_SCALE)) return pages;
  }
  return [];
}

/** The whole mind map on pages of its own, drawn by the same layout as the one on screen. */
export function PrintMap({ map, title, videoUrl }: PrintMapProps) {
  const parts = toParts(map);
  // One part is already the list that follows.
  if (parts.length < 2) return null;

  const centralIdea = centralIdeaOf(map, title);
  const pages = toPages(centralIdea, parts);
  return pages.map((page, index) => (
    <PrintMapPage
      key={page.first}
      page={page}
      centralIdea={centralIdea}
      videoUrl={videoUrl}
      position={pages.length > 1 ? ` · ${index + 1}/${pages.length}` : ""}
    />
  ));
}

interface PrintMapPageProps {
  page: MapPage;
  centralIdea: string;
  videoUrl?: string;
  position: string;
}

function PrintMapPage({ page, centralIdea, videoUrl, position }: PrintMapPageProps) {
  const t = useT();
  const { first, parts, layout, scale } = page;
  const { bounds } = layout;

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
      <h2>
        {t("video.tab.mapLong")}
        {position}
      </h2>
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
                  <span className="mm-index">{two(first + node.part)}</span>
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
