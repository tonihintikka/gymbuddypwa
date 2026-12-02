import { describe, expect, it } from 'vitest';
import { setFormDefaults, singleTargetReps } from '../setFormDefaults';

describe('singleTargetReps', () => {
  it('keeps a single number and drops ranges and text', () => {
    expect(singleTargetReps('5')).toBe('5');
    expect(singleTargetReps(' 12 ')).toBe('12');
    expect(singleTargetReps('8-12')).toBe('');
    expect(singleTargetReps('8–12')).toBe('');
    expect(singleTargetReps('AMRAP')).toBe('');
    expect(singleTargetReps(undefined)).toBe('');
  });
});

describe('setFormDefaults', () => {
  it('starts empty on the first set, with reps only for a single-number target', () => {
    expect(setFormDefaults([], '5')).toEqual({ weight: '', reps: '5' });
    expect(setFormDefaults([], '8-12')).toEqual({ weight: '', reps: '' });
    expect(setFormDefaults([], undefined)).toEqual({ weight: '', reps: '' });
  });

  it('uses the last logged set for weight and reps', () => {
    const sets = [
      { weight: 60, reps: 10 },
      { weight: 57.5, reps: 8 },
    ];
    expect(setFormDefaults(sets, '8-12')).toEqual({ weight: '57.5', reps: '8' });
  });
});
