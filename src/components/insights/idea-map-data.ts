import type { MindMap, MindMapNode } from "../../types/submission";

export interface IdeaPoint {
  label: string;
  startSeconds?: number;
}

export interface IdeaPart {
  label: string;
  startSeconds?: number;
  points: IdeaPoint[];
}

// The API prompt writes this literal as the root of every map (video-ai.service.ts); it says nothing about the video.
const GENERIC_ROOT = /^(video insights|insights do v[ií]deo)$/i;

const sameText = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

const validSeconds = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;

function flattenPoints(nodes: MindMapNode[] | undefined, depth = 0): IdeaPoint[] {
  return (nodes ?? []).flatMap((node) => {
    const label = (node.label ?? "").trim();
    const own = label
      ? [{ label: depth > 0 ? `– ${label}` : label, startSeconds: validSeconds(node.startSeconds) }]
      : [];
    return [...own, ...flattenPoints(node.children, depth + 1)];
  });
}

/**
 * Today's analysis runs per chunk and concatenates the branches, so a long video can repeat a part.
 * Parts with the same label are merged into the first one; nothing else about the data changes.
 */
export function toParts(data?: MindMap): IdeaPart[] {
  const parts: IdeaPart[] = [];
  const byLabel = new Map<string, { part: IdeaPart; seen: Set<string> }>();
  for (const branch of data?.branches ?? []) {
    const label = (branch?.label ?? "").trim();
    if (!label) continue;
    const key = sameText(label);
    let entry = byLabel.get(key);
    if (!entry) {
      entry = { part: { label, startSeconds: validSeconds(branch.startSeconds), points: [] }, seen: new Set() };
      byLabel.set(key, entry);
      parts.push(entry.part);
    } else if (entry.part.startSeconds === undefined) {
      entry.part.startSeconds = validSeconds(branch.startSeconds);
    }
    for (const point of flattenPoints(branch.children)) {
      const pointKey = sameText(point.label);
      if (entry.seen.has(pointKey)) continue;
      entry.seen.add(pointKey);
      entry.part.points.push(point);
    }
  }
  return parts;
}

export function centralIdeaOf(data: MindMap | undefined, title: string): string {
  const root = (data?.root ?? "").trim();
  return root && !GENERIC_ROOT.test(root) ? root : title;
}

export function formatTime(total: number): string {
  const whole = Math.floor(total);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = String(whole % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/** How long "Percorrer" stays on a part: longer when it has more points to read. */
export const stepMsFor = (part: IdeaPart) => Math.min(6000, Math.max(3000, 2200 + 800 * part.points.length));

export const two = (index: number) => String(index + 1).padStart(2, "0");

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
