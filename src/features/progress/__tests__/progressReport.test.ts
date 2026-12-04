import { describe, expect, it } from 'vitest';
import type { WorkoutLog } from '../../../types/models';
import { buildProgressReport } from '../hooks/useProgressData';

function workout(date: Date, exerciseId: string, weight: number): WorkoutLog {
  return { id: date.toISOString(), date, loggedExercises: [{ exerciseId, sets: [{ weight, reps: 6 }] }] };
}

describe('exercise report', () => {
  it('counts only matching sets and combines sessions on one local day', () => {
    const monday = new Date(2026, 10, 23, 0, 5);
    const friday = new Date(2026, 10, 27, 0, 5);
    const { chart, latest, baseline } = buildProgressReport([
      workout(new Date(2026, 10, 27, 23, 55), 'bench', 50),
      workout(new Date(2026, 10, 25), 'squat', 80),
      workout(monday, 'bench', 60), workout(friday, 'bench', 62.5),
      { id: 'empty', date: new Date(2026, 10, 28), loggedExercises: [{ exerciseId: 'bench', sets: [] }] },
    ], 'bench', 'ALL');
    expect(chart).toHaveLength(2);
    expect(latest).toEqual({ date: new Date(2026, 10, 27).getTime(), maxWeight: 62.5,
      estimated1RM: 75, totalReps: 12, totalVolume: 675 });
    expect(latest!.maxWeight - baseline!.maxWeight).toBe(2.5);
  });

  it('includes the full first calendar day and omits the comparison for one day', () => {
    const today = new Date(2026, 10, 28, 17, 30);
    const history = [workout(new Date(2026, 10, 21, 23), 'bench', 60),
      workout(new Date(2026, 10, 22, 0), 'bench', 62.5)];
    const { chart, baseline } = buildProgressReport(history, 'bench', '7D', today);
    expect(chart).toHaveLength(1);
    expect(baseline).toBeUndefined();
    expect(buildProgressReport(history, 'bench', '7D', new Date(2026, 11, 3)).latest).toBeUndefined();
  });

  it('keeps the first and newest points when sampling a long history', () => {
    const history = Array.from({ length: 133 }, (_, i) => workout(new Date(2026, 0, i + 1), 'bench', i));
    const { chart, latest, baseline } = buildProgressReport(history, 'bench', 'ALL');
    expect(chart).toHaveLength(60);
    expect(chart[0]).toEqual(baseline);
    expect(chart.at(-1)).toEqual(latest);
    expect(baseline?.maxWeight).toBe(0);
    expect(latest?.maxWeight).toBe(132);
  });
});
