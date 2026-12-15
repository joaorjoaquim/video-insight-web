import type { Locale } from "../i18n/config";

// The analysis before version 2 put the points under ten fixed titles, in English whatever the video's language.
const OLD_TITLES: Record<string, string> = {
  "Key Insights": "Principais pontos",
  "Technical Details": "Detalhes técnicos",
  "Financial Analysis": "Análise financeira",
  "Strategic Points": "Pontos estratégicos",
  "Challenges & Solutions": "Desafios e soluções",
  "Best Practices": "Boas práticas",
  "Market Insights": "Visão de mercado",
  "Expert Tips": "Dicas",
  "Innovation Ideas": "Ideias",
  "Risk Factors": "Riscos",
};

export const sectionTitle = (title: string, locale: Locale) =>
  locale === "pt-br" ? OLD_TITLES[title] ?? title : title;
