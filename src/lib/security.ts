const OFFICIAL_HOSTS = new Set([
  "nihongopedia.vercel.app",
  "localhost",
  "127.0.0.1",
  "[::1]",
]);

function getExtraAllowedHosts(): string[] {
  const raw = process.env.NEXT_PUBLIC_ALLOWED_HOSTS;
  if (!raw) return [];
  return raw
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Checks whether the app is running on an authorized origin.
 * Allows official production domain, preview deployments of this project,
 * localhost development, and any host listed in NEXT_PUBLIC_ALLOWED_HOSTS.
 */
export function isAuthorizedHost(hostname?: string): boolean {
  if (typeof window === "undefined") return true;
  if (process.env.NODE_ENV !== "production") return true;

  const host = (hostname ?? window.location.hostname).trim().toLowerCase();
  if (!host) return false;
  if (OFFICIAL_HOSTS.has(host)) return true;
  if (host.endsWith(".nihongopedia.vercel.app")) return true;
  if (/^nihongopedia-[a-z0-9-]+\.vercel\.app$/.test(host)) return true;

  const extra = getExtraAllowedHosts();
  return extra.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

/**
 * Detects if the site is embedded inside a third-party iframe (clickjacking / mirror wrapper).
 */
export function isFramed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Detects strong headless / browser automation instrumentation signals
 * (Playwright, Puppeteer, Selenium, ChromeDriver, PhantomJS, HeadlessChrome).
 * Active only in production builds to avoid interfering with local dev.
 */
export function isAutomatedAgent(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (process.env.NODE_ENV !== "production") return false;

  const nav = navigator as Navigator & { webdriver?: boolean };
  if (nav.webdriver === true) return true;

  const ua = navigator.userAgent || "";
  if (/HeadlessChrome|PhantomJS|SlimerJS|Playwright|Puppeteer/i.test(ua)) {
    return true;
  }

  const win = window as unknown as Record<string, unknown>;
  const automationGlobals = [
    "__playwright",
    "__pw_manual",
    "__pwInitScripts",
    "__puppeteer_evaluation_script__",
    "callPhantom",
    "_phantom",
    "__nightmare",
    "domAutomation",
    "domAutomationController",
    "__selenium_unwrapped",
    "__webdriver_evaluate",
    "__driver_evaluate",
    "_Selenium_IDE_Recorder",
  ];
  for (const key of automationGlobals) {
    if (key in win && win[key] !== undefined) return true;
  }

  // Detect ChromeDriver cdc_ injected properties on window/document
  try {
    for (const key of Object.keys(win)) {
      if (key.startsWith("cdc_") || key.startsWith("$cdc_")) return true;
    }
    for (const key of Object.keys(document as unknown as Record<string, unknown>)) {
      if (key.startsWith("cdc_") || key.startsWith("$cdc_")) return true;
    }
  } catch {
    // ignore restricted property enumeration
  }

  return false;
}

export function assertRuntimeIntegrity(): void {
  if (!isAuthorizedHost()) {
    throw new Error("Akses data diblokir: domain ini bukan situs resmi Nihongopedia.");
  }
  if (isAutomatedAgent()) {
    throw new Error("Akses otomatis terdeteksi. Gunakan peramban normal untuk belajar.");
  }
}
