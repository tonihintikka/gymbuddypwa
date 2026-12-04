interface KpiCardProps {
  title: string;
  value: string;
  change?: string;
  selected: boolean;
  onClick: () => void;
}

export default function KpiCard({ title, value, change, selected, onClick }: KpiCardProps) {
  return (
    <button className="kpi-card" aria-pressed={selected} onClick={onClick}>
      <span className="kpi-title">{title}</span>
      <strong className="kpi-value">{value}</strong>
      {change && <span className="kpi-change">{change}</span>}
    </button>
  );
}
