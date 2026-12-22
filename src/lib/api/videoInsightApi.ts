import api from "./axios";

// API endpoints
const ENDPOINTS = {
  VIDEOS: "/video",
  VIDEO: (id: string) => `/video/${id}`,
  VIDEO_STATUS: (id: string) => `/video/${id}/status`,
  VIDEO_SHARE: (id: string) => `/video/${id}/share`,
} as const;

// Types for API responses
export interface SubmitVideoRequest {
  videoUrl: string;
  /** The language the analysis is written in. */
  language: string;
}

export type VideoStatus = "pending" | "downloaded" | "transcribing" | "completed" | "failed";

/** What the list and a submission answer. The API sends "" and 0 for what it does not know yet. */
export interface VideoSummary {
  id: number;
  videoUrl: string;
  videoId?: string;
  title?: string;
  thumbnail?: string;
  duration?: number;
  status: VideoStatus;
  failureCode?: string;
  createdAt: string;
}

export interface VideosResponse {
  videos: VideoSummary[];
}

export interface VideoStatusResponse {
  id: number;
  status: VideoStatus;
  title?: string;
  thumbnail?: string;
  duration?: number;
  failureCode?: string;
  step?: "queued" | "transcribing" | "analyzing";
  progress?: number;
}

export interface VideoResponse {
  id: number;
  videoUrl: string;
  status: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
  message: string;
  videoId: string;
  title: string;
  thumbnail: string;
  duration: number;
  platform?: string;
  downloadUrl: string;
  transcriptionId: string;
  transcription: string; // This is a string, not an array
  errorMessage: string;
  shareId?: string;
  summary: {
    text: string;
    metrics: Array<{ label: string; value: string }>;
    topics: string[];
  };
  transcript?: Array<{ time: string; text: string }>; // Optional, we'll generate from transcription
  insights: {
    chips: Array<{ label: string; variant: "secondary" | "destructive" }>;
    sections: Array<{
      title: string;
      icon: string;
      items: Array<{
        text: string;
        confidence?: number;
        key?: boolean;
      }>;
    }>;
  };
  mindMap?: {
    root: string;
    branches: Array<{
      label: string;
      startSeconds?: number;
      children: Array<{ label: string; startSeconds?: number }>;
    }>;
  };
}

// An answer that never comes must not leave the person waiting, nor swallow the next request for the same thing.
const ANSWER_LIMIT = { timeout: 20_000 };
// The status route may wait on a transcript provider (up to 20 s) before it answers.
const STATUS_LIMIT = { timeout: 30_000 };

// API functions
export const videoInsightApi = {
  // Submit a new video
  submitVideo: async (
    data: SubmitVideoRequest
  ): Promise<VideoSummary> => {
    const response = await api.post(ENDPOINTS.VIDEOS, data, ANSWER_LIMIT);
    return response.data;
  },

  // Get all videos
  getVideos: async (): Promise<VideosResponse> => {
    const response = await api.get(ENDPOINTS.VIDEOS, ANSWER_LIMIT);
    return response.data;
  },

  // Get a specific video
  getVideo: async (id: string): Promise<VideoResponse> => {
    const response = await api.get(ENDPOINTS.VIDEO(id));
    return response.data;
  },

  // Get video status (for polling)
  getVideoStatus: async (id: string): Promise<VideoStatusResponse> => {
    const response = await api.get(ENDPOINTS.VIDEO_STATUS(id), STATUS_LIMIT);
    return response.data;
  },

  // Open the public link of a video, or get the one already open
  openShare: async (id: string): Promise<{ shareId: string }> => {
    const response = await api.post(ENDPOINTS.VIDEO_SHARE(id));
    return response.data;
  },

  // Close it for good. `purged` is false when a copy of the page may still show for a few minutes
  closeShare: async (id: string): Promise<{ purged: boolean }> => {
    const response = await api.delete(ENDPOINTS.VIDEO_SHARE(id));
    return response.data;
  },
};

// Query keys for TanStack Query
export const queryKeys = {
  videos: ["videos"] as const,
  video: (id: string) => ["video", id] as const,
  videoStatus: (id: string) => ["video-status", id] as const,
} as const;
