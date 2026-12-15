/** Without case or accents, and as long as the text given, so that a match's position is valid in the original. */
export function plain(text: string): string {
  // One character at a time only where there may be an accent: a transcript has tens of thousands of plain ones.
  return text.normalize("NFC").replace(/[A-Z]+|[^\x00-\x7F]/g, (found) => {
    if (found <= "\x7F") return found.toLowerCase();
    const bare = found.normalize("NFD")[0].toLowerCase();
    return bare.length === found.length ? bare : found;
  });
}

export type Range = [start: number, end: number];

export function findAll(plainText: string, plainQuery: string): Range[] {
  const found: Range[] = [];
  if (!plainQuery) return found;
  let at = plainText.indexOf(plainQuery);
  while (at >= 0) {
    found.push([at, at + plainQuery.length]);
    at = plainText.indexOf(plainQuery, at + plainQuery.length);
  }
  return found;
}
