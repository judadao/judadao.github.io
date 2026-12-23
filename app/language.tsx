'use client';

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { Languages } from 'lucide-react';

export type Translate = (zh: string, en: string) => string;
export const chinese: Translate = (zh) => zh;
export const english: Translate = (_, en) => en;
const LanguageContext = createContext({ en: false, t: chinese, toggle: () => {} });
export const useLanguage = () => useContext(LanguageContext);

const preference = 'portfolio-language';

function readLanguage() {
  const lang = new URLSearchParams(location.search).get('lang');
  try {
    if (lang === 'en' || lang === 'zh') {
      localStorage.setItem(preference, lang);
      return lang === 'en';
    }
    return localStorage.getItem(preference) === 'en';
  } catch {
    return lang === 'en';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [en, setEnglish] = useState(false);
  const t = en ? english : chinese;

  useLayoutEffect(() => {
    const sync = () => setEnglish(readLanguage());
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = t('zh-Hant', 'en');
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute(
      'content',
      t(
        '朱達道 Harry Ju 在 Moxa 開發工業通訊韌體。瀏覽嵌入式系統專案、技術文章與學經歷。',
        'Harry Ju develops firmware for industrial communications at Moxa. Explore his embedded systems projects, technical articles, education and experience.',
      ),
    );
  }, [t]);

  function toggle() {
    const lang = en ? 'zh' : 'en';
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState(window.history.state, '', url);
    setEnglish(readLanguage());
  }

  return <LanguageContext.Provider value={{ en, t, toggle }}>{children}</LanguageContext.Provider>;
}

export function LanguageSwitch() {
  const { t, toggle } = useLanguage();
  const label = t('Switch to English', '切換至繁體中文');
  return (
    <button
      className="language-switch"
      type="button"
      onClick={toggle}
      lang={t('en', 'zh-Hant')}
      title={label}
      aria-label={label}
    >
      <Languages aria-hidden="true" />
      {t('EN', '中文')}
    </button>
  );
}
