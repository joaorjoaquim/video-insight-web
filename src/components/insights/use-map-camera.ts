import { useCallback, useEffect, useMemo, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";
import type { Box } from "./idea-map-layout";

interface Camera {
  x: number;
  y: number;
  k: number;
}

const K_MIN = 0.3;
const K_MAX = 2;
const DRAG_THRESHOLD = 5;
// However far the person drags, this much of the map stays inside the stage.
const KEEP_INSIDE = 80;
const GRID = 24;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const fitScale = (box: Box, width: number, height: number, pad: number) =>
  Math.min((width - 2 * pad) / box.w, (height - 2 * pad) / box.h);

/**
 * Pan, zoom and framing for the map's stage. The camera lives in a ref and is written straight
 * to the DOM, so a drag never goes through a React render. `enabled` is false in "trunk" mode,
 * where the map sits in the page flow and the browser keeps its own scrolling.
 */
export function useMapCamera(enabled: boolean) {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const camera = useRef<Camera>({ x: 0, y: 0, k: 1 });
  const bounds = useRef<Box | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ camera: Camera; x: number; y: number; span: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const write = useCallback((next: Camera, glide: boolean) => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    const k = clamp(next.k, K_MIN, K_MAX);
    let { x, y } = next;
    const box = bounds.current;
    if (box) {
      x = clamp(x, KEEP_INSIDE - (box.x + box.w) * k, stage.clientWidth - KEEP_INSIDE - box.x * k);
      y = clamp(y, KEEP_INSIDE - (box.y + box.h) * k, stage.clientHeight - KEEP_INSIDE - box.y * k);
    }
    camera.current = { x, y, k };
    world.classList.toggle("mm-glide", glide);
    stage.classList.toggle("mm-glide", glide);
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    stage.style.backgroundPosition = `${x}px ${y}px`;
    stage.style.backgroundSize = `${GRID * k}px ${GRID * k}px`;
  }, []);

  const api = useMemo(() => {
    const zoomAt = (px: number, py: number, factor: number, glide: boolean) => {
      const current = camera.current;
      const k = clamp(current.k * factor, K_MIN, K_MAX);
      const ratio = k / current.k;
      write({ x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio, k }, glide);
    };
    return {
      setBounds(box: Box) {
        bounds.current = box;
      },
      /** Fits `box` in the stage; an axis that does not fit is centered on `anchor` instead. */
      frame(box: Box, options: { pad: number; kMin: number; kMax: number; anchor?: { x: number; y: number }; glide: boolean }) {
        const stage = stageRef.current;
        if (!stage) return;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const k = clamp(fitScale(box, width, height, options.pad), options.kMin, options.kMax);
        const anchor = options.anchor ?? { x: box.x + box.w / 2, y: box.y + box.h / 2 };
        const fitsX = box.w * k <= width - 2 * options.pad + 0.5;
        const fitsY = box.h * k <= height - 2 * options.pad + 0.5;
        write({
          k,
          x: fitsX ? (width - box.w * k) / 2 - box.x * k : width / 2 - anchor.x * k,
          y: fitsY ? (height - box.h * k) / 2 - box.y * k : height / 2 - anchor.y * k,
        }, options.glide);
      },
      /** The least pan that puts `box` inside the stage with a margin. */
      reveal(box: Box, margin: number) {
        const stage = stageRef.current;
        if (!stage) return;
        const { x, y, k } = camera.current;
        const left = box.x * k + x;
        const top = box.y * k + y;
        const right = left + box.w * k;
        const bottom = top + box.h * k;
        const dx = left < margin ? margin - left : right > stage.clientWidth - margin ? stage.clientWidth - margin - right : 0;
        const dy = top < margin ? margin - top : bottom > stage.clientHeight - margin ? stage.clientHeight - margin - bottom : 0;
        if (dx !== 0 || dy !== 0) write({ x: x + dx, y: y + dy, k }, true);
      },
      zoomBy(factor: number) {
        const stage = stageRef.current;
        if (stage) zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, factor, true);
      },
      zoomAt,
      isPointerDown: () => pointers.current.size > 0,
    };
  }, [write]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !enabled) return;
    // Plain wheel belongs to the page; only Ctrl/⌘ + wheel (and trackpad pinch) zooms the map.
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = stage.getBoundingClientRect();
      api.zoomAt(event.clientX - rect.left, event.clientY - rect.top, Math.exp(-event.deltaY * 0.0022), false);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    const tracked = pointers.current;
    return () => {
      stage.removeEventListener("wheel", onWheel);
      // The pointer handlers go away with `enabled`; so does any gesture they were tracking.
      tracked.clear();
      gesture.current = null;
    };
  }, [enabled, api]);

  const beginGesture = () => {
    const points = [...pointers.current.values()];
    if (points.length === 0) {
      gesture.current = null;
      return;
    }
    const [a, b] = points;
    gesture.current = {
      camera: { ...camera.current },
      x: b ? (a.x + b.x) / 2 : a.x,
      y: b ? (a.y + b.y) / 2 : a.y,
      span: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
      moved: gesture.current?.moved ?? false,
    };
  };

  const handlers = enabled
    ? {
        onPointerDown(event: PointerEvent<HTMLDivElement>) {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          // A new primary pointer means the last gesture is over, even if its pointerup never reached the stage.
          if (event.isPrimary) pointers.current.clear();
          if (pointers.current.size === 0) dragged.current = false;
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          gesture.current = null;
          beginGesture();
        },
        onPointerMove(event: PointerEvent<HTMLDivElement>) {
          const start = gesture.current;
          if (!start || !pointers.current.has(event.pointerId)) return;
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          const [a, b] = [...pointers.current.values()];
          const x = b ? (a.x + b.x) / 2 : a.x;
          const y = b ? (a.y + b.y) / 2 : a.y;
          if (!start.moved && !b && Math.hypot(x - start.x, y - start.y) <= DRAG_THRESHOLD) return;
          if (!start.moved) {
            start.moved = true;
            dragged.current = true;
            // Synthetic pointers (tests) cannot be captured; the gesture works without it.
            try {
              event.currentTarget.setPointerCapture(event.pointerId);
            } catch {}
          }
          const rect = event.currentTarget.getBoundingClientRect();
          const k = b && start.span > 0 ? clamp(start.camera.k * (Math.hypot(a.x - b.x, a.y - b.y) / start.span), K_MIN, K_MAX) : start.camera.k;
          const ratio = k / start.camera.k;
          const px = start.x - rect.left;
          const py = start.y - rect.top;
          write({ k, x: x - rect.left - (px - start.camera.x) * ratio, y: y - rect.top - (py - start.camera.y) * ratio }, false);
        },
        onPointerUp(event: PointerEvent<HTMLDivElement>) {
          pointers.current.delete(event.pointerId);
          beginGesture();
          // The click of this gesture, if any, fires before the timer; a later keyboard press must not be swallowed.
          if (pointers.current.size === 0) window.setTimeout(() => { dragged.current = false; }, 0);
        },
        onPointerCancel(event: PointerEvent<HTMLDivElement>) {
          pointers.current.delete(event.pointerId);
          beginGesture();
        },
        // A drag that started on a branch must not press it.
        onClickCapture(event: MouseEvent<HTMLDivElement>) {
          if (!dragged.current) return;
          dragged.current = false;
          event.preventDefault();
          event.stopPropagation();
        },
      }
    : {};

  return { stageRef, worldRef, handlers, ...api };
}
