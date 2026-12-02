import { describe, expect, it } from 'vitest';
import { findActiveProgram } from '../activeProgram';
import { Program, WorkoutLog } from '../../../types/models';

const programA: Program = { id: 'a', name: 'Push day', exercises: [] };
const programB: Program = { id: 'b', name: 'Upper', exercises: [] };
const programs = [programA, programB];

const log = (id: string, date: Date | string, programId?: string): WorkoutLog => ({
  id,
  date: date as Date,
  loggedExercises: [],
  ...(programId ? { programId } : {}),
});

describe('findActiveProgram', () => {
  it('picks the program of the newest workout that has one', () => {
    const logs = [
      log('1', new Date('2026-11-10'), 'a'),
      log('2', new Date('2026-11-12'), 'b'),
      log('3', new Date('2026-11-13')),
    ];
    expect(findActiveProgram(logs, programs)).toBe(programB);
  });

  it('returns null when only empty workouts exist', () => {
    expect(findActiveProgram([log('1', new Date('2026-11-13'))], programs)).toBeNull();
  });

  it('returns null for no logs', () => {
    expect(findActiveProgram([], programs)).toBeNull();
  });

  it('returns null when the newest program was deleted, even if an older log has a live one', () => {
    const logs = [
      log('1', new Date('2026-11-10'), 'a'),
      log('2', new Date('2026-11-12'), 'gone'),
    ];
    expect(findActiveProgram(logs, programs)).toBeNull();
  });

  it('sorts string dates, as a restored backup has them', () => {
    const logs = [
      log('1', '2026-11-12T10:00:00.000Z', 'b'),
      log('2', '2026-11-10T10:00:00.000Z', 'a'),
    ];
    expect(findActiveProgram(logs, programs)).toBe(programB);
  });

  it('does not change the input order', () => {
    const logs = [log('1', new Date('2026-11-10'), 'a'), log('2', new Date('2026-11-12'), 'b')];
    findActiveProgram(logs, programs);
    expect(logs.map(l => l.id)).toEqual(['1', '2']);
  });
});
