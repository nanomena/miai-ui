import {
  catalogProblems,
  chosenLanguageCookie,
  detectLanguage,
  formatShortDate,
  initialLanguage,
  readChosenLanguage,
  type Catalog,
} from './i18n.js';
import { uiLabels } from './labels.js';

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message}: expected ${b}, got ${a}`);
}

// First visit: the first browser language we cover wins; English otherwise.
assertEqual(detectLanguage(['zh-CN', 'en']), 'zh-Hans', 'mainland Chinese');
assertEqual(detectLanguage(['zh']), 'zh-Hans', 'bare zh is Simplified');
assertEqual(detectLanguage(['zh-TW']), 'zh-Hant', 'Taiwan writes Traditional');
assertEqual(detectLanguage(['zh-HK']), 'zh-Hant', 'Hong Kong writes Traditional');
assertEqual(detectLanguage(['zh-Hant-CN']), 'zh-Hant', 'an explicit script wins over the region');
assertEqual(detectLanguage(['ja-JP']), 'ja', 'Japanese');
assertEqual(detectLanguage(['fr-FR', 'ja', 'en']), 'ja', 'skips languages we lack');
assertEqual(detectLanguage(['de', 'ko']), 'en', 'English when none is covered');
assertEqual(detectLanguage([]), 'en', 'English with no preference');

// An explicit choice: shared across *.miai.moe, host-only elsewhere.
assertEqual(
  chosenLanguageCookie('ja', 'guandan.miai.moe', true),
  'miai_lang=ja; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.miai.moe; Secure',
  'game hosts share one choice',
);
assertEqual(
  chosenLanguageCookie('zh-Hant', 'localhost', false),
  'miai_lang=zh-Hant; Path=/; Max-Age=31536000; SameSite=Lax',
  'local dev keeps it on the host',
);
assertEqual(readChosenLanguage('a=1; miai_lang=zh-Hans; b=2'), 'zh-Hans', 'reads the choice');
assertEqual(readChosenLanguage('a=1'), null, 'no choice yet');
assertEqual(readChosenLanguage('miai_lang=klingon'), null, 'an unknown value is no choice');

const link = '?lang=ja&url=https%3A%2F%2Fexample.org%2F%3Flang%3Den';
assertEqual(initialLanguage('miai_lang=zh-Hant', link, ['en']), 'zh-Hant', 'saved choice wins over the link');
assertEqual(initialLanguage('', link, ['en']), 'ja', 'link wins over browser preference');
assertEqual(initialLanguage('miai_lang=unknown', link, ['en']), 'ja', 'invalid cookie leaves the link in effect');
for (const search of ['', '?lang=', '?lang=ko', '?url=https%3A%2F%2Fexample.org%2F%3Flang%3Den']) {
  assertEqual(initialLanguage('', search, ['zh-CN']), 'zh-Hans', 'no supported hint in ' + search);
}

assertEqual(formatShortDate('2026-10-18', 'en'), 'Oct 18', 'English date');
assertEqual(formatShortDate('2026-10-18', 'zh-Hans'), '10月18日', 'Chinese date');
assertEqual(formatShortDate('2026-10-18', 'ja'), '10月18日', 'Japanese date');

// The checker itself: it must catch each kind of gap.
const broken = {
  en: { a: 'Play', b: (n: number) => `${n}` },
  'zh-Hans': { a: 'Play', b: (n: number) => `${n}` },
  'zh-Hant': { a: '開始', b: () => 'x', c: 'extra' },
  ja: { a: '', b: (n: number) => `${n}` },
} as unknown as Catalog<Record<string, string | ((n: number) => string)>>;
assertEqual(catalogProblems('broken', broken), [
  'broken.zh-Hans: a is still the English text',
  'broken.zh-Hant: extra c',
  'broken.zh-Hant: b takes 0 arguments, English takes 1',
  'broken.ja: a is empty',
], 'the checker reports every gap');

assertEqual(catalogProblems('controls', uiLabels), [], 'shared chrome strings are complete');

console.log('i18n tests passed');
