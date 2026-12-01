const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS = {
  play: <path d="M3.5 1.75v8.5L10.5 6z" fill="currentColor" />,
  pause: <path d="M3 2h2.25v8H3zM6.75 2H9v8H6.75z" fill="currentColor" />,
  replay: <path d="M2.2 6a3.8 3.8 0 1 0 1.3-2.86M2 1.6v2h2" {...line} strokeWidth={1.4} />,
  prev: <path d="M7.5 2.5 4 6l3.5 3.5" {...line} />,
  next: <path d="M4.5 2.5 8 6 4.5 9.5" {...line} />,
  zoomIn: <path d="M6 2.25v7.5M2.25 6h7.5" {...line} />,
  zoomOut: <path d="M2.25 6h7.5" {...line} />,
  fit: <path d="M1.75 4.25v-2.5h2.5M7.75 1.75h2.5v2.5M10.25 7.75v2.5h-2.5M4.25 10.25h-2.5v-2.5" {...line} />,
};

export type IconName = keyof typeof ICONS;

/** The map's own small icon set, drawn in currentColor. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
