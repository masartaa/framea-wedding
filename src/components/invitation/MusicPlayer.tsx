"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { isTrustedMediaUrl } from "@/lib/config-schema";
import { getAudioPlaybackUrl, isValidMusicPreset } from "@/lib/media-utils";
import {
  createPresetSynth,
  type PresetSynthController,
} from "@/lib/preset-synth";

export interface MusicPlayerHandle {
  start: () => void;
}

interface MusicPlayerProps {
  ref?: Ref<MusicPlayerHandle>;
  musicUrl: string;
  musicPreset: string;
  isOpened: boolean;
  hasBottomNav?: boolean;
}

export function MusicPlayer({
  ref,
  musicUrl,
  musicPreset,
  isOpened,
  hasBottomNav = false,
}: MusicPlayerProps) {
  const rawTrimmedUrl = musicUrl.trim();
  const trimmedUrl =
    rawTrimmedUrl.length > 0 && isTrustedMediaUrl(rawTrimmedUrl)
      ? rawTrimmedUrl
      : "";
  const playbackUrl = trimmedUrl ? getAudioPlaybackUrl(trimmedUrl) : "";
  const validPreset = isValidMusicPreset(musicPreset) ? musicPreset : null;
  const hasMusic = trimmedUrl.length > 0 || validPreset !== null;

  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<PresetSynthController | null>(null);
  const shouldResumeOnVisibleRef = useRef(false);
  const isPlayingRef = useRef(false);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (synthRef.current) {
      synthRef.current.stop();
    }
    isPlayingRef.current = false;
    setIsPlaying(false);
  };

  const startPlayback = () => {
    if (!hasMusic) {
      return;
    }

    if (trimmedUrl.length > 0) {
      const audio = audioRef.current;
      if (!audio) {
        return;
      }

      audio.volume = 0.7;
      if (
        audio.error ||
        audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE
      ) {
        audio.load();
      }

      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            isPlayingRef.current = true;
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            isPlayingRef.current = false;
            setIsPlaying(false);
            setAutoplayBlocked(true);
          });
      } else {
        isPlayingRef.current = true;
        setIsPlaying(true);
        setAutoplayBlocked(false);
      }
      return;
    }

    if (validPreset) {
      // Buat synth secara sinkron di dalam user gesture agar iOS Safari tidak memblokir AudioContext
      if (!synthRef.current) {
        synthRef.current = createPresetSynth(validPreset);
      }

      void synthRef.current
        .start()
        .then((started) => {
          isPlayingRef.current = started;
          setIsPlaying(started);
          setAutoplayBlocked(!started);
        })
        .catch(() => {
          isPlayingRef.current = false;
          setIsPlaying(false);
          setAutoplayBlocked(true);
        });
    }
  };

  const startPlaybackRef = useRef(startPlayback);
  const stopPlaybackRef = useRef(stopPlayback);

  useEffect(() => {
    startPlaybackRef.current = startPlayback;
    stopPlaybackRef.current = stopPlayback;
  });

  useImperativeHandle(ref, () => ({
    start: startPlayback,
  }));

  useEffect(() => {
    const pauseForBackground = () => {
      if (isPlayingRef.current) {
        shouldResumeOnVisibleRef.current = true;
        stopPlaybackRef.current();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseForBackground();
      } else if (shouldResumeOnVisibleRef.current) {
        shouldResumeOnVisibleRef.current = false;
        startPlaybackRef.current();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", pauseForBackground);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", pauseForBackground);
    };
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, [trimmedUrl, validPreset]);

  if (!hasMusic) {
    return null;
  }

  const audioElement =
    playbackUrl.length > 0 ? (
      <audio
        ref={audioRef}
        src={playbackUrl}
        loop
        playsInline
        preload="metadata"
        onPlay={() => {
          isPlayingRef.current = true;
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }}
        onPause={() => {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }}
        onError={() => {
          isPlayingRef.current = false;
          setIsPlaying(false);
          setAutoplayBlocked(true);
        }}
        className="hidden"
      />
    ) : null;

  const handleToggle = () => {
    if (isPlaying) {
      shouldResumeOnVisibleRef.current = false;
      setAutoplayBlocked(false);
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  // Selalu kembalikan Fragment yang sama agar <audio> tidak di-unmount saat isOpened berubah
  return (
    <>
      {audioElement}
      {isOpened ? (
        <div
          className={`fixed right-4 z-40 flex items-center gap-2 ${
            hasBottomNav ? "bottom-24" : "bottom-5"
          }`}
        >
          {autoplayBlocked && !isPlaying ? (
            <button
              type="button"
              onClick={handleToggle}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium shadow-md transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text)",
              }}
            >
              Ketuk untuk putar musik
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggle}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "Matikan musik latar" : "Putar musik latar"}
            title={isPlaying ? "Matikan musik" : "Putar musik"}
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border shadow-md transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{
              backgroundColor: isPlaying
                ? "var(--color-primary)"
                : "var(--color-background)",
              borderColor: "var(--color-primary)",
              color: isPlaying ? "var(--color-background)" : "var(--color-primary)",
            }}
          >
          {isPlaying ? (
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="vinyl-spin"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 6a6 6 0 0 1 6 6" opacity="0.55" />
              <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          )}
          </button>
        </div>
      ) : null}
    </>
  );
}
