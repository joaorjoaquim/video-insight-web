import type { CSSProperties } from "react";
import type { MindMap } from "../../types/submission";
import { centralIdeaOf, toParts, two, type IdeaPart } from "../insights/idea-map-data";
import { buildLinks, layoutMap, type MapMode, type MapNode } from "../insights/idea-map-layout";
import { MapTime } from "./play-time";
import { Text } from "./text";

// The narrow map is laid out for this width and its nodes stretch to the room there is. On a 320 px phone there is a
// little less, which the slack of the layout's line lengths covers (landing-check looks for cut labels there).
const NARROW_WIDTH = 288;

interface MapDrawingsProps {
  mindMap: MindMap;
  /** The narrow map opens only the part that holds this time. */
  openingSeconds: number;
}

/**
 * The map as it looks before anybody touches it, drawn where the page is made, by the same layout as the live one. Both
 * shapes are in the HTML and the width of the section shows one. `explorable-map.tsx` puts the live map in its place.
 */
export function MapDrawings({ mindMap, openingSeconds }: MapDrawingsProps) {
  const parts = toParts(mindMap);
  const central = centralIdeaOf(mindMap, "");
  const opening = parts.findIndex((part) => part.points.some((point) => point.startSeconds === openingSeconds));

  return (
    <>
      <Drawing parts={parts} central={central} open={[...parts.keys()]} mode="sides" />
      <Drawing parts={parts} central={central} open={[opening]} mode="trunk" />
    </>
  );
}

interface DrawingProps {
  parts: IdeaPart[];
  central: string;
  open: number[];
  mode: MapMode;
}

function Drawing({ parts, central, open, mode }: DrawingProps) {
  const layout = layoutMap(central, parts, new Set(open), mode, NARROW_WIDTH);
  const { bounds } = layout;
  const nodes = new Map(layout.nodes.map((node) => [node.id, node]));

  const place = (id: string): CSSProperties => {
    const { x, y, w, h, lines } = nodes.get(id) as MapNode;
    return {
      transform: `translate(${x - bounds.x}px, ${y - bounds.y}px)`,
      width: mode === "trunk" ? `calc(100% - ${x}px)` : w,
      height: h,
      "--lines": lines,
    } as CSSProperties;
  };
  const sideOf = (id: string) => (nodes.get(id)?.side === -1 ? "left" : undefined);
  // A label too long for its lines is clamped by the layout: as on the live map, the node says so and keeps it whole.
  const whole = (id: string, label: string) => (nodes.get(id)?.clamped ? { "data-clamped": "", title: label } : undefined);

  return (
    <div
      className="map-drawing"
      data-mode={mode}
      data-open={open.join()}
      style={{ "--map-w": bounds.w, "--map-h": bounds.h } as CSSProperties}
    >
      <div className="map-drawing-world">
        <svg className="mm-links" width="1" height="1" aria-hidden="true">
          <g transform={`translate(${-bounds.x} ${-bounds.y})`}>
            {buildLinks(layout, (node) => node).map((link) => (
              <path key={link.id} className={link.point < 0 ? "mm-link mm-link-part" : "mm-link"} d={link.d} pathLength={1} />
            ))}
          </g>
        </svg>
        <div className="mm-center" style={place("c")} {...whole("c", central)}>
          <p className="mm-eyebrow">
            <Text k="map.central" />
          </p>
          <p className="mm-text">{central}</p>
        </div>
        <ul>
          {parts.map((part, index) => {
            const branch = `b${index}`;
            const isOpen = open.includes(index);
            return (
              <li key={branch}>
                <div className="mm-branch" data-side={sideOf(branch)} style={place(branch)} {...whole(branch, part.label)}>
                  <span className="mm-index" aria-hidden="true">
                    {two(index)}
                  </span>
                  <span className="mm-text">{part.label}</span>
                  <span className="mm-marker" aria-hidden="true">
                    {isOpen ? <i /> : part.points.length}
                  </span>
                </div>
                {part.startSeconds !== undefined && (
                  <div className="mm-time-row" data-side={sideOf(branch)} style={place(`t${index}`)}>
                    <MapTime seconds={part.startSeconds} />
                  </div>
                )}
                {isOpen && (
                  <ul>
                    {part.points.map((point, position) => {
                      const leaf = `l${index}.${position}`;
                      return (
                        <li key={leaf} className="mm-leaf" data-side={sideOf(leaf)} style={place(leaf)} {...whole(leaf, point.label)}>
                          <span className="mm-text">{point.label}</span>
                          {point.startSeconds !== undefined && <MapTime seconds={point.startSeconds} />}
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
    </div>
  );
}
