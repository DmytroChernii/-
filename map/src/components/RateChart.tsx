import { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useT } from '../i18n/LanguageContext';
import { fmtRate } from '../utils/format';
import './RateChart.css';

Chart.register(...registerables);

type Range = '7d' | '30d' | '90d' | '1y';

const RANGE_CFG: Record<Range, { days: number; points: number }> = {
  '7d':  { days: 7,   points: 8 },
  '30d': { days: 30,  points: 11 },
  '90d': { days: 90,  points: 13 },
  '1y':  { days: 365, points: 13 },
};

function dateStr(d: Date): string { return d.toISOString().slice(0, 10); }

function buildDates(range: Range): string[] {
  const cfg = RANGE_CFG[range];
  const step = cfg.days / (cfg.points - 1);
  const end = new Date(); end.setDate(end.getDate() - 1);
  const out: string[] = [];
  for (let i = cfg.points - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - Math.round(i * step));
    out.push(dateStr(d));
  }
  return out;
}

interface Props {
  /** ISO 4217 currency code to chart against USD. */
  targetCurrency: string;
}

interface Series {
  labels: string[];
  values: number[];
}

const cache: Record<string, Series> = {};

export function RateChart({ targetCurrency }: Props) {
  const { t } = useT();
  const [range, setRange] = useState<Range>('90d');
  const [series, setSeries] = useState<Series | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (targetCurrency === 'USD') {
      setSeries({ labels: ['—'], values: [1] });
      return;
    }
    const key = `${targetCurrency}-${range}`;
    if (cache[key]) { setSeries(cache[key]); return; }

    let cancelled = false;
    setLoading(true);
    setError(false);
    const dates = buildDates(range);
    Promise.all(
      dates.map((d) =>
        fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.json`)
          .then((r) => r.ok ? r.json() : null)
          .catch(() => null)
      )
    ).then((rows) => {
      if (cancelled) return;
      const labels: string[] = [];
      const values: number[] = [];
      rows.forEach((row: { usd?: Record<string, number> } | null, i) => {
        const v = row?.usd?.[targetCurrency.toLowerCase()];
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          labels.push(dates[i]);
          values.push(v);
        }
      });
      if (values.length === 0) { setError(true); setLoading(false); return; }
      const next = { labels, values };
      cache[key] = next;
      setSeries(next);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [targetCurrency, range]);

  const first = series?.values[0] ?? 0;
  const last = series?.values[series.values.length - 1] ?? 0;
  const change = first ? ((last - first) / first) * 100 : 0;
  const min = series ? Math.min(...series.values) : 0;
  const max = series ? Math.max(...series.values) : 0;

  return (
    <div className="rate-chart">
      <div className="rate-chart-toolbar">
        <div className="range-pills">
          {(['7d', '30d', '90d', '1y'] as Range[]).map((r) => (
            <button
              key={r}
              className={`range-pill ${r === range ? 'active' : ''}`}
              onClick={() => setRange(r)}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
        {series && targetCurrency !== 'USD' && (
          <div className="rate-chart-stats">
            <span><span className="stat-label">{t('chart.change')}</span>{' '}
              <span className={`stat-val ${change > 0.01 ? 'positive' : change < -0.01 ? 'negative' : ''}`}>
                {(change >= 0 ? '+' : '')}{change.toFixed(2)}%
              </span>
            </span>
            <span><span className="stat-label">{t('chart.min')}</span> <span className="stat-val">{fmtRate(min)}</span></span>
            <span><span className="stat-label">{t('chart.max')}</span> <span className="stat-val">{fmtRate(max)}</span></span>
          </div>
        )}
      </div>

      <div className="rate-chart-canvas" ref={containerRef}>
        {loading && <div className="rate-chart-loading">{t('chart.loading')}</div>}
        {error && <div className="rate-chart-loading error">{t('chart.empty', { code: targetCurrency })}</div>}
        {series && !loading && !error && (
          <Line
            data={{
              labels: series.labels,
              datasets: [{
                label: `${targetCurrency} per 1 USD`,
                data: series.values,
                borderColor: 'rgb(96, 165, 250)',
                backgroundColor: (ctx) => {
                  const chart = ctx.chart;
                  const { ctx: c, chartArea } = chart;
                  if (!chartArea) return 'rgba(96,165,250,0.2)';
                  const grad = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                  grad.addColorStop(0, 'rgba(96,165,250,0.35)');
                  grad.addColorStop(1, 'rgba(96,165,250,0)');
                  return grad;
                },
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: '#60a5fa',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: 'rgba(15,15,30,0.95)',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderWidth: 1,
                  titleColor: '#94a3b8',
                  bodyColor: '#e2e8f0',
                  padding: 10,
                  displayColors: false,
                  callbacks: {
                    label: (ctx) => `${fmtRate(ctx.parsed.y)} ${targetCurrency} per 1 USD`,
                  },
                },
              },
              scales: {
                x: {
                  ticks: { color: '#64748b', font: { size: 10 }, maxTicksLimit: 6 },
                  grid: { color: 'rgba(148,163,184,0.08)' },
                },
                y: {
                  ticks: {
                    color: '#64748b',
                    font: { size: 10 },
                    callback: (v) => fmtRate(typeof v === 'number' ? v : Number(v)),
                  },
                  grid: { color: 'rgba(148,163,184,0.08)' },
                },
              },
            }}
          />
        )}
      </div>
    </div>
  );
}
