import { useEffect, useState } from 'react';
import type { CountryMetrics, WBPoint } from '../types';

// Indicator codes — kept tiny since World Bank URL format is repetitive.
const INDICATORS = {
  gdp:        'NY.GDP.MKTP.CD',
  inflation:  'FP.CPI.TOTL.ZG',
  reserves:   'FI.RES.TOTL.CD',
  population: 'SP.POP.TOTL',
} as const;

type Key = keyof typeof INDICATORS;

const wbUrl = (iso2: string, indicator: string) =>
  `https://api.worldbank.org/v2/country/${iso2}/indicator/${indicator}?format=json&per_page=5`;

// Module-level cache so panel re-opens are instant.
const cache: Record<string, CountryMetrics> = {};

/** Most recent non-null point in a World Bank series. */
function latest(rows: WBPoint[] | undefined): { value: number | null; year: number | null } {
  if (!rows) return { value: null, year: null };
  for (const r of rows) {
    if (r.value != null && Number.isFinite(r.value)) {
      return { value: r.value, year: parseInt(r.date, 10) || null };
    }
  }
  return { value: null, year: null };
}

interface State {
  metrics: CountryMetrics | null;
  loading: boolean;
  error: string | null;
}

/** Fetch GDP / inflation / reserves / population for a single ISO-2 country. */
export function useWorldBank(iso2: string | null): State {
  const [state, setState] = useState<State>({ metrics: null, loading: false, error: null });

  useEffect(() => {
    if (!iso2) {
      setState({ metrics: null, loading: false, error: null });
      return;
    }
    if (cache[iso2]) {
      setState({ metrics: cache[iso2], loading: false, error: null });
      return;
    }

    let cancelled = false;
    setState({ metrics: null, loading: true, error: null });

    const fetchAll = async () => {
      try {
        const keys = Object.keys(INDICATORS) as Key[];
        const responses = await Promise.all(
          keys.map((k) => fetch(wbUrl(iso2, INDICATORS[k])).then((r) => r.json()))
        );
        if (cancelled) return;

        // Each response is [meta, rows] OR [meta] when no data exists.
        const series: Record<Key, WBPoint[] | undefined> = {} as Record<Key, WBPoint[] | undefined>;
        keys.forEach((k, i) => {
          const resp = responses[i];
          series[k] = Array.isArray(resp) && resp.length > 1 ? resp[1] : undefined;
        });

        const gdp = latest(series.gdp);
        const inflation = latest(series.inflation);
        const reserves = latest(series.reserves);
        const population = latest(series.population);

        const years = [gdp.year, inflation.year, reserves.year, population.year].filter(
          (y): y is number => y != null
        );

        const metrics: CountryMetrics = {
          gdp: gdp.value,
          inflation: inflation.value,
          reserves: reserves.value,
          population: population.value,
          year: years.length ? Math.max(...years) : null,
        };
        cache[iso2] = metrics;
        setState({ metrics, loading: false, error: null });
      } catch (err) {
        if (cancelled) return;
        setState({ metrics: null, loading: false, error: (err as Error).message });
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [iso2]);

  return state;
}

/**
 * Bulk-load a single indicator for ALL countries (used by the heatmap).
 * World Bank supports `country/all`; one paginated call gives every country.
 */
const bulkCache: Record<string, Record<string, number>> = {};

export async function fetchBulkIndicator(key: Key): Promise<Record<string, number>> {
  if (bulkCache[key]) return bulkCache[key];
  const all: Record<string, number> = {};
  // World Bank caps per_page at 32767; we'll request the latest values.
  const url = `https://api.worldbank.org/v2/country/all/indicator/${INDICATORS[key]}?format=json&per_page=20000&mrnev=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('World Bank ' + res.status);
  const data = await res.json();
  const rows: Array<{ country: { id: string }; value: number | null }> = data[1] || [];
  for (const r of rows) {
    if (r.value != null && Number.isFinite(r.value)) {
      all[r.country.id] = r.value;
    }
  }
  bulkCache[key] = all;
  return all;
}
