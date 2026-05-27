const _numCache: Record<string, Intl.NumberFormat> = {};

function fmt(opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(opts);
  if (!_numCache[key]) {
    _numCache[key] = new Intl.NumberFormat(navigator.language || 'en-US', opts);
  }
  return _numCache[key];
}

export function fmtMoneyShort(value: number | null | undefined, currency = 'USD'): string {
  if (value == null || !Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${(value / 1e12).toFixed(2)}T ${currency}`;
  if (abs >= 1e9)  return `${(value / 1e9).toFixed(2)}B ${currency}`;
  if (abs >= 1e6)  return `${(value / 1e6).toFixed(2)}M ${currency}`;
  if (abs >= 1e3)  return `${(value / 1e3).toFixed(1)}K ${currency}`;
  return `${value.toFixed(2)} ${currency}`;
}

export function fmtPercent(value: number | null | undefined, digits = 2): string {
  if (value == null || !Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
}

export function fmtPopulation(value: number | null | undefined): string {
  if (value == null) return '—';
  return fmt({ notation: 'compact', maximumFractionDigits: 2 }).format(value);
}

export function fmtRate(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—';
  if (value >= 1000) return value.toFixed(0);
  if (value >= 10)   return value.toFixed(2);
  if (value >= 1)    return value.toFixed(4);
  return value.toFixed(6);
}

/**
 * Crude income classification matching World Bank's GDP-per-capita bands.
 * Returns null if either value is missing.
 */
export function incomeBand(gdp: number | null, population: number | null): {
  label: string;
  color: 'positive' | 'warning' | 'accent' | 'negative';
} | null {
  if (gdp == null || !population) return null;
  const perCapita = gdp / population;
  if (perCapita >= 14000) return { label: 'High income',         color: 'positive' };
  if (perCapita >= 4500)  return { label: 'Upper-middle income', color: 'accent'   };
  if (perCapita >= 1200)  return { label: 'Lower-middle income', color: 'warning'  };
  return { label: 'Low income', color: 'negative' };
}
