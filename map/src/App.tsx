import { useState } from 'react';
import { BY_ISO2 } from './data/countryMeta';
import { useExchangeRates } from './hooks/useExchangeRates';
import { useFavorites } from './hooks/useFavorites';
import { useTheme } from './hooks/useTheme';
import type { HeatmapMode } from './types';
import { CountryPanel } from './components/CountryPanel';
import { FavoritesRail } from './components/FavoritesRail';
import { HeatmapLegend } from './components/HeatmapLegend';
import { TopNav } from './components/TopNav';
import { WorldMap } from './components/WorldMap';
import './App.css';

// Approximate geo-centers for major countries, used to pan the map when a
// search result or a favorite is selected. Falls back to [0,20] if missing.
const COUNTRY_CENTERS: Record<string, [number, number]> = {
  US: [-98, 38], CA: [-100, 60], MX: [-102, 23], BR: [-53, -10], AR: [-65, -34],
  GB: [-2, 54], FR: [2, 47], DE: [10, 51], IT: [12, 42], ES: [-3, 40],
  PL: [19, 52], UA: [32, 49], RU: [105, 62], TR: [35, 39], GR: [22, 39],
  SE: [15, 62], NO: [10, 64], FI: [26, 64], DK: [10, 56], NL: [5, 52],
  BE: [4, 50], CH: [8, 47], AT: [14, 47], CZ: [15, 50], HU: [19, 47],
  RO: [25, 46], PT: [-8, 39], IE: [-8, 53], IS: [-19, 65],
  CN: [105, 35], JP: [138, 36], KR: [128, 36], IN: [78, 21], ID: [113, -2],
  TH: [101, 15], VN: [108, 16], MY: [102, 4], SG: [104, 1], PH: [122, 12],
  PK: [70, 30], BD: [90, 24], LK: [81, 7], NP: [84, 28], MM: [96, 21],
  AU: [134, -25], NZ: [174, -41],
  ZA: [25, -29], NG: [8, 9], EG: [30, 27], KE: [38, 1], MA: [-7, 32],
  GH: [-1, 8], ET: [40, 8], DZ: [3, 28], TN: [9, 34],
  SA: [45, 24], AE: [54, 24], IL: [35, 31], IR: [53, 32], IQ: [44, 33],
  QA: [51, 25], KW: [48, 29], JO: [37, 31], OM: [56, 21],
};

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [selectedIso2, setSelectedIso2] = useState<string | null>(null);
  const [heatmapMode, setHeatmapMode] = useState<HeatmapMode>('none');
  const [panTarget, setPanTarget] = useState<[number, number] | null>(null);
  const { favorites, isFavorite, toggle: toggleFav } = useFavorites();
  const { rates, updatedAt } = useExchangeRates();

  const handleSelect = (iso2: string | null) => {
    setSelectedIso2(iso2);
    if (iso2 && COUNTRY_CENTERS[iso2]) {
      setPanTarget(COUNTRY_CENTERS[iso2]);
    }
  };

  const handleSearchSelect = (iso2: string) => {
    if (!BY_ISO2[iso2]) return;
    handleSelect(iso2);
  };

  return (
    <div className="app">
      <div className="bg-gradient" />

      <TopNav
        theme={theme}
        onToggleTheme={toggleTheme}
        onSearchSelect={handleSearchSelect}
        liveUpdatedAt={updatedAt}
        hidden={!!selectedIso2}
      />

      <main className={`app-main ${selectedIso2 ? 'panel-open' : ''}`}>
        <HeatmapLegend mode={heatmapMode} onChange={setHeatmapMode} />
        <WorldMap
          selectedIso2={selectedIso2}
          onSelect={handleSelect}
          heatmapMode={heatmapMode}
          rates={rates}
          panTarget={panTarget}
        />
        <FavoritesRail
          favorites={favorites}
          selectedIso2={selectedIso2}
          onSelect={handleSelect}
          onRemove={toggleFav}
        />
      </main>

      {selectedIso2 && (
        <CountryPanel
          iso2={selectedIso2}
          rates={rates}
          isFavorite={isFavorite}
          onToggleFavorite={toggleFav}
          onClose={() => setSelectedIso2(null)}
        />
      )}
    </div>
  );
}
