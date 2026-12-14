import { fi } from '../workoutText';
import { useMemo } from 'react';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { WorkoutLog } from '../../../types/models';
import { STORES } from '../../../services/db';
import { formatDayMonth } from '../../../utils/dateFormatters';
import {
  findLastSessionForExercise,
  findLastSetWithRir,
  LastSession,
  recommendFromLastRir,
  SetRecommendation,
} from '../rir';

export interface ExerciseHistory {
  /** Sets of this exercise in the newest saved workout that has it. */
  lastSession: LastSession | null;
  /** Next-session load hint from the last saved set that has an RIR. */
  recommendation: SetRecommendation | null;
}

/**
 * Reads saved workouts only. The in-progress workout lives in the `activeWorkout`
 * settings record, not in `workoutLogs`, so today's sets never show up here and
 * never change the suggestion.
 */
export function useExerciseHistory(
  exerciseId: string | undefined,
  targetRir?: number,
): ExerciseHistory {
  const { items } = useIndexedDB<WorkoutLog>(STORES.WORKOUT_LOGS);

  return useMemo(() => {
    if (!exerciseId) return { lastSession: null, recommendation: null };

    const lastSession = findLastSessionForExercise(items, exerciseId);
    const lastRirSet = findLastSetWithRir(items, exerciseId);

    let recommendation: SetRecommendation | null = null;
    if (lastRirSet) {
      // The RIR may come from an older workout than the "Last time" row (the last one had no RIR).
      const fromOlder = lastSession && lastRirSet.workoutId !== lastSession.workoutId;
      const source = fromOlder ? items.find(log => log.id === lastRirSet.workoutId) : undefined;
      recommendation = recommendFromLastRir(lastRirSet.weight, lastRirSet.rir, {
        targetRir,
        sourceDateLabel: source ? formatDayMonth(source.date) : undefined,
      });
      if (fi && recommendation) {
        const kg = recommendation.suggestedWeight.toLocaleString('fi-FI') + ' kg';
        const origin = source ? new Date(source.date).toLocaleDateString('fi-FI') + ' · RIR ' + lastRirSet.rir + '. ' : '';
        const aim = targetRir ?? '2–3';
        const actions = {
          'ease-up': 'Pidä ' + kg + ' ja lopeta aiemmin (RIR ' + aim + ').',
          increase: 'Kokeile ' + kg + '.',
          keep: 'Pidä ' + kg + '.',
        };
        recommendation.message = origin + actions[recommendation.action];
      }
    }

    return { lastSession, recommendation };
  }, [items, exerciseId, targetRir]);
}
