import { useT } from '../i18n/LanguageContext';
import type { Theme } from '../types';
import './ThemeToggle.css';

interface Props {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: Props) {
  const { t } = useT();
  const tooltip = theme === 'dark' ? t('nav.theme.toLight') : t('nav.theme.toDark');
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      title={tooltip}
      aria-label={tooltip}
    >
      <span className="theme-icon">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
