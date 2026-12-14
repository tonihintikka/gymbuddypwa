/**
 * The in-progress workout, kept in the `settings` store under a fixed id so a
 * reload (iOS kills backgrounded PWAs) does not lose it. It is never written to
 * `workoutLogs`: history, progress and the RIR suggestion must not see it.
 */
import { deleteItem, getItemById, saveItem, STORES } from '../../services/db';
import { WorkoutLog } from '../../types/models';

export const ACTIVE_WORKOUT_ID = 'activeWorkout';

export interface Recovery {
  setId: string;
  until: number;
}

export interface ActiveWorkoutRecord {
  id: typeof ACTIVE_WORKOUT_ID;
  workout: WorkoutLog;
  activeExerciseIndex: number;
  recovery?: Recovery;
}

export interface RestoredWorkout {
  workout: WorkoutLog;
  activeExerciseIndex: number;
  recovery?: Recovery;
}

// Writes and deletes run one after another, so a slow write cannot land after
// the delete that follows it.
let queue: Promise<unknown> = Promise.resolve();

function enqueue(operation: () => Promise<unknown>): Promise<boolean> {
  const result = queue.then(operation, operation).then(
    () => true,
    (error) => {
      console.error('Active workout storage failed:', error);
      return false;
    },
  );
  queue = result;
  return result;
}

export function persistActiveWorkout(workout: WorkoutLog, activeExerciseIndex: number, recovery?: Recovery): Promise<boolean> {
  const record: ActiveWorkoutRecord = { id: ACTIVE_WORKOUT_ID, workout, activeExerciseIndex, ...(recovery && { recovery }) };
  return enqueue(() => saveItem(STORES.SETTINGS, record));
}

export function clearActiveWorkout(): Promise<boolean> {
  return enqueue(() => deleteItem(STORES.SETTINGS, ACTIVE_WORKOUT_ID));
}

/** `date` is a Date after a structured clone but a string after a JSON round trip. */
export function reviveWorkout(workout: WorkoutLog): WorkoutLog {
  return { ...workout, date: new Date(workout.date) };
}

function isValidRecord(record: unknown): record is ActiveWorkoutRecord {
  if (!record || typeof record !== 'object') return false;
  const { workout } = record as Partial<ActiveWorkoutRecord>;
  return (
    !!workout &&
    typeof workout.id === 'string' &&
    Array.isArray(workout.loggedExercises) &&
    !Number.isNaN(new Date(workout.date).getTime())
  );
}

export async function loadActiveWorkout(): Promise<RestoredWorkout | null> {
  const record = await getItemById<ActiveWorkoutRecord>(STORES.SETTINGS, ACTIVE_WORKOUT_ID);
  if (!isValidRecord(record)) return null;
  const workout = reviveWorkout(record.workout);
  const last = Math.max(0, workout.loggedExercises.length - 1);
  const index = Number.isInteger(record.activeExerciseIndex) ? record.activeExerciseIndex : 0;
  const recovery = record.recovery;
  const running = recovery && Number.isFinite(recovery.until) && recovery.until > Date.now()
    && recovery.setId && workout.loggedExercises.some(entry => entry.sets.some(set => set.id === recovery.setId));
  return { workout, activeExerciseIndex: Math.min(Math.max(0, index), last),
    ...(running && { recovery }) };
}
