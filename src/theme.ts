/** Day and night colours, shared by every Miai game site. Day is the
 * default; the turned-up corner (ThemeCorner in chrome.tsx) switches and
 * remembers the choice in a `.miai.moe` cookie, so one pick covers every
 * game. Night is `data-theme="night"` on <html>; tokens.css gives every
 * palette colour its night value there.
 *
 * Pure TypeScript (no React) so node test scripts and the Vite configs can
 * import it. */

import { choiceCookie, readCookie } from './cookie.js';

export const THEMES = ['day', 'night'] as const;
export type Theme = (typeof THEMES)[number];

export type ThemeChoice = Theme | 'system';
export const SYSTEM_DARK = '(prefers-color-scheme: dark)';

export const THEME_COOKIE = 'miai_theme';

/** The saved preference is independent of the current device colours. */
export function readChosenTheme(cookie: string): ThemeChoice {
  const value = readCookie(cookie, THEME_COOKIE);
  return value === 'night' || value === 'system' ? value : 'day';
}

/** The `document.cookie` assignment that remembers `theme` on `hostname`. */
export function chosenThemeCookie(theme: ThemeChoice, hostname: string, secure: boolean): string {
  return choiceCookie(THEME_COOKIE, theme, hostname, secure);
}

/** The classic script every game's index.html runs first in <head>
 * (themeBeforePaint in vite-theme.ts puts it there), so a night page never
 * paints a day frame first. It must agree with readChosenTheme; theme.test.ts
 * runs it against the same cookies. */
export const THEME_BEFORE_PAINT =
  `if (/(?:^|;)\\s*${THEME_COOKIE}=night\\s*(?:;|$)/.test(document.cookie) || ` +
  `(/(?:^|;)\\s*${THEME_COOKIE}=system\\s*(?:;|$)/.test(document.cookie) && matchMedia('${SYSTEM_DARK}').matches)) ` +
  `document.documentElement.dataset.theme = 'night';`;
