import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { interpolate, translations, type Lang } from './translations';

const STORAGE_KEY = 'cx-lang';

function readInitial(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'uk' || saved === 'en') return saved;
  } catch {}
  return (navigator.language || 'en').toLowerCase().startsWith('uk') ? 'uk' : 'en';
}

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LangContext = createContext<Ctx>({
  lang: 'en',
  setLang: () => {},
  toggle: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitial);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const raw = translations[lang][key] ?? translations.en[key] ?? key;
      return interpolate(raw, vars);
    },
    [lang]
  );

  const toggle = useCallback(() => setLangState((l) => (l === 'en' ? 'uk' : 'en')), []);

  return (
    <LangContext.Provider value={{ lang, setLang: setLangState, toggle, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useT(): Ctx {
  return useContext(LangContext);
}
