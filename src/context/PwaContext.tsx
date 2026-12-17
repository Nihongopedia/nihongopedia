"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { requestPersistentStorage } from "@/lib/localDb";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __npInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

interface PwaContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  isIosSafari: boolean;
  isOnline: boolean;
  offlineReady: boolean;
  promptInstall: () => Promise<boolean>;
}

const PwaContext = createContext<PwaContextValue | null>(null);
const INSTALL_PROMPT_EVENT = "nihongopedia:install-prompt-change";

function subscribeOnline(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

function getOnlineSnapshot(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

function subscribeStandalone(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getStandaloneSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function subscribeInstallPrompt(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(INSTALL_PROMPT_EVENT, listener);
  return () => window.removeEventListener(INSTALL_PROMPT_EVENT, listener);
}

function getInstallPromptSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.__npInstallPrompt);
}

const emptySubscribe = () => () => {};

function getIosSafariSnapshot(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

function getFalseServerSnapshot(): boolean {
  return false;
}

function getTrueServerSnapshot(): boolean {
  return true;
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getTrueServerSnapshot,
  );
  const standalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    getFalseServerSnapshot,
  );
  const hasDeferredPrompt = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPromptSnapshot,
    getFalseServerSnapshot,
  );
  const isIosSafari = useSyncExternalStore(
    emptySubscribe,
    getIosSafariSnapshot,
    getFalseServerSnapshot,
  );

  const [installedEvent, setInstalledEvent] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      window.__npInstallPrompt = e as BeforeInstallPromptEvent;
      window.dispatchEvent(new Event(INSTALL_PROMPT_EVENT));
    };

    const onAppInstalled = () => {
      window.__npInstallPrompt = null;
      window.dispatchEvent(new Event(INSTALL_PROMPT_EVENT));
      setInstalledEvent(true);
      void requestPersistentStorage();
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    if ("serviceWorker" in navigator) {
      let active = true;
      navigator.serviceWorker.ready
        .then((reg) => {
          if (active && (reg.active || navigator.serviceWorker.controller)) {
            setOfflineReady(true);
          }
        })
        .catch(() => {
          // ignore
        });

      const onControllerChange = () => setOfflineReady(true);
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

      let loadHandler: (() => void) | null = null;
      if (process.env.NODE_ENV === "production") {
        const register = () => {
          navigator.serviceWorker
            .register("/sw.js")
            .then((reg) => {
              if (active && reg.active) setOfflineReady(true);
            })
            .catch(() => {
              // ignore SW registration failure in unsupported contexts
            });
        };
        if (document.readyState === "complete") {
          register();
        } else {
          loadHandler = register;
          window.addEventListener("load", loadHandler, { once: true });
        }
      }

      return () => {
        active = false;
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
        window.removeEventListener("appinstalled", onAppInstalled);
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
        if (loadHandler) {
          window.removeEventListener("load", loadHandler);
        }
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (typeof window === "undefined") return false;
    const ev = window.__npInstallPrompt;
    if (!ev) return false;
    try {
      await ev.prompt();
      const choice = await ev.userChoice;
      window.__npInstallPrompt = null;
      window.dispatchEvent(new Event(INSTALL_PROMPT_EVENT));
      if (choice.outcome === "accepted") {
        setInstalledEvent(true);
        void requestPersistentStorage();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const isInstalled = standalone || installedEvent;

  const value = useMemo<PwaContextValue>(
    () => ({
      canInstall: hasDeferredPrompt && !isInstalled,
      isInstalled,
      isIosSafari,
      isOnline,
      offlineReady,
      promptInstall,
    }),
    [hasDeferredPrompt, isInstalled, isIosSafari, isOnline, offlineReady, promptInstall],
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa harus dipakai di dalam <PwaProvider>");
  }
  return ctx;
}
