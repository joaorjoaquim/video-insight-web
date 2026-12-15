export interface SubmissionStep {
  label: string;
  done: boolean;
}

export interface SummaryMetric {
  label: string;
  value: string;
}

export interface Summary {
  thesis?: string;
  text: string;
  metrics: SummaryMetric[];
  topics?: string[];
  warnings?: string[];
}

export interface TranscriptBlock {
  time: string;
  text: string;
}

export interface InsightItem {
  text: string;
  label?: string;
  /** The words spoken, copied from the transcript. */
  evidence?: string;
  startSeconds?: number;
  confidence?: number;
  key?: boolean;
  quote?: boolean;
}

export interface InsightSection {
  title: string;
  startSeconds?: number;
  icon?: string;
  items: InsightItem[];
}

export interface Insights {
  chips: Array<{ label: string; variant: "secondary" | "destructive" }>;
  sections: InsightSection[];
  topics?: string[];
  summary?: string;
  warnings?: string[];
  extractedAt?: string;
  processedChunks?: number;
  originalTokenCount?: number;
}

export interface MindMapNode {
  label: string;
  startSeconds?: number;
  children?: MindMapNode[];
}

export interface MindMap {
  root: string;
  branches: MindMapNode[];
}

export interface Submission {
  id: string | number;
  videoUrl?: string;
  title: string;
  status: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt?: string;
  videoId?: string;
  duration: number | string;
  platform?: string;
  downloadUrl?: string;
  transcriptionId?: string;
  transcription?: string;
  summary: Summary;
  transcript?: TranscriptBlock[];
  insights: Insights;
  mindMap?: MindMap;
  processingProvider?: string;
  errorMessage?: string;
  failureCode?: string;
  /** Absent on analyses older than version 2. */
  analysisVersion?: number;
  /** Of its public link, while there is one open. */
  shareId?: string;
}
