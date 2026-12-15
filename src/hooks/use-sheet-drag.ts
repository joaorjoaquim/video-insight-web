"use client";
import { useRef, type PointerEvent } from "react";
import { prefersReducedMotion } from "../lib/utils/reduced-motion";

const START_PX = 6;
const CLOSE_RATIO = 0.3;
const FLICK_PX_PER_MS = 0.5;
const VELOCITY_WINDOW_MS = 100;
const UPWARD_RESISTANCE = 6;

interface Drag {
  startY: number;
  offset: number;
  /** Read once: asking the layout for it on every move costs a reflow per frame. */
  height: number;
  active: boolean;
  samples: Array<{ t: number; y: number }>;
}

/**
 * Pull-to-close for a bottom sheet. Spread `handleProps` on the area that starts the gesture and give the sheet's
 * element through `sheetRef`. The sheet follows the finger; a long pull or a quick flick closes it from where it is,
 * anything else lets it spring back. Buttons inside the area keep working.
 */
export function useSheetDrag(onClose: () => void) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  const move = (offset: number, height: number) => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.style.transform = offset ? `translateY(${offset}px)` : "";
    const visible = 1 - Math.max(0, offset) / height;
    sheet.parentElement?.style.setProperty("--sheet-visible", String(visible));
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    if ((event.target as Element).closest("button, a, input")) return;
    drag.current = {
      startY: event.clientY,
      offset: 0,
      height: sheetRef.current?.offsetHeight || 1,
      active: false,
      samples: [{ t: event.timeStamp, y: event.clientY }],
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current) return;
    const distance = event.clientY - current.startY;
    if (!current.active) {
      if (Math.abs(distance) < START_PX) return;
      current.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    current.offset = distance < 0 ? distance / UPWARD_RESISTANCE : distance;
    current.samples = [
      ...current.samples.filter((s) => event.timeStamp - s.t <= VELOCITY_WINDOW_MS),
      { t: event.timeStamp, y: event.clientY },
    ];
    move(current.offset, current.height);
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current;
    drag.current = null;
    const sheet = sheetRef.current;
    if (!current?.active || !sheet) return;

    const recent = current.samples.filter((s) => event.timeStamp - s.t <= VELOCITY_WINDOW_MS);
    const first = recent[0];
    const elapsed = first ? event.timeStamp - first.t : 0;
    const velocity = elapsed > 0 ? (event.clientY - first.y) / elapsed : 0;

    if (current.offset > current.height * CLOSE_RATIO || velocity > FLICK_PX_PER_MS) {
      // The inline transform stays: the exit keyframe has no start of its own and leaves from here.
      onClose();
      return;
    }

    const from = current.offset;
    move(0, current.height);
    if (prefersReducedMotion()) return;
    const ease = getComputedStyle(sheet).getPropertyValue("--ease-tape").trim() || "ease-out";
    sheet.animate(
      [{ transform: `translateY(${from}px)` }, { transform: "translateY(0)" }],
      { duration: 260, easing: ease }
    );
  };

  return {
    sheetRef,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}
