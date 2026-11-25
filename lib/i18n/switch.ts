import { LOCALE_COOKIE, type Locale } from "./config";

/** Swaps the first path segment (the locale) and keeps the rest. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const segments = pathname.split("/");
  segments[1] = target;
  return segments.join("/") || `/${target}`;
}

/** Saved so proxy.ts redirects to the chosen language next time. Client only. */
export function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}
