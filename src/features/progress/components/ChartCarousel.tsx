import type { DailyPoint, Metric } from '../hooks/useProgressData';
import { metrics } from '../metrics';
import ProgressChart from './ProgressChart';

interface Props {
  selected: Metric;
  onSelect: (metric: Metric) => void;
  data: DailyPoint[];
}

export default function ChartCarousel({ selected, onSelect, data }: Props) {
  const keys = Object.keys(metrics) as Metric[];
  const move = (offset: number) => onSelect(keys[(keys.indexOf(selected) + offset + keys.length) % keys.length]);
  return (
    <div className="chart-carousel">
      <div className="carousel-header">
        <h3>{metrics[selected].title}</h3>
        <div className="carousel-actions">
          <button aria-label="Previous chart" onClick={() => move(-1)}>‹</button>
          <button aria-label="Next chart" onClick={() => move(1)}>›</button>
        </div>
      </div>
      <ProgressChart progressData={data} selectedMetric={selected} />
    </div>
  );
}
