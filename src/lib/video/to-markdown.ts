import type { Submission } from "../../types/submission";
import { formatDuration } from "../utils";
import { youtubeAt } from "../utils/youtube";
import { cleanTitle } from "../utils/clean-title";
import { centralIdeaOf, toParts } from "../../components/insights/idea-map-data";
import { sectionTitle } from "./section-title";
import { linesOf, toParagraphs } from "./transcript";
import type { Locale } from "../i18n/config";
import type { TranslationKey } from "../i18n/locales/en";

export type VideoTab = "summary" | "map" | "outline" | "insights" | "transcript";

interface Language {
  locale: Locale;
  t: (key: TranslationKey) => string;
}

const link = (video: Submission, seconds: number | undefined) =>
  seconds === undefined ? "" : `[${formatDuration(seconds)}](${youtubeAt(video.videoUrl, seconds)}) `;

const sections: Record<VideoTab, (video: Submission, language: Language) => string[]> = {
  summary: ({ summary }, { t }) => [
    `## ${t("video.tab.summary")}`,
    ...(summary?.thesis ? [`**${summary.thesis}**`] : []),
    summary?.text ?? "",
    ...(summary?.topics?.length ? [summary.topics.join(" · ")] : []),
  ],
  map: (video, { t }) => [
    `## ${t("video.tab.mapLong")}`,
    [
      `- ${centralIdeaOf(video.mindMap, cleanTitle(video.title))}`,
      ...toParts(video.mindMap).flatMap((part) => [
        `  - ${link(video, part.startSeconds)}${part.label}`,
        ...part.points.map((point) => `    - ${link(video, point.startSeconds)}${point.label}`),
      ]),
    ].join("\n"),
  ],
  outline: (video, language) => sections.map(video, language),
  insights: (video, { t, locale }) => [
    `## ${t("video.tab.insights")}`,
    ...(video.insights?.sections ?? []).flatMap((section) => [
      `### ${link(video, section.startSeconds)}${sectionTitle(section.title, locale)}`,
      section.items
        .map((item) =>
          [
            `- ${link(video, item.startSeconds)}${item.label ? `**${item.label}**: ` : ""}${item.text}`,
            ...(item.evidence ? [`  > ${item.evidence}`] : []),
          ].join("\n")
        )
        .join("\n"),
    ]),
  ],
  transcript: (video, { t }) => [
    `## ${t("video.tab.transcript")}`,
    ...toParagraphs(linesOf(video), video.insights?.sections).flatMap((paragraph) => [
      ...(paragraph.heading ? [`### ${paragraph.heading}`] : []),
      `${link(video, paragraph.at)}${paragraph.text}`,
    ]),
  ],
};

/** What a tab shows, or everything, as Markdown: it survives a paste in notes, documents and chats. */
export function toMarkdown(video: Submission, tab: VideoTab | "all", language: Language): string {
  const tabs: VideoTab[] = tab === "all" ? ["summary", "map", "insights", "transcript"] : [tab];
  return [`# ${cleanTitle(video.title)}`, video.videoUrl ?? "", ...tabs.flatMap((name) => sections[name](video, language))]
    .filter(Boolean)
    .join("\n\n");
}
