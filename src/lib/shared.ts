import type { PublicSummary } from "../types/shared";
import type { Locale } from "./i18n/config";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const SHARE_ID = /^[A-Za-z0-9]{16}$/;
export const isShareId = (id: string) => SHARE_ID.test(id);

export const shareTag = (id: string) => `share:${id}`;
export const sharedApiUrl = (id: string) => `${API}/shared/${id}`;

export const localeOf = ({ language }: PublicSummary): Locale => (language === "en" ? "en" : "pt-br");

/**
 * What a link shows, or null when it was closed or never existed. Any other answer throws, so that the last good copy
 * of the page stays. The page, its metadata and its card read from here, and the purge clears them together.
 */
export async function readShared(id: string): Promise<PublicSummary | null> {
  if (!isShareId(id)) return null;
  const response = await fetch(sharedApiUrl(id), { next: { tags: [shareTag(id)], revalidate: 300 } });
  if (response.status === 404 || response.status === 410) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for a shared summary`);
  return response.json();
}
