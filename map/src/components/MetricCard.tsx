import './MetricCard.css';

interface Props {
  label: string;
  value: string;
  hint?: string;
  tone?: 'default' | 'positive' | 'negative' | 'warning' | 'accent';
  loading?: boolean;
  /** Tooltip shown on hover — useful for "N/A" cells. */
  title?: string;
}

export function MetricCard({ label, value, hint, tone = 'default', loading, title }: Props) {
  return (
    <div className="metric-card glass" title={title}>
      <div className="metric-label">{label}</div>
      {loading ? (
        <div className="skeleton metric-skeleton" />
      ) : (
        <div className={`metric-value tone-${tone}`}>{value}</div>
      )}
      {hint && <div className="metric-hint">{hint}</div>}
    </div>
  );
}
