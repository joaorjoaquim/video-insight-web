import type { InsightSection } from "./submission";

/** What `GET /shared/:id` answers. The API sends nothing else about the video or about who made the summary. */
export interface PublicSummary {
  title: string;
  youtubeId: string;
  duration?: number;
  language: "pt-BR" | "en";
  channel: { name: string; url?: string };
  summary: { thesis: string; text: string; topics: string[] };
  sections: InsightSection[];
}
