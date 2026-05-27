import { useState } from 'react';
import { useT } from '../i18n/LanguageContext';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import type { Theme } from '../types';
import './TopNav.css';

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  onSearchSelect: (iso2: string) => void;
  liveUpdatedAt: Date | null;
  /** When true, the entire top nav slides up out of view. */
  hidden?: boolean;
}

export function TopNav({ theme, onToggleTheme, onSearchSelect, liveUpdatedAt, hidden }: Props) {
  const { t } = useT();
  const [isFs, setIsFs] = useState<boolean>(!!document.fullscreenElement);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFs(false);
    } else {
      await document.documentElement.requestFullscreen();
      setIsFs(true);
    }
  };

  return (
    <header className={`top-nav${hidden ? ' top-nav-hidden' : ''}`} aria-hidden={hidden}>
      <div className="top-nav-left">
        <a href="../index.html" className="back-link" title={t('nav.back.title')}>
          <span className="back-arrow">←</span>
          <span>{t('nav.back')}</span>
        </a>
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-text">{t('nav.brand')}</span>
        </div>
      </div>

      <div className="top-nav-center">
        <SearchBar onSelect={onSearchSelect} />
      </div>

      <div className="top-nav-right">
        {liveUpdatedAt && (
          <div className="live-chip" title={`${t('nav.live')}: ${liveUpdatedAt.toLocaleTimeString()}`}>
            <span className="live-pulse" />
            <span>{t('nav.live')}</span>
          </div>
        )}
        <button
          className="icon-btn"
          onClick={toggleFullscreen}
          title={isFs ? t('nav.fullscreen.exit') : t('nav.fullscreen.enter')}
        >
          {isFs ? '⤧' : '⛶'}
        </button>
        <LanguageToggle />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
