import type { Program, ProgramExercise } from '../../types/models';
import { mergeMissingTargetRir } from './mergeProgramTargets';
import { previousLowerDays } from './previousLowerDays';

// Property order can differ after a backup import. Row and alternative order matter.
function sameExercises(left: ProgramExercise[], right: ProgramExercise[]) {
  return left.length === right.length && left.every((row, i) =>
    JSON.stringify(row, Object.keys(row).sort()) ===
    JSON.stringify(right[i], Object.keys(right[i]).sort()));
}

export function migrateBuiltInProgram(saved: Program, template: Program): Program | null {
  if (template.days?.length && !saved.days?.length) return template;
  const filled = mergeMissingTargetRir(saved, template);
  if (template.id !== 'five-day-40plus' || !saved.days) return filled;

  let changed = false;
  const days = saved.days.map((day, i) => {
    const current = template.days?.find(item => item.id === day.id);
    const fallback = filled?.days?.[i] ?? day;
    if (!current || !previousLowerDays[day.id] || sameExercises(day.exercises, current.exercises)) return fallback;
    for (const rows of previousLowerDays[day.id]) {
      // An earlier startup may already have filled optional fields on an old layout.
      const legacy = { ...saved, days: [{ ...day, exercises: rows }] };
      const enriched = mergeMissingTargetRir(legacy, template)?.days?.[0];
      if (sameExercises(day.exercises, rows) || (enriched && sameExercises(day.exercises, enriched.exercises))) {
        changed = true;
        return { ...day, exercises: current.exercises };
      }
    }
    return fallback;
  });
  return changed ? { ...(filled ?? saved), days } : filled;
}
