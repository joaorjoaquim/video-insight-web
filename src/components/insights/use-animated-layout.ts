import { useLayoutEffect, useReducer, useRef } from "react";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";
import type { MapLayout, MapNode } from "./idea-map-layout";

export interface Shown {
  x: number;
  y: number;
  o: number;
}

const DURATION = 380;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Where every node is right now, on the way from what was on screen to the target layout.
 * The first layout grows out of the center node, unless `growsIn` is false; later ones glide (leaves start on
 * their branch).
 * One requestAnimationFrame loop; under reduced motion the target is shown at once.
 */
export function useAnimatedLayout(layout: MapLayout | null, growsIn = true): Map<string, Shown> {
  const [, repaint] = useReducer((count: number) => count + 1, 0);
  const shown = useRef(new Map<string, Shown>());
  const lastMode = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!layout) return;
    const { nodes, mode } = layout;
    const first = lastMode.current === null;
    const still = prefersReducedMotion() || (first ? !growsIn : lastMode.current !== mode);
    lastMode.current = mode;

    if (still) {
      shown.current = new Map(nodes.map((node) => [node.id, { x: node.x, y: node.y, o: 1 }]));
      repaint();
      return;
    }

    const byId = new Map(nodes.map((node) => [node.id, node]));
    const center = nodes[0];
    const origin = (node: MapNode): Shown => {
      if (node.kind === "center") return { x: node.x, y: node.y, o: 0 };
      if (first) return { x: center.x + (center.w - node.w) / 2, y: center.y + (center.h - node.h) / 2, o: 0 };
      const branch = byId.get(`b${node.part}`);
      const at = branch && (shown.current.get(branch.id) ?? branch);
      if (!branch || !at || node.kind === "branch") return { x: node.x, y: node.y, o: 0 };
      const x = mode === "trunk" ? at.x : node.side > 0 ? at.x + branch.w : at.x - node.w;
      return { x, y: at.y + branch.h - node.h, o: 0 };
    };
    const from = new Map(nodes.map((node) => [node.id, shown.current.get(node.id) ?? origin(node)]));
    const delayOf = (node: MapNode) => (first ? Math.min(Math.max(node.part, 0) * 30, 280) : 0);

    shown.current = from;
    repaint();
    // Nothing to move (a part without points opened, the same set again): no loop.
    if (nodes.every((node) => { const a = from.get(node.id)!; return a.x === node.x && a.y === node.y && a.o === 1; })) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now: number) {
      let moving = false;
      const next = new Map<string, Shown>();
      for (const node of nodes) {
        const a = from.get(node.id)!;
        const t = Math.min(1, Math.max(0, (now - start - delayOf(node)) / DURATION));
        if (t < 1) moving = true;
        const e = easeOut(t);
        next.set(node.id, { x: a.x + (node.x - a.x) * e, y: a.y + (node.y - a.y) * e, o: a.o + (1 - a.o) * e });
      }
      shown.current = next;
      repaint();
      if (moving) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // `growsIn` only speaks of the first layout.
  }, [layout]);

  return shown.current;
}
