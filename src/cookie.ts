/** The cookies that remember a player's explicit choices (language, colours).
 * Scoped to `.miai.moe` there so one pick covers every game; host-only
 * elsewhere (local dev). Pure TypeScript so node test scripts can import it. */

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

/** The value of cookie `name` in a `document.cookie` string, or null. */
export function readCookie(cookie: string, name: string): string | null {
  for (const part of cookie.split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0 || part.slice(0, eq).trim() !== name) continue;
    return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return null;
}

/** The `document.cookie` assignment that remembers `name=value` for a year on `hostname`. */
export function choiceCookie(name: string, value: string, hostname: string, secure: boolean): string {
  const shared = hostname === 'miai.moe' || hostname.endsWith('.miai.moe');
  return [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${ONE_YEAR_SECONDS}`,
    'SameSite=Lax',
    ...(shared ? ['Domain=.miai.moe'] : []),
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}
