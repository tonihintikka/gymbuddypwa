/**
 * The active program is derived, not stored: the program of the newest saved
 * workout that has a programId. Empty workouts have none and are skipped.
 */
import { Program, WorkoutLog } from '../../types/models';

export function findActiveProgram(logs: WorkoutLog[], programs: Program[]): Program | null {
  const sorted = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const newest = sorted.find(log => !!log.programId);
  if (!newest) return null;
  // A deleted program means the same as no history. Do not fall through to an older log.
  return programs.find(program => program.id === newest.programId) ?? null;
}
