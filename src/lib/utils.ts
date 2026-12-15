import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Public pages import it from its own file, because `cn` brings 8 kB of tailwind-merge with it.
export { formatDuration } from "./utils/format-duration";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
