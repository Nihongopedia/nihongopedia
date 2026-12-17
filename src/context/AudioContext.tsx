"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useSettings } from "./SettingsContext";

export type SoundEffect = "correct" | "wrong" | "win";

interface AudioContextValue {
  play: (sfx: SoundEffect) => void;
  startBgm: () => void;
  stopBgm: () => void;
}

const SOUND_FILES = {
  bgm: "/sounds/bgm.mp3",
  correct: "/sounds/correct.wav",
  wrong: "/sounds/wrong.wav",
  win: "/sounds/win.wav",
} as const;

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const { musicOn, musicVolume, sfxOn, speakerVolume } = useSettings();
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const sfxPoolRef = useRef<Map<SoundEffect, HTMLAudioElement>>(new Map());
  const bgmWantedRef = useRef(false);

  const ensureBgm = useCallback(() => {
    if (!bgmRef.current && typeof Audio !== "undefined") {
      const audio = new Audio(SOUND_FILES.bgm);
      audio.loop = true;
      audio.preload = "auto";
      bgmRef.current = audio;
    }
    return bgmRef.current;
  }, []);

  useEffect(() => {
    if (musicOn) {
      if (bgmWantedRef.current) {
        const bgm = ensureBgm();
        if (bgm) {
          bgm.volume = musicVolume;
          if (bgm.paused) {
            bgm.play().catch(() => {});
          }
        }
      } else if (bgmRef.current) {
        bgmRef.current.volume = musicVolume;
      }
    } else {
      bgmRef.current?.pause();
    }
  }, [musicOn, musicVolume, ensureBgm]);

  const startBgm = useCallback(() => {
    bgmWantedRef.current = true;
    if (!musicOn) return;
    const bgm = ensureBgm();
    if (bgm) {
      bgm.volume = musicVolume;
      bgm.play().catch(() => {});
    }
  }, [musicOn, musicVolume, ensureBgm]);

  const stopBgm = useCallback(() => {
    bgmWantedRef.current = false;
    bgmRef.current?.pause();
  }, []);

  const play = useCallback(
    (sfx: SoundEffect) => {
      if (!sfxOn || typeof Audio === "undefined") return;
      let audio = sfxPoolRef.current.get(sfx);
      if (!audio) {
        audio = new Audio(SOUND_FILES[sfx]);
        audio.preload = "auto";
        sfxPoolRef.current.set(sfx, audio);
      }
      audio.volume = speakerVolume;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    },
    [sfxOn, speakerVolume],
  );

  const value = useMemo(
    () => ({ play, startBgm, stopBgm }),
    [play, startBgm, stopBgm],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error("useAudio harus dipakai di dalam <AudioProvider>");
  }
  return ctx;
}
