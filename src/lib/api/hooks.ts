import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { useAppDispatch } from "../../core/hooks";
import { fetchProfile } from "../../core/slices/authSlice";
import {
  videoInsightApi,
  queryKeys,
  SubmitVideoRequest,
  type VideoResponse,
  type VideosResponse,
  type VideoStatus,
  type VideoSummary,
} from "./videoInsightApi";
import { getCredits } from "./authApi";

const FINISHED_VIDEO_STALE_MS = 5 * 60 * 1000;

export const isInProgress = (status: VideoStatus) => status !== "completed" && status !== "failed";

type SubmitVideoVariables = SubmitVideoRequest & {
  title?: string;
  thumbnail?: string;
};

// The API learns a video's title a moment after the submission. Until then the card keeps what the preview showed.
const previews = new Map<string, Pick<SubmitVideoVariables, "title" | "thumbnail">>();
export const previewOf = (id: number) => previews.get(String(id));

export const useSubmitVideo = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({ videoUrl, language }: SubmitVideoVariables) =>
      videoInsightApi.submitVideo({ videoUrl, language }),
    onSuccess: (video, { title, thumbnail }) => {
      previews.set(String(video.id), { title, thumbnail });
      // The same link sent twice comes back as the same video.
      queryClient.setQueryData<VideosResponse>(queryKeys.videos, (old) => ({
        ...old,
        videos: [video, ...(old?.videos ?? []).filter((other) => String(other.id) !== String(video.id))],
      }));
      queryClient.invalidateQueries({ queryKey: queryKeys.videos });
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      dispatch(fetchProfile());
    },
  });
};

export const useVideos = () => {
  return useQuery({
    queryKey: queryKeys.videos,
    queryFn: () => videoInsightApi.getVideos(),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
  });
};

// A finished video does not change. One still being processed does, so it is never served from the cache.
const videoQuery = (id: string) => ({
  queryKey: queryKeys.video(id),
  queryFn: () => videoInsightApi.getVideo(id),
});

export const VIDEO_ID = /^\d{1,9}$/;

export const useVideo = (id: string) => {
  return useQuery({
    ...videoQuery(id),
    enabled: VIDEO_ID.test(id),
    staleTime: (query) => (query.state.data?.status === "completed" ? FINISHED_VIDEO_STALE_MS : 0),
  });
};

/** Fetches a finished video when the person is about to open it, so that it opens already loaded. */
export const usePrefetchVideo = () => {
  const queryClient = useQueryClient();
  return (id: number) =>
    queryClient.prefetchQuery({ ...videoQuery(String(id)), staleTime: FINISHED_VIDEO_STALE_MS });
};

/** Opens and closes the public link of a video. The video in the cache always says which one is open. */
export const useShareLink = (id: string) => {
  const queryClient = useQueryClient();
  const remember = (shareId: string | undefined) =>
    queryClient.setQueryData<VideoResponse>(queryKeys.video(id), (video) => video && { ...video, shareId });

  const open = useMutation({
    mutationFn: () => videoInsightApi.openShare(id),
    onSuccess: ({ shareId }) => remember(shareId),
  });
  const close = useMutation({
    mutationFn: () => videoInsightApi.closeShare(id),
    onSuccess: () => remember(undefined),
  });
  return { open, close };
};

/**
 * Follows a video in progress. Asks every `interval` ms with the tab visible, not at all while it is hidden, and at
 * once when it comes back. `lostTouch` is true after three failed answers in a row.
 */
export const useVideoStatus = (id: number, enabled: boolean, interval: number) => {
  const query = useQuery({
    queryKey: queryKeys.videoStatus(String(id)),
    queryFn: () => videoInsightApi.getVideoStatus(String(id)),
    enabled,
    retry: false,
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data && !isInProgress(state.data.status) ? false : interval),
    refetchOnWindowFocus: "always",
  });

  const { errorUpdateCount, dataUpdatedAt } = query;
  const [failures, setFailures] = useState(0);
  useEffect(() => setFailures(0), [dataUpdatedAt]);
  useEffect(() => {
    if (errorUpdateCount > 0) setFailures((count) => count + 1);
  }, [errorUpdateCount]);

  return { data: query.data, lostTouch: failures >= 3 };
};

/**
 * Moves a video that has just ended to where it belongs in the list, and refreshes what depends on it. False when the
 * finished video could not be fetched.
 */
export const useSettleVideo = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return async (id: number, ended: Partial<VideoSummary>): Promise<boolean> => {
    queryClient.setQueryData<VideosResponse>(queryKeys.videos, (old) =>
      old && {
        ...old,
        videos: old.videos.map((video) => (String(video.id) === String(id) ? { ...video, ...ended } : video)),
      }
    );
    queryClient.invalidateQueries({ queryKey: queryKeys.videos });
    if (ended.status === "completed") {
      return queryClient.fetchQuery({ ...videoQuery(String(id)), staleTime: 0 }).then(
        () => true,
        () => false
      );
    }
    dispatch(fetchProfile());
    queryClient.invalidateQueries({ queryKey: ["credits"] });
    return true;
  };
};

// Hook for fetching credits and transactions
export const useCredits = (limit = 20) => {
  return useInfiniteQuery({
    queryKey: ["credits", limit],
    queryFn: ({ pageParam }: { pageParam?: string }) => getCredits(limit, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });
};

import {
  redeemPromoCode,
  getReferralInfo,
} from "./authApi";

export const useRedeemPromoCode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => redeemPromoCode(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
    },
  });
};

export const useReferralInfo = () => {
  return useQuery({
    queryKey: ["referral"],
    queryFn: () => getReferralInfo(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
};
