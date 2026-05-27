import type { CountryMeta } from '../data/countryMeta';
import { useT } from '../i18n/LanguageContext';
import './CountryHeader.css';

interface Props {
  country: CountryMeta;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}

export function CountryHeader({ country, isFavorite, onToggleFavorite, onClose }: Props) {
  const { t } = useT();
  return (
    <div className="country-header">
      <div className="flag" aria-hidden>{country.flag}</div>
      <div className="info">
        <div className="name">{country.name}</div>
        <div className="meta">
          <span className="iso">{country.iso2}</span>
          <span className="dot">•</span>
          <span className="currency">{country.currency}</span>
          {country.capital && <>
            <span className="dot">•</span>
            <span className="capital">{country.capital}</span>
          </>}
        </div>
      </div>
      <button
        className={`fav-btn ${isFavorite ? 'is-fav' : ''}`}
        onClick={onToggleFavorite}
        title={isFavorite ? t('header.removeFav') : t('header.addFav')}
        aria-pressed={isFavorite}
      >
        {isFavorite ? '★' : '☆'}
      </button>
      <button className="close-btn" onClick={onClose} title={t('header.close')} aria-label={t('header.closePanel')}>✕</button>
    </div>
  );
}
