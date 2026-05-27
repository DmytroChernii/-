import { BY_ISO2 } from '../data/countryMeta';
import { useT } from '../i18n/LanguageContext';
import './FavoritesRail.css';

interface Props {
  favorites: string[];
  selectedIso2: string | null;
  onSelect: (iso2: string) => void;
  onRemove: (iso2: string) => void;
}

export function FavoritesRail({ favorites, selectedIso2, onSelect, onRemove }: Props) {
  const { t } = useT();
  if (favorites.length === 0) return null;
  return (
    <div className="fav-rail glass">
      <div className="fav-rail-label">{t('fav.label')}</div>
      <div className="fav-rail-list">
        {favorites.map((iso2) => {
          const c = BY_ISO2[iso2];
          if (!c) return null;
          return (
            <div key={iso2} className={`fav-chip ${selectedIso2 === iso2 ? 'active' : ''}`}>
              <button className="fav-chip-main" onClick={() => onSelect(iso2)} title={c.name}>
                <span className="fav-chip-flag">{c.flag}</span>
                <span className="fav-chip-name">{c.iso2}</span>
              </button>
              <button className="fav-chip-x" onClick={() => onRemove(iso2)} title={t('fav.remove')}>✕</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
