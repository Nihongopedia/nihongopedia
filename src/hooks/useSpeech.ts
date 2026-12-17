"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import type { SpeechGender } from "@/lib/types";

const FEMALE_VOICE_HINTS = ["nanami", "haruka", "ayumi", "kyoko", "o-ren", "female", "google 日本語"];
const MALE_VOICE_HINTS = ["keita", "ichiro", "otoya", "hattori", "male"];

function pickJapaneseVoice(gender: SpeechGender): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const jpVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));
  if (jpVoices.length === 0) return null;

  const hints = gender === "male" ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
  for (const hint of hints) {
    const match = jpVoices.find((v) => v.name.toLowerCase().includes(hint));
    if (match) return match;
  }
  return jpVoices[0];
}

export function useSpeech() {
  const { speakerOn, speakerVolume, speechRate, speechGender } = useSettings();
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionRef = useRef(0);

  // Warm up browser voices list (Chrome/Edge populate asynchronously via voiceschanged)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.getVoices();
    const onVoicesChanged = () => {
      synth.getVoices();
    };
    synth.addEventListener?.("voiceschanged", onVoicesChanged);
    return () => {
      synth.removeEventListener?.("voiceschanged", onVoicesChanged);
    };
  }, []);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onplay = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setSpeaking(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const speakWithSynthesis = useCallback(
    (text: string, sessionId: number, overrideGender?: SpeechGender, overrideRate?: number) => {
      if (sessionRef.current !== sessionId) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeaking(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const gender = overrideGender ?? speechGender;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "ja-JP";
        utter.volume = speakerVolume;
        utter.rate = overrideRate ?? speechRate;
        const voice = pickJapaneseVoice(gender);
        if (voice) {
          utter.voice = voice;
        } else {
          utter.pitch = gender === "male" ? 0.85 : 1.08;
        }
        utter.onstart = () => {
          if (sessionRef.current === sessionId) setSpeaking(true);
        };
        utter.onend = () => {
          if (sessionRef.current === sessionId) setSpeaking(false);
        };
        utter.onerror = () => {
          if (sessionRef.current === sessionId) setSpeaking(false);
        };
        setSpeaking(true);
        window.speechSynthesis.speak(utter);
      } catch {
        if (sessionRef.current === sessionId) setSpeaking(false);
      }
    },
    [speakerVolume, speechRate, speechGender],
  );

  const speak = useCallback(
    (
      text: string,
      options?: {
        audioUrl?: string;
        gender?: SpeechGender;
        rate?: number;
      },
    ) => {
      if (!speakerOn || !text) return;
      stop();
      const sessionId = sessionRef.current;

      if (options?.audioUrl && typeof Audio !== "undefined") {
        const audio = new Audio(options.audioUrl);
        audio.volume = speakerVolume;
        audio.playbackRate = options.rate ?? speechRate;
        audioRef.current = audio;

        let fellBack = false;
        const triggerFallback = () => {
          if (fellBack || sessionRef.current !== sessionId) return;
          fellBack = true;
          audioRef.current = null;
          speakWithSynthesis(text, sessionId, options.gender, options.rate ?? speechRate);
        };

        audio.onplay = () => {
          if (sessionRef.current === sessionId) setSpeaking(true);
        };
        audio.onended = () => {
          if (sessionRef.current === sessionId) {
            setSpeaking(false);
            audioRef.current = null;
          }
        };
        audio.onerror = triggerFallback;
        audio.play().catch((err) => {
          if (err && typeof err === "object" && "name" in err && err.name === "AbortError") {
            return;
          }
          triggerFallback();
        });
        return;
      }

      speakWithSynthesis(text, sessionId, options?.gender, options?.rate);
    },
    [speakerOn, speakerVolume, speechRate, stop, speakWithSynthesis],
  );

  return { speak, stop, speaking };
}
