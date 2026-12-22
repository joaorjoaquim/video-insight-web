// The same hosts and link shapes the API accepts (video-insight-api, transcript-providers/youtube-url.ts).
const WATCH_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
]);
const VIDEO_ID = /^[\w-]{11}$/;

/** The address as it will be sent, or null when the text is not a web address at all. */
export function normalizeUrl(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const isWeb = url.protocol === "https:" || url.protocol === "http:";
    return isWeb && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export function extractYouTubeId(text: string | undefined): string | null {
  const href = text && normalizeUrl(text);
  if (!href) return null;
  const url = new URL(href);

  let id: string | null | undefined;
  if (url.hostname === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (WATCH_HOSTS.has(url.hostname)) {
    id =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
  }
  return id && VIDEO_ID.test(id) ? id : null;
}

// An address with its scheme anywhere, also glued to the word before it; a YouTube one without the scheme only at the
// start of a word. No lookbehind: Safari before 16.4 cannot parse one, and this file would not load.
const LINKS =
  /https?:\/\/[^\s<>"'“”‘’«»]+|(^|[^\w.@/-])((?:(?:www|m|music)\.)?youtube\.com\/[^\s<>"'“”‘’«»]+|youtu\.be\/[^\s<>"'“”‘’«»]+)/gi;
const ENDS_A_LINK = /[A-Za-z\d_\-/=&%#+]/;

// A loop from the end: an expression ending in `+$` goes back over the run from every position, and a link followed
// by 100,000 dots took seconds.
function withoutTail(link: string): string {
  let end = link.length;
  while (end > 0 && !ENDS_A_LINK.test(link[end - 1])) end--;
  return link.slice(0, end);
}

/** The link a typed or pasted text carries: a YouTube video if it has one, else the first address, else null. */
export function linkIn(text: string): string | null {
  const whole = text.trim();
  if (normalizeUrl(whole) && extractYouTubeId(whole)) return whole;

  const candidates: string[] = [];
  for (const match of whole.matchAll(LINKS)) {
    const candidate = withoutTail(match[2] ?? match[0]);
    if (normalizeUrl(candidate)) candidates.push(candidate);
  }
  const video = candidates.find((candidate) => extractYouTubeId(candidate));
  if (video) return video;
  return normalizeUrl(whole) ? whole : candidates[0] ?? null;
}

export function videoIdIn(text: string): string | null {
  return extractYouTubeId(linkIn(text) ?? undefined);
}

/**
 * The YouTube link the field should take in place of a pasted text, or null to leave the paste to the browser (a
 * plain link, or no video in it). A link a chat app broke across lines is put back together.
 */
export function linkInPaste(pasted: string): string | null {
  const asIs = linkIn(pasted);
  if (asIs && extractYouTubeId(asIs)) return asIs === pasted.trim() ? null : asIs;

  // Tried second: taking the breaks out of a whole message glues its link to the next word.
  const joined = linkIn(pasted.replace(/[\r\n]+/g, ""));
  return joined && extractYouTubeId(joined) ? joined : null;
}

/** The plain address, without the playlist, time and tracking that come along with a pasted one. */
export const youtubeUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

export function youtubeAt(videoUrl: string | undefined, seconds: number): string {
  const id = extractYouTubeId(videoUrl);
  return id ? `https://youtu.be/${id}?t=${Math.floor(seconds)}` : videoUrl ?? "";
}

// i.ytimg.com sets no cookie, and hqdefault exists for every video (maxresdefault does not).
export function youtubeThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export type VideoInfo =
  | { state: "found"; title: string; channel: string }
  | { state: "missing" }
  | { state: "unknown" };

/** What YouTube says about a public video. Only a clear refusal counts as missing; anything else stays unknown. */
export async function fetchVideoInfo(videoId: string, signal: AbortSignal): Promise<VideoInfo> {
  const watch = encodeURIComponent(youtubeUrl(videoId));
  try {
    const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${watch}`, { signal });
    if ([400, 403, 404].includes(response.status)) return { state: "missing" };
    if (!response.ok) return { state: "unknown" };
    const data = (await response.json()) as { title?: string; author_name?: string };
    return { state: "found", title: data.title ?? "", channel: data.author_name ?? "" };
  } catch {
    return { state: "unknown" };
  }
}
