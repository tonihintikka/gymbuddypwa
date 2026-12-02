/**
 * One preview line for a program exercise: `Squat 3 × 8–12, RIR 3`.
 */
import { ProgramExercise } from '../../types/models';

/** `8-12` becomes `8–12` (en dash), `30-60s` becomes `30–60s`. Other text stays as typed. */
function withEnDash(reps: string): string {
  return reps.replace(/(\d)-(?=\d)/g, '$1–');
}

export function formatProgramExerciseLine(exercise: ProgramExercise, name: string): string {
  const hasSets = typeof exercise.targetSets === 'number' && Number.isFinite(exercise.targetSets);
  const reps = exercise.targetReps?.trim() ? withEnDash(exercise.targetReps.trim()) : null;

  let line = name;
  if (hasSets && reps) line += ` ${exercise.targetSets} × ${reps}`;
  else if (hasSets) line += ` ${exercise.targetSets} ${exercise.targetSets === 1 ? 'set' : 'sets'}`;
  else if (reps) line += ` ${reps} reps`;

  if (typeof exercise.targetRir === 'number' && Number.isFinite(exercise.targetRir)) {
    line += `, RIR ${exercise.targetRir}`;
  }
  return line;
}
