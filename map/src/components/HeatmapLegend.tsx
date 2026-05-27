import { useT } from '../i18n/LanguageContext';
import type { HeatmapMode } from '../types';
import './HeatmapLegend.css';

interface Props {
  mode: HeatmapMode;
  onChange: (mode: HeatmapMode) => void;
}

const MODES: { id: HeatmapMode; labelKey: string; gradient: string; helpKey: string }[] = [
  { id: 'none',      labelKey: 'heatmap.none',      gradient: 'transparent', helpKey: '' },
  { id: 'inflation', labelKey: 'heatmap.inflation', gradient: 'linear-gradient(90deg, #10b981, #facc15, #ef4444)', helpKey: 'heatmap.help.range' },
  { id: 'gdp',       labelKey: 'heatmap.gdp',       gradient: 'linear-gradient(90deg, #1e293b, #3b82f6, #22d3ee)', helpKey: 'heatmap.help.range' },
  { id: 'fx',        labelKey: 'heatmap.fx',        gradient: 'linear-gradient(90deg, #1e293b, #6366f1, #a855f7)', helpKey: 'heatmap.help.fx' },
];

export function HeatmapLegend({ mode, onChange }: Props) {
  const { t } = useT();
  const active = MODES.find((m) => m.id === mode)!;
  return (
    <div className="heatmap-legend glass">
      <div className="heatmap-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`heatmap-mode ${m.id === mode ? 'active' : ''}`}
            onClick={() => onChange(m.id)}
          >
            {t(m.labelKey)}
          </button>
        ))}
      </div>
      {mode !== 'none' && (
        <div className="heatmap-scale">
          <div className="heatmap-bar" style={{ background: active.gradient }} />
          <div className="heatmap-help">{t(active.helpKey)}</div>
        </div>
      )}
    </div>
  );
}
