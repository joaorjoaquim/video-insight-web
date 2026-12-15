/** A title as a person would write it: many videos keep their file's name, with "_" where the spaces were. */
export function cleanTitle(title: string | undefined): string {
  const tidy = (title ?? "").replace(/\s+/g, " ").trim();
  return tidy.includes(" ") ? tidy : tidy.replace(/_+/g, " ").trim();
}
