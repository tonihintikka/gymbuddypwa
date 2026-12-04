import type { DailyPoint, Metric } from '../hooks/useProgressData';
import KpiCard from './KpiCard';

import { metrics } from '../metrics';

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2, signDisplay: 'exceptZero' });

interface Props {
  latest: DailyPoint;
  baseline?: DailyPoint;
  selected: Metric;
  onSelect: (metric: Metric) => void;
}

export default function KpiGrid({ latest, baseline, selected, onSelect }: Props) {
  return (
    <div className="kpi-grid" role="group" aria-label="Chart metric">
      {(Object.keys(metrics) as Metric[]).map(key => {
        const { title, unit } = metrics[key];
        return <KpiCard key={key} title={title} selected={selected === key} onClick={() => onSelect(key)}
          value={`${number.format(latest[key])} ${unit}`}
          change={baseline && `${signed.format(latest[key] - baseline[key])} ${unit}`} />;
      })}
    </div>
  );
}
