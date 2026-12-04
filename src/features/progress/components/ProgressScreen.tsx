import { useEffect, useState } from 'react';
import { useExercises } from '../../exercise/hooks/useExercises';
import { useExercisesWithHistory } from '../hooks/useExercisesWithHistory';
import { TimeRange, TimeRangePicker } from './TimeRangePicker';
import ExercisePicker from './ExercisePicker';
import { useProgressData, type Metric } from '../hooks/useProgressData';
import KpiGrid from './KpiGrid';
import ChartCarousel from './ChartCarousel';
import './Progress.css';

const preferenceKey = 'progressExerciseId';

function readPreference() {
  try {
    return localStorage.getItem(preferenceKey);
  } catch {
    return null;
  }
}

export default function ProgressScreen() {
  const [preferred, setPreferred] = useState(readPreference);
  const [range, setRange] = useState<TimeRange>('30D');
  const [metric, setMetric] = useState<Metric>('estimated1RM');
  const [pickerOpen, setPickerOpen] = useState(false);
  const catalog = useExercises();
  const history = useExercisesWithHistory(catalog.exercises);
  const eligible = history.groupedExercises.withData;
  const selected = eligible.find(item => item.exercise.id === preferred)?.exercise
    ?? eligible.find(item => item.exercise.id === history.latestExercise)?.exercise;
  const { latest, baseline, chart } = useProgressData(history.workoutLogs, selected?.id, range);
  const loading = catalog.loading || history.loading;
  const error = catalog.error || history.error;

  useEffect(() => {
    if (!selected || loading || error) return;
    try {
      localStorage.setItem(preferenceKey, selected.id);
    } catch { /* The current visit still has the in-memory selection. */ }
  }, [selected, loading, error]);

  return (
    <div className="progress-screen">
      <div className="progress-header">
        <div className="header-row">
          <h2>Progress</h2>
          {selected && <TimeRangePicker value={range} onChange={setRange} />}
        </div>
        {selected && <button className="secondary" onClick={() => setPickerOpen(true)}
          aria-label={`Select exercise, ${selected.name}`}>{selected.name}</button>}
      </div>
      {loading ? <p>Loading progress...</p> : error ? <p role="alert">{error}</p> : !selected ? (
        <p>Open Workout, log a set and finish your workout to see your progress here.</p>
      ) : (
        <>
          <ExercisePicker groupedExercises={history.groupedExercises} selectedExerciseId={selected.id}
            onSelect={setPreferred} onClose={() => setPickerOpen(false)} open={pickerOpen} />
          {latest ? (
            <>
              <div className="progress-dates">
                <strong>Latest training day · {new Date(latest.date).toLocaleDateString()}</strong>
                {baseline && <small>Changes since {new Date(baseline.date).toLocaleDateString()}, the first training day in this range.</small>}
              </div>
              <KpiGrid latest={latest} baseline={baseline} selected={metric} onSelect={setMetric} />
              <ChartCarousel selected={metric} onSelect={setMetric} data={chart} />
            </>
          ) : <p>No sets for {selected.name} in this range. Choose a longer range.</p>}
        </>
      )}
    </div>
  );
}
