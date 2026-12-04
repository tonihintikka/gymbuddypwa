import type { Metric } from './hooks/useProgressData';

export const metrics: Record<Metric, { title: string; unit: string }> = {
  estimated1RM: { title: 'Estimated 1RM', unit: 'kg' },
  maxWeight: { title: 'Max weight', unit: 'kg' },
  totalVolume: { title: 'Daily volume', unit: 'kg' },
  totalReps: { title: 'Daily reps', unit: 'reps' },
};
