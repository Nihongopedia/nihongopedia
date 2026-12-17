import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "@fontsource/nunito/900.css";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/500.css";
import "@fontsource/noto-sans-jp/600.css";
import "@fontsource/noto-sans-jp/700.css";
import "@fontsource/noto-sans-jp/800.css";
import "@fontsource/noto-sans-jp/900.css";
import "./globals.css";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import { AntiCloneGuard } from "@/components/security/AntiCloneGuard";
import { AudioProvider } from "@/context/AudioContext";
import { BookmarksProvider } from "@/context/BookmarksContext";
import { PwaProvider } from "@/context/PwaContext";
import { SettingsProvider } from "@/context/SettingsContext";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://nihongopedia.vercel.app",
  ),
  title: {
    default: "Nihongopedia: Belajar & Menghafal Kanji Jepang JLPT N5-N1",
    template: "%s | Nihongopedia",
  },
  description:
    "Belajar dan hafal Kanji serta kosakata Jepang JLPT N5-N1 lebih seru dengan Nihongopedia. Nikmati game interaktif, latihan goresan, ujian pendengaran, dan kamus offline lengkap.",
  applicationName: "Nihongopedia",
  manifest: "/manifest.webmanifest",
  keywords: [
    "belajar bahasa jepang",
    "belajar kanji",
    "kosakata JLPT",
    "JLPT N5",
    "JLPT N4",
    "JLPT N3",
    "JLPT N2",
    "JLPT N1",
    "game kanji",
    "kamus kanji indonesia",
    "nihongopedia",
    "flashcard kanji",
    "latihan menulis kanji",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Nihongopedia: Belajar & Menghafal Kanji Jepang JLPT N5-N1",
    description:
      "Belajar dan hafal Kanji serta kosakata Jepang JLPT N5-N1 lebih seru dengan Nihongopedia. 100% gratis & bisa offline.",
    siteName: "Nihongopedia",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Nihongopedia" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nihongopedia: Belajar & Menghafal Kanji Jepang JLPT N5-N1",
    description:
      "Belajar dan hafal Kanji serta kosakata Jepang JLPT N5-N1 lebih seru dengan Nihongopedia.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2f9" },
    { media: "(prefers-color-scheme: dark)", color: "#131f24" },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{
  var s=JSON.parse(localStorage.getItem('nihongopedia.settings')||'{}');
  var t=s.theme||'system';
  var dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
  if(dark)document.documentElement.classList.add('dark');
}catch(e){}
window.addEventListener('beforeinstallprompt',function(ev){ev.preventDefault();window.__npInstallPrompt=ev;window.dispatchEvent(new Event('nihongopedia:install-prompt-change'));});
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <AmbientBackground />
        <SettingsProvider>
          <AudioProvider>
            <BookmarksProvider>
              <PwaProvider>
                <AntiCloneGuard />
                <OnboardingGate />
                {children}
              </PwaProvider>
            </BookmarksProvider>
          </AudioProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
