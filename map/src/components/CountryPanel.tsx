import { useEffect, useState } from 'react';
import { BY_ISO2 } from '../data/countryMeta';
import { useWorldBank } from '../hooks/useWorldBank';
import { useT } from '../i18n/LanguageContext';
import { fmtMoneyShort, fmtPercent, fmtPopulation, fmtRate, incomeBand } from '../utils/format';
import type { RateMap } from '../types';
import { CountryHeader } from './CountryHeader';
import { MetricCard } from './MetricCard';
import { RateChart } from './RateChart';
import './CountryPanel.css';

interface Props {
  iso2: string | null;
  rates: RateMap | null;
  isFavorite: (iso2: string) => boolean;
  onToggleFavorite: (iso2: string) => void;
  onClose: () => void;
}

const PIVOTS = ['USD', 'EUR', 'UAH'] as const;

/** Cross-rate: how many `to` units per 1 `from` unit, given USD-base rates. */
function cross(rates: RateMap, from: string, to: string): number | null {
  if (from === to) return 1;
  const f = from === 'USD' ? 1 : rates[from.toLowerCase()];
  const t = to === 'USD' ? 1 : rates[to.toLowerCase()];
  if (!f || !t) return null;
  // rates[X] = X per 1 USD. So:  to_per_from = (USD per from) * (to per USD) = (1/f) * t
  return t / f;
}

// Map between the incomeBand color enum and i18n keys.
const INCOME_KEYS: Record<string, string> = {
  'High income': 'income.high',
  'Upper-middle income': 'income.upperMid',
  'Lower-middle income': 'income.lowerMid',
  'Low income': 'income.low',
};

export function CountryPanel({ iso2, rates, isFavorite, onToggleFavorite, onClose }: Props) {
  const { t } = useT();
  const country = iso2 ? BY_ISO2[iso2] : null;
  const { metrics, loading } = useWorldBank(country?.iso2 ?? null);

  // 1Y change for currency strength arrow. Cached per session.
  const [oneYearAgo, setOneYearAgo] = useState<number | null>(null);
  useEffect(() => {
    if (!country || !rates) { setOneYearAgo(null); return; }
    if (country.currency === 'USD') { setOneYearAgo(1); return; }
    const today = new Date();
    const d = new Date(today); d.setFullYear(d.getFullYear() - 1);
    const date = d.toISOString().slice(0, 10);
    let cancelled = false;
    fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/usd.json`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setOneYearAgo(data.usd?.[country.currency.toLowerCase()] ?? null);
      })
      .catch(() => !cancelled && setOneYearAgo(null));
    return () => { cancelled = true; };
  }, [country, rates]);

  if (!country) {
    return (
      <aside className="country-panel empty">
        <div className="empty-state">
          <div className="empty-emoji">🗺️</div>
          <h3>{t('empty.title')}</h3>
          <p>{t('empty.body')}</p>
        </div>
      </aside>
    );
  }

  const usdRate = country.currency === 'USD' ? 1 : rates?.[country.currency.toLowerCase()] ?? null;
  const fxChange =
    usdRate != null && oneYearAgo != null && oneYearAgo > 0
      ? ((usdRate - oneYearAgo) / oneYearAgo) * 100
      : null;
  // For non-USD, a HIGHER rate vs USD means the currency WEAKENED (more units per USD).
  const strengthTone: 'positive' | 'negative' | 'default' =
    fxChange == null
      ? 'default'
      : country.currency === 'USD'
        ? 'default'
        : fxChange < -0.1
          ? 'positive'
          : fxChange > 0.1
            ? 'negative'
            : 'default';
  const strengthLabel =
    fxChange == null
      ? '—'
      : country.currency === 'USD'
        ? t('strength.reference')
        : fxChange < -0.1
          ? t('strength.stronger', { pct: fmtPercent(-fxChange) })
          : fxChange > 0.1
            ? t('strength.weaker', { pct: fmtPercent(fxChange) })
            : t('strength.stable');

  const income = incomeBand(metrics?.gdp ?? null, metrics?.population ?? null);
  const incomeLabel = income ? t(INCOME_KEYS[income.label] ?? '') : '—';

  return (
    <aside className="country-panel">
      <CountryHeader
        country={country}
        isFavorite={isFavorite(country.iso2)}
        onToggleFavorite={() => onToggleFavorite(country.iso2)}
        onClose={onClose}
      />

      <div className="panel-body">
        {/* FX rates against USD / EUR / UAH */}
        <section className="panel-section">
          <h4 className="section-title">{t('section.liveRates')}</h4>
          <div className="rate-grid">
            {PIVOTS.map((pivot) => {
              const r = rates ? cross(rates, pivot, country.currency) : null;
              return (
                <div key={pivot} className="rate-tile glass">
                  <div className="rate-tile-pivot">1 {pivot}</div>
                  <div className="rate-tile-arrow">→</div>
                  <div className="rate-tile-value">
                    {fmtRate(r)} <span className="rate-tile-currency">{country.currency}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Historical chart */}
        <section className="panel-section">
          <h4 className="section-title">{t('section.history')}</h4>
          <RateChart targetCurrency={country.currency} />
        </section>

        {/* Indicators */}
        <section className="panel-section">
          <h4 className="section-title">
            {t('section.indicators')}
            {metrics?.year && <span className="section-year">{metrics.year}</span>}
          </h4>
          <div className="metrics-grid">
            <MetricCard
              label={t('metric.gdp')}
              value={fmtMoneyShort(metrics?.gdp ?? null, 'USD')}
              hint={t('metric.gdp.hint')}
              tone="accent"
              loading={loading}
            />
            <MetricCard
              label={t('metric.inflation')}
              value={fmtPercent(metrics?.inflation ?? null)}
              hint={t('metric.inflation.hint')}
              tone={
                metrics?.inflation == null
                  ? 'default'
                  : metrics.inflation < 4
                    ? 'positive'
                    : metrics.inflation < 8
                      ? 'warning'
                      : 'negative'
              }
              loading={loading}
            />
            <MetricCard
              label={t('metric.reserves')}
              value={fmtMoneyShort(metrics?.reserves ?? null, 'USD')}
              hint={t('metric.reserves.hint')}
              loading={loading}
            />
            <MetricCard
              label={t('metric.population')}
              value={fmtPopulation(metrics?.population ?? null)}
              hint={metrics?.population ? t('metric.population.wb') : country.population ? t('metric.population.atlas') : '—'}
              loading={loading}
            />
            <MetricCard
              label={t('metric.status')}
              value={incomeLabel}
              tone={income?.color ?? 'default'}
              hint={t('metric.status.hint')}
              loading={loading}
            />
            <MetricCard
              label={t('metric.strength')}
              value={strengthLabel}
              tone={strengthTone === 'default' ? 'default' : strengthTone}
              hint={fxChange != null ? `${t('metric.vsUsd')}: ${fmtRate(usdRate)} ${country.currency}` : '—'}
            />
            <MetricCard
              label={t('metric.salary')}
              value="—"
              title={t('metric.unavailable')}
            />
            <MetricCard
              label={t('metric.bank')}
              value="—"
              title={t('metric.unavailable')}
            />
          </div>
        </section>
      </div>
    </aside>
  );
}
