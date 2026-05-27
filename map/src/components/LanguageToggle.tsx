import { useT } from '../i18n/LanguageContext';
import './LanguageToggle.css';

export function LanguageToggle() {
  const { lang, toggle, t } = useT();
  // Show the OTHER language's flag — clicking it switches to that language.
  const targetFlag = lang === 'en' ? '🇺🇦' : '🇬🇧';
  const tooltip = lang === 'en' ? t('nav.lang.toUk') : t('nav.lang.toEn');
  return (
    <button className="lang-toggle" onClick={toggle} title={tooltip} aria-label={tooltip}>
      <span className="lang-flag">{targetFlag}</span>
    </button>
  );
}
