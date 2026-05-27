import { useMemo, useRef, useState } from 'react';
import { COUNTRIES } from '../data/countryMeta';
import { useT } from '../i18n/LanguageContext';
import './SearchBar.css';

interface Props {
  onSelect: (iso2: string) => void;
}

export function SearchBar({ onSelect }: Props) {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return COUNTRIES
      .filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.currency.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query]);

  const pick = (iso2: string) => {
    onSelect(iso2);
    setQuery('');
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && results[active]) { e.preventDefault(); pick(results[active].iso2); }
    else if (e.key === 'Escape') { setOpen(false); }
  };

  return (
    <div className="search-bar" ref={containerRef} onBlur={(e) => {
      if (!containerRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
    }}>
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      {open && results.length > 0 && (
        <div className="search-dropdown glass">
          {results.map((c, i) => (
            <button
              key={c.iso2}
              className={`search-item ${i === active ? 'active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(c.iso2)}
            >
              <span className="search-flag">{c.flag}</span>
              <span className="search-name">{c.name}</span>
              <span className="search-meta">{c.iso2} · {c.currency}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
