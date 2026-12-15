import type { MindMap } from "../../types/submission";

/** Room between two parts of the small line, in the size of the text it sits under. */
const GAP = "0.07em";

/**
 * The video's line as a background, for where there is no room for the real one: under the word of the headline.
 * One stretch per part, as long as the part.
 */
export function lineArt({ branches }: MindMap, duration: number): string {
  const ends = branches
    .slice(1)
    .flatMap((branch) => branch.startSeconds ?? [])
    .map((seconds) => `${((seconds / duration) * 100).toFixed(2)}%`);
  const stops = ends.map((end) => `currentColor 0 calc(${end} - ${GAP}), transparent 0 ${end}`);
  return `linear-gradient(90deg, ${[...stops, "currentColor 0"].join(", ")})`;
}
