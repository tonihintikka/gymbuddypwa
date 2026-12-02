import { SetLog } from '../../types/models';
import { formatKg } from './rir';

export interface SetFormDefaults {
  weight: string;
  reps: string;
}

/** "5" is a single target. "8-12" or "AMRAP" is not, and cannot go into a number input. */
export function singleTargetReps(targetReps?: string): string {
  const value = targetReps?.trim() ?? '';
  return /^\d+$/.test(value) ? value : '';
}

/**
 * Starting values for the set form of one exercise in the current workout.
 * Weight and reps come from the last set already logged for this exercise.
 * Without one, weight is empty and reps is the target only when it is a single number.
 */
export function setFormDefaults(loggedSets: SetLog[], targetReps?: string): SetFormDefaults {
  const last = loggedSets[loggedSets.length - 1];
  if (last) return { weight: formatKg(last.weight), reps: String(last.reps) };
  return { weight: '', reps: singleTargetReps(targetReps) };
}
