/// <reference types="vite/client" />
import React from 'react';
import {
  LANGUAGES,
  LANGUAGE_NAMES,
  chosenLanguageCookie,
  initialLanguage,
  type Catalog,
  type Language,
} from './i18n';
import { uiLabels } from './labels';
import { pageImport } from './pageImport';

interface LanguageState {
  language: Language;
  /** The player's explicit pick: switches every page and remembers it. */
  choose: (language: Language) => void;
}

const LanguageContext = React.createContext<LanguageState | null>(null);

/** Each language's Chinese or Japanese face (cjk-*.css, Noto Sans CJK for its region), loaded once it is the
 * page's language; English pages take the Simplified one for the players' names. Loaded here rather than imported
 * with tokens.css, so the rules never block the first paint: the page draws in the system face until the slices
 * arrive, on the same line box. */
const CJK_FACES: Readonly<Record<Language, () => Promise<unknown>>> = {
  en: () => import('../cjk-sc.css'),
  'zh-Hans': () => import('../cjk-sc.css'),
  'zh-Hant': () => import('../cjk-tc.css'),
  ja: () => import('../cjk-jp.css'),
};

/** Owns the page language. Wrap each app's root in it once: it starts from
 * the saved choice, link or browser language, in that order, and keeps
 * `<html lang>` (which picks the CJK font stack in tokens.css) and the loaded
 * CJK face in step. */
export function LanguageProvider(props: { children: React.ReactNode }): JSX.Element {
  const [language, setLanguage] = React.useState<Language>(() =>
    initialLanguage(document.cookie, window.location.search, navigator.languages));

  React.useEffect(() => {
    document.documentElement.lang = language;
    void pageImport(CJK_FACES[language]());
  }, [language]);

  const state = React.useMemo<LanguageState>(() => ({
    language,
    choose(next: Language): void {
      document.cookie = chosenLanguageCookie(
        next, window.location.hostname, window.location.protocol === 'https:',
      );
      setLanguage(next);
    },
  }), [language]);

  return <LanguageContext.Provider value={state}>{props.children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  const state = React.useContext(LanguageContext);
  if (state === null) throw new Error('useLanguage needs a <LanguageProvider> above it.');
  return state;
}

/** The current language's table from `catalog`. */
export function useStrings<T>(catalog: Catalog<T>): T {
  return catalog[useLanguage().language];
}

/** Keeps `document.title` on `title` (pass the current language's text). */
export function useDocumentTitle(title: string): void {
  React.useEffect(() => {
    document.title = title;
  }, [title]);
}

/** The language picker: the four languages side by side, each in its own
 * words so anyone can find theirs. The current one is bold; every name
 * reserves its bold width (chrome.css), so none moves when the choice changes. */
export function LanguagePicker(): JSX.Element {
  const { language, choose } = useLanguage();
  const t = useStrings(uiLabels);
  return (
    <nav className="language-picker" aria-label={t.language}>
      {LANGUAGES.map((code, i) => (
        <React.Fragment key={code}>
          {i > 0 && <span className="language-picker-sep" aria-hidden="true">·</span>}
          <button
            type="button"
            lang={code}
            className={code === language ? 'language-picker-option is-current' : 'language-picker-option'}
            aria-current={code === language ? 'true' : undefined}
            data-label={LANGUAGE_NAMES[code]}
            onClick={() => choose(code)}
          >
            {LANGUAGE_NAMES[code]}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
}
