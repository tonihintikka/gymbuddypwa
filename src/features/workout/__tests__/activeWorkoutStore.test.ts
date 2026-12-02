import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORES } from '../../../services/db';
import {
  ACTIVE_WORKOUT_ID,
  clearActiveWorkout,
  loadActiveWorkout,
  persistActiveWorkout,
  reviveWorkout,
} from '../activeWorkoutStore';
import { WorkoutLog } from '../../../types/models';

// Same approach as the hook tests: the database service is replaced, no real IndexedDB.
const db = vi.hoisted(() => ({
  saveItem: vi.fn(),
  getItemById: vi.fn(),
  deleteItem: vi.fn(),
}));

vi.mock('../../../services/db', () => ({
  STORES: { SETTINGS: 'settings', WORKOUT_LOGS: 'workoutLogs' },
  ...db,
}));

const workout = (overrides: Partial<WorkoutLog> = {}): WorkoutLog => ({
  id: 'w1',
  date: new Date('2026-12-02T10:00:00.000Z'),
  loggedExercises: [
    { exerciseId: 'squat', sets: [{ weight: 60, reps: 5 }] },
    { exerciseId: 'bench', sets: [] },
  ],
  ...overrides,
});

describe('activeWorkoutStore', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    db.saveItem.mockResolvedValue(undefined);
    db.deleteItem.mockResolvedValue(undefined);
  });

  it('writes the workout to the settings store under the fixed id, never to workoutLogs', async () => {
    const w = workout();
    await expect(persistActiveWorkout(w, 1)).resolves.toBe(true);
    expect(db.saveItem).toHaveBeenCalledTimes(1);
    expect(db.saveItem).toHaveBeenCalledWith(STORES.SETTINGS, {
      id: ACTIVE_WORKOUT_ID,
      workout: w,
      activeExerciseIndex: 1,
    });
  });

  it('logs a failed write and does not throw', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    db.saveItem.mockRejectedValue('quota');
    await expect(persistActiveWorkout(workout(), 0)).resolves.toBe(false);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('keeps a delete after the write that precedes it', async () => {
    const order: string[] = [];
    db.saveItem.mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
      order.push('save');
    });
    db.deleteItem.mockImplementation(async () => {
      order.push('delete');
    });
    await Promise.all([persistActiveWorkout(workout(), 0), clearActiveWorkout()]);
    expect(order).toEqual(['save', 'delete']);
    expect(db.deleteItem).toHaveBeenCalledWith(STORES.SETTINGS, ACTIVE_WORKOUT_ID);
  });

  it('restores the workout and the active exercise', async () => {
    db.getItemById.mockResolvedValue({ id: ACTIVE_WORKOUT_ID, workout: workout(), activeExerciseIndex: 1 });
    const restored = await loadActiveWorkout();
    expect(restored?.activeExerciseIndex).toBe(1);
    expect(restored?.workout.loggedExercises[0].sets).toHaveLength(1);
    expect(restored?.workout.date).toEqual(new Date('2026-12-02T10:00:00.000Z'));
  });

  it('turns a JSON string date back into a Date', async () => {
    const asJson = JSON.parse(JSON.stringify(workout())) as unknown as WorkoutLog;
    expect(typeof asJson.date).toBe('string');
    expect(reviveWorkout(asJson).date).toBeInstanceOf(Date);
    db.getItemById.mockResolvedValue({ id: ACTIVE_WORKOUT_ID, workout: asJson, activeExerciseIndex: 0 });
    const restored = await loadActiveWorkout();
    expect(restored?.workout.date).toBeInstanceOf(Date);
  });

  it('clamps an out-of-range index', async () => {
    db.getItemById.mockResolvedValue({ id: ACTIVE_WORKOUT_ID, workout: workout(), activeExerciseIndex: 9 });
    expect((await loadActiveWorkout())?.activeExerciseIndex).toBe(1);
  });

  it('returns null when there is no record or it is malformed', async () => {
    db.getItemById.mockResolvedValue(null);
    expect(await loadActiveWorkout()).toBeNull();
    db.getItemById.mockResolvedValue({ id: ACTIVE_WORKOUT_ID, workout: { id: 'x', date: 'nope', loggedExercises: [] } });
    expect(await loadActiveWorkout()).toBeNull();
  });
});
