import { useMemo } from 'react';
import type { WorkoutLog } from '../../../types/models';
import type { TimeRange } from '../components/TimeRangePicker';

export interface DailyPoint {
  date: number; // Local midnight, in milliseconds.
  estimated1RM: number;
  maxWeight: number;
  totalVolume: number;
  totalReps: number;
}

export type Metric = Exclude<keyof DailyPoint, 'date'>;

function rangeStart(range: TimeRange, today: Date) {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  if (range === 'ALL') return -Infinity;
  if (range === '1Y') start.setFullYear(start.getFullYear() - 1);
  else start.setDate(start.getDate() - parseInt(range, 10) + 1);
  return start.getTime();
}

export function buildProgressReport(workouts: WorkoutLog[], exerciseId: string | undefined, range: TimeRange, today = new Date()) {
  const days = new Map<number, DailyPoint>();
  const cutoff = rangeStart(range, today);
  for (const workout of workouts) {
    const day = new Date(workout.date).setHours(0, 0, 0, 0);
    if (!Number.isFinite(day) || day < cutoff) continue;

    for (const exercise of workout.loggedExercises) {
      if (exercise.exerciseId !== exerciseId || !exercise.sets.length) continue;
      const point = days.get(day) ?? { date: day, estimated1RM: 0, maxWeight: 0, totalVolume: 0, totalReps: 0 };
      for (const { weight, reps } of exercise.sets) {
        point.estimated1RM = Math.max(point.estimated1RM, weight * (1 + reps / 30));
        point.maxWeight = Math.max(point.maxWeight, weight);
        point.totalVolume += weight * reps;
        point.totalReps += reps;
      }
      days.set(day, point);
    }
  }

  const points = [...days.values()].sort((a, b) => a.date - b.date);
  const limit = 60;
  const chart = points.length <= limit ? points : Array.from({ length: limit }, (_, i) =>
    points[Math.round(i * (points.length - 1) / (limit - 1))]);
  return { latest: points[points.length - 1], baseline: points.length > 1 ? points[0] : undefined, chart };
}

export function useProgressData(workouts: WorkoutLog[], exerciseId: string | undefined, range: TimeRange) {
  return useMemo(() => buildProgressReport(workouts, exerciseId, range), [workouts, exerciseId, range]);
}
