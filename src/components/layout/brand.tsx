import { cn } from "../../lib/utils";

/** The mark and the name. `compact` drops the name on narrow phones, where the header's controls need the room. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <img src="/logo-mark.webp" alt="" width={29} height={28} className="h-7 w-auto" />
      <span
        className={cn(
          "font-[family-name:var(--font-display-br)] text-lg text-[var(--ink-1)]",
          compact && "max-[479px]:sr-only"
        )}
      >
        SummaryVideos
      </span>
    </span>
  );
}
