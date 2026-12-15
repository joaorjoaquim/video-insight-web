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
