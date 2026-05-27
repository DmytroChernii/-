import { useEffect, useMemo, useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { BY_NUMERIC } from '../data/countryMeta';
import { useT } from '../i18n/LanguageContext';
import type { HeatmapMode, RateMap } from '../types';
import { fetchBulkIndicator } from '../hooks/useWorldBank';
import { heatColor } from '../utils/color';
// Importing the topology directly bundles it into the JS chunk, so the app
// works without any same-origin fetch — important when the dist is opened
// via file:// (where browsers block local fetches).
import worldTopology from '../data/world-110m.json';
import './WorldMap.css';

interface Props {
  selectedIso2: string | null;
  onSelect: (iso2: string | null) => void;
  heatmapMode: HeatmapMode;
  rates: RateMap | null;
  /** Controlled center [lng, lat] — driven by search bar to pan into view. */
  panTarget: [number, number] | null;
}

interface GeoFeature {
  rsmKey: string;
  id: string; // numeric ISO code as string
  properties: { name: string };
  geometry: unknown;
}

export function WorldMap({ selectedIso2, onSelect, heatmapMode, rates, panTarget }: Props) {
  const { t } = useT();
  const [hovered, setHovered] = useState<string | null>(null);
  const [center, setCenter] = useState<[number, number]>([0, 20]);
  const [zoom, setZoom] = useState(1);

  // External pan request (e.g. from search).
  useEffect(() => {
    if (panTarget) {
      setCenter(panTarget);
      setZoom(3);
    }
  }, [panTarget]);

  // Bulk data for whichever heatmap mode is active. Keyed by ISO-2.
  const [bulkByIso2, setBulkByIso2] = useState<Record<string, number>>({});
  useEffect(() => {
    if (heatmapMode === 'none' || heatmapMode === 'fx') {
      setBulkByIso2({});
      return;
    }
    const key = heatmapMode === 'inflation' ? 'inflation' : 'gdp';
    fetchBulkIndicator(key)
      .then((data) => setBulkByIso2(data))
      .catch(() => setBulkByIso2({}));
  }, [heatmapMode]);

  /** Resolve a country's heatmap value based on mode + the world-atlas numeric id. */
  const valueFor = (numericId: string): number | null => {
    const meta = BY_NUMERIC[numericId];
    if (!meta) return null;
    if (heatmapMode === 'inflation' || heatmapMode === 'gdp') {
      return bulkByIso2[meta.iso2] ?? null;
    }
    if (heatmapMode === 'fx') {
      const r = rates?.[meta.currency.toLowerCase()];
      return r != null && Number.isFinite(r) ? r : null;
    }
    return null;
  };

  // Pre-compute min/max for the heatmap range across countries that have data.
  const { min, max } = useMemo(() => {
    const values: number[] = [];
    if (heatmapMode === 'inflation' || heatmapMode === 'gdp') {
      Object.values(bulkByIso2).forEach((v) => values.push(v));
    } else if (heatmapMode === 'fx' && rates) {
      Object.values(BY_NUMERIC).forEach((m) => {
        const r = rates[m.currency.toLowerCase()];
        if (r != null && Number.isFinite(r) && r > 0) values.push(r);
      });
    }
    return { min: values.length ? Math.min(...values) : 0, max: values.length ? Math.max(...values) : 0 };
  }, [bulkByIso2, heatmapMode, rates]);

  return (
    <div className="world-map">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 165 }}
        style={{ width: '100%', height: '100%' }}
      >
        <ZoomableGroup
          center={center}
          zoom={zoom}
          onMoveEnd={({ coordinates, zoom: z }) => {
            setCenter(coordinates as [number, number]);
            setZoom(z);
          }}
          minZoom={1}
          maxZoom={8}
        >
          <Geographies geography={worldTopology}>
            {({ geographies }: { geographies: GeoFeature[] }) =>
              geographies.map((geo) => {
                const meta = BY_NUMERIC[geo.id];
                const iso2 = meta?.iso2 ?? null;
                const isSelected = iso2 != null && iso2 === selectedIso2;
                const isHovered = iso2 != null && iso2 === hovered;
                const fallback = isSelected
                  ? 'var(--map-selected)'
                  : isHovered
                    ? 'var(--map-hover)'
                    : 'var(--map-fill)';
                const fill = heatColor({
                  mode: heatmapMode,
                  value: valueFor(geo.id),
                  min,
                  max,
                  fallback,
                });

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => iso2 && setHovered(iso2)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => iso2 && onSelect(iso2)}
                    style={{
                      default: {
                        fill,
                        stroke: 'var(--map-stroke)',
                        strokeWidth: 0.5,
                        outline: 'none',
                        transition: 'fill 0.3s var(--ease)',
                      },
                      hover: {
                        fill: isSelected ? 'var(--map-selected)' : 'var(--map-hover)',
                        stroke: 'var(--accent)',
                        strokeWidth: 0.7,
                        outline: 'none',
                        cursor: 'pointer',
                      },
                      pressed: {
                        fill: 'var(--map-selected)',
                        outline: 'none',
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {/* Hover tooltip */}
      {hovered && BY_NUMERIC[Object.keys(BY_NUMERIC).find((k) => BY_NUMERIC[k].iso2 === hovered) || ''] && (
        <div className="map-hover-chip">
          {BY_NUMERIC[Object.keys(BY_NUMERIC).find((k) => BY_NUMERIC[k].iso2 === hovered)!].flag}{' '}
          {BY_NUMERIC[Object.keys(BY_NUMERIC).find((k) => BY_NUMERIC[k].iso2 === hovered)!].name}
        </div>
      )}

      {/* Zoom controls */}
      <div className="map-zoom-controls">
        <button onClick={() => setZoom((z) => Math.min(z * 1.5, 8))} title={t('map.zoomIn')}>+</button>
        <button onClick={() => setZoom((z) => Math.max(z / 1.5, 1))} title={t('map.zoomOut')}>−</button>
        <button onClick={() => { setZoom(1); setCenter([0, 20]); }} title={t('map.reset')}>⌂</button>
      </div>
    </div>
  );
}
