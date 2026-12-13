import { THEME_BEFORE_PAINT, chosenThemeCookie, readChosenTheme } from './theme.js';

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message}: expected ${b}, got ${a}`);
}

/** What the before-paint script leaves on <html> for a given cookie string. */
function themeBeforePaint(cookie: string, dark = false): string | undefined {
  const dataset: { theme?: string } = {};
  new Function('document', 'matchMedia', THEME_BEFORE_PAINT)({ cookie, documentElement: { dataset } }, () => ({ matches: dark }));
  return dataset.theme;
}

// Day unless night was picked.
assertEqual(readChosenTheme(''), 'day', 'day by default');
assertEqual(readChosenTheme('a=1; miai_theme=night; b=2'), 'night', 'reads night');
assertEqual(readChosenTheme('miai_theme=day'), 'day', 'reads day');
assertEqual(readChosenTheme('miai_theme=nightfall'), 'day', 'an unknown value is day');
assertEqual(readChosenTheme('not_miai_theme=night'), 'day', 'another cookie is not the choice');

// The script in <head> agrees with readChosenTheme on every one of them.
for (const cookie of [
  '', 'miai_theme=night', 'a=1; miai_theme=night; b=2', 'a=1;miai_theme=night', 'miai_theme=night ',
  'miai_theme=day', 'miai_theme=nightfall', 'not_miai_theme=night', 'a=miai_theme=night',
]) {
  const expected = readChosenTheme(cookie) === 'night' ? 'night' : undefined;
  assertEqual(themeBeforePaint(cookie), expected, `before paint with "${cookie}"`);
}

assertEqual(readChosenTheme('miai_theme=system'), 'system', 'keep following the device');
assertEqual(themeBeforePaint('miai_theme=system', true), 'night', 'dark device before paint');
assertEqual(themeBeforePaint('miai_theme=system'), undefined, 'light device before paint');
assertEqual(themeBeforePaint('miai_theme=day', true), undefined, 'explicit day on a dark device');

// Shared across *.miai.moe, host-only elsewhere.
assertEqual(
  chosenThemeCookie('night', 'riichi.miai.moe', true),
  'miai_theme=night; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.miai.moe; Secure',
  'game hosts share one choice',
);
assertEqual(
  chosenThemeCookie('day', 'localhost', false),
  'miai_theme=day; Path=/; Max-Age=31536000; SameSite=Lax',
  'local dev keeps it on the host',
);

console.log('theme tests passed');
