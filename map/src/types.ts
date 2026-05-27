export type Theme = 'dark' | 'light';

export type HeatmapMode = 'none' | 'inflation' | 'gdp' | 'fx';

// Live exchange rates for one base currency: { eur: 0.92, jpy: 156, ... }
export type RateMap = Record<string, number>;

export interface CountryMetrics {
  gdp: number | null;          // current USD
  inflation: number | null;    // % YoY
  reserves: number | null;     // total reserves incl. gold (current USD)
  population: number | null;
  year: number | null;         // most recent year with data
}

// Shape of one entry inside World Bank's `[meta, rows]` JSON response.
export interface WBPoint {
  date: string;
  value: number | null;
}
