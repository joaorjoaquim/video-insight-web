"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { LandingAnalysis, LandingVideo } from "../../content/landing-example";
import { readSavedLocale, useI18n } from "../../lib/i18n";
import type { TranscriptBlock } from "../../types/submission";

const loadEnglish = () => import("./english-example");

// With the words of the interface, and for the same reason: see lib/i18n.
if (typeof window !== "undefined" && readSavedLocale() === "en") void loadEnglish().catch(() => {});

interface Example {
  video: LandingVideo;
  passage: TranscriptBlock[];
  analysis: LandingAnalysis;
  /** The map drawn from `analysis`, in both shapes. */
  drawings: ReactNode;
  /** Every time of the analysis, to know where a point ends. */
  times: number[];
  /** Set while the analysis is in another language than the page. */
  lang?: string;
  /** The analysis in the language of the page could not be fetched. */
  isUntranslated: boolean;
}

const ExampleContext = createContext<Example | null>(null);

type LandingExampleProps = Pick<Example, "video" | "passage" | "analysis" | "drawings"> & { children: ReactNode };

/** The recorded result every section reads. It comes with the page in Portuguese; its English is fetched when asked. */
export function LandingExample({ video, passage, analysis, drawings, children }: LandingExampleProps) {
  const { locale } = useI18n();
  const [english, setEnglish] = useState<Pick<Example, "analysis" | "drawings"> | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const isEnglish = locale === "en";

  useEffect(() => {
    if (!isEnglish || english) return;
    loadEnglish().then(
      (chunk) => {
        setEnglish(chunk.englishExample);
        setHasFailed(false);
      },
      () => setHasFailed(true)
    );
  }, [isEnglish, english]);

  const example = useMemo(() => {
    const shown = (isEnglish && english) || { analysis, drawings };
    const { branches } = shown.analysis.mindMap;
    return {
      video,
      passage,
      ...shown,
      times: branches.flatMap((branch) => [branch, ...(branch.children ?? [])]).flatMap((node) => node.startSeconds ?? []),
      lang: isEnglish && !english ? video.lang : undefined,
      isUntranslated: isEnglish && !english && hasFailed,
    };
  }, [video, passage, analysis, drawings, isEnglish, english, hasFailed]);

  return <ExampleContext.Provider value={example}>{children}</ExampleContext.Provider>;
}

export function useExample(): Example {
  const example = useContext(ExampleContext);
  if (!example) throw new Error("useExample must be used inside LandingExample");
  return example;
}
