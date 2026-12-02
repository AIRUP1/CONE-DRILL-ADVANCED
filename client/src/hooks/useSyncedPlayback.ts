import { useRef, useState, useCallback, useEffect } from "react";
import type { SyncedVideoHandle } from "@/components/SyncedVideoPlayer";

// ─── Constants ─────────────────────────────────────────────────────────────────

const DRIFT_THRESHOLD_MS = 100; // re-align if any video drifts > 100ms from master
const RAF_INTERVAL_MS = 250;    // check drift every 250ms

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useSyncedPlayback(count: number) {
  // One ref slot per video (up to 4)
  const videoRefs = useRef<Array<React.RefObject<SyncedVideoHandle | null>>>([]);

  // Ensure we always have `count` ref objects (stable references)
  if (videoRefs.current.length !== count) {
    videoRefs.current = Array.from({ length: count }, (_, i) => videoRefs.current[i] ?? { current: null });
  }

  // Master playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeedState] = useState(1);

  // RAF handle for drift correction loop
  const rafRef = useRef<number | null>(null);
  const lastRafTime = useRef<number>(0);
  const masterTimeRef = useRef<number>(0); // latest committed master time

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const getVideos = useCallback((): SyncedVideoHandle[] => {
    return videoRefs.current
      .map((r) => r.current)
      .filter((v): v is SyncedVideoHandle => v !== null);
  }, []);

  // Collect the longest duration across all loaded videos
  const refreshDuration = useCallback(() => {
    const videos = getVideos();
    const max = Math.max(...videos.map((v) => v.getDuration()), 0);
    if (max > 0) setDuration(max);
  }, [getVideos]);

  // ── Drift-correction RAF loop ─────────────────────────────────────────────────

  const startDriftLoop = useCallback(() => {
    if (rafRef.current !== null) return; // already running

    const loop = (timestamp: number) => {
      if (timestamp - lastRafTime.current < RAF_INTERVAL_MS) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      lastRafTime.current = timestamp;

      const videos = getVideos();
      if (videos.length === 0) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      // Use the first video as the authoritative time source
      const masterTime = videos[0]!.getCurrentTime();
      masterTimeRef.current = masterTime;
      setCurrentTime(masterTime);

      // Re-align any video that has drifted beyond threshold
      for (let i = 1; i < videos.length; i++) {
        const delta = Math.abs(videos[i]!.getCurrentTime() - masterTime);
        if (delta > DRIFT_THRESHOLD_MS / 1000) {
          videos[i]!.seek(masterTime);
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  }, [getVideos]);

  const stopDriftLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Clean up on unmount
  useEffect(() => () => stopDriftLoop(), [stopDriftLoop]);

  // ── Master controls ───────────────────────────────────────────────────────────

  const play = useCallback(async () => {
    const videos = getVideos();
    if (videos.length === 0) return;
    await Promise.all(videos.map((v) => v.play()));
    setIsPlaying(true);
    startDriftLoop();
  }, [getVideos, startDriftLoop]);

  const pause = useCallback(() => {
    const videos = getVideos();
    videos.forEach((v) => v.pause());
    setIsPlaying(false);
    stopDriftLoop();
    // Capture exact position
    if (videos[0]) setCurrentTime(videos[0].getCurrentTime());
  }, [getVideos, stopDriftLoop]);

  const togglePlay = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, play, pause]);

  const seek = useCallback((time: number) => {
    const videos = getVideos();
    videos.forEach((v) => v.seek(time));
    masterTimeRef.current = time;
    setCurrentTime(time);
  }, [getVideos]);

  const setSpeed = useCallback((rate: number) => {
    const videos = getVideos();
    videos.forEach((v) => v.setSpeed(rate));
    setSpeedState(rate);
  }, [getVideos]);

  // ── Keyboard shortcuts ────────────────────────────────────────────────────────

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't fire if user is typing in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        seek(Math.max(0, masterTimeRef.current - 5));
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        seek(Math.min(duration, masterTimeRef.current + 5));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, seek, duration]);

  return {
    videoRefs: videoRefs.current,
    isPlaying,
    currentTime,
    duration,
    speed,
    play,
    pause,
    togglePlay,
    seek,
    setSpeed,
    refreshDuration,
  };
}
