"use client";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useT } from "../../lib/i18n";
import { youtubeAt, youtubeUrl } from "../../lib/utils/youtube";
import { createPlayhead, useCurrentStart, type Playhead } from "../../lib/video/playhead";
import type { VideoPlayerHandle } from "../ui/video-player";
import type { VideoSlot } from "../video/video-slot";
import { useExample } from "./example-provider";

const loadSlot = () => import("../video/video-slot");

interface Player {
  /** Plays the video from there. The first press brings the player, and the last time pressed meanwhile is the one. */
  seek: (seconds: number) => void;
  playhead: Playhead;
}

const PlayerContext = createContext<Player | null>(null);

/** One player and one playhead for the whole page. The player waits in a corner, and nothing of it loads until a press. */
export function LandingPlayer({ children }: { children: ReactNode }) {
  const [playhead] = useState(createPlayhead);
  const [Slot, setSlot] = useState<typeof VideoSlot | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [missedSeconds, setMissedSeconds] = useState<number | null>(null);
  const playerRef = useRef<VideoPlayerHandle>(null);
  const waitingRef = useRef<number | null>(null);
  const openerRef = useRef<Element | null>(null);

  const seek = useCallback((seconds: number) => {
    openerRef.current = document.activeElement;
    setIsOpen(true);
    if (playerRef.current) {
      playerRef.current.seekTo(seconds);
      return;
    }
    waitingRef.current = seconds;
    setMissedSeconds(null);
    loadSlot().then(
      (chunk) => setSlot(() => chunk.VideoSlot),
      () => setMissedSeconds(waitingRef.current)
    );
  }, []);

  // Before the paint, so that the player goes straight to the video and its picture is never seen.
  useLayoutEffect(() => {
    if (!Slot || waitingRef.current === null) return;
    playerRef.current?.seekTo(waitingRef.current);
    waitingRef.current = null;
  }, [Slot]);

  const close = () => {
    setIsOpen(false);
    const opener = openerRef.current;
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
  };

  const player = useMemo(() => ({ seek, playhead }), [seek, playhead]);

  return (
    <PlayerContext.Provider value={player}>
      {children}
      <Dock isOpen={isOpen}>
        {Slot ? (
          <Video Slot={Slot} playerRef={playerRef} playhead={playhead} isOpen={isOpen} onClose={close} />
        ) : missedSeconds === null ? (
          <div className="player" />
        ) : (
          <Missed seconds={missedSeconds} onClose={close} />
        )}
      </Dock>
    </PlayerContext.Provider>
  );
}

function Dock({ isOpen, children }: { isOpen: boolean; children: ReactNode }) {
  const { video } = useExample();
  return (
    <aside className="player-dock" aria-label={video.title} hidden={!isOpen}>
      {children}
    </aside>
  );
}

interface VideoProps {
  Slot: typeof VideoSlot;
  playerRef: React.RefObject<VideoPlayerHandle | null>;
  playhead: Playhead;
  isOpen: boolean;
  onClose: () => void;
}

function Video({ Slot, playerRef, playhead, isOpen, onClose }: VideoProps) {
  const { video, analysis } = useExample();
  const parts = useMemo(
    () => analysis.mindMap.branches.map(({ label, startSeconds }) => ({ title: label, startSeconds, items: [] })),
    [analysis]
  );
  return (
    <Slot
      playerRef={playerRef}
      url={youtubeUrl(video.id)}
      title={video.title}
      sections={parts}
      playhead={playhead}
      isPlayerOn={isOpen}
      onPlayerChange={(isOn) => {
        if (!isOn) onClose();
      }}
    />
  );
}

/** The player's code did not arrive: the video is still one press away. */
function Missed({ seconds, onClose }: { seconds: number; onClose: () => void }) {
  const t = useT();
  const { video } = useExample();
  return (
    <div className="player-missed">
      <p role="alert">{t("player.error")}</p>
      <a href={youtubeAt(youtubeUrl(video.id), seconds)} target="_blank" rel="noopener noreferrer" className="quiet-button">
        {t("player.openYoutube")}
      </a>
      <button type="button" className="quiet-button" onClick={onClose}>
        {t("video.close")}
      </button>
    </div>
  );
}

export function usePlayer(): Player {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer must be used inside LandingPlayer");
  return player;
}

/** Whether the video is at this time: from it to the next time of the analysis. */
export function useIsPlaying(seconds: number): boolean {
  return useCurrentStart(usePlayer().playhead, useExample().times) === seconds;
}
