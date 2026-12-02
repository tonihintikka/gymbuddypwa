import { describe, expect, it } from 'vitest';
import { formatProgramExerciseLine } from '../formatProgramExercise';

describe('formatProgramExerciseLine', () => {
  it('shows sets, reps with an en dash, and RIR', () => {
    expect(
      formatProgramExerciseLine({ exerciseId: 'squat', targetSets: 3, targetReps: '8-12', targetRir: 3 }, 'Squat'),
    ).toBe('Squat 3 × 8–12, RIR 3');
  });

  it('leaves RIR out when it is not set', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 4, targetReps: '5' }, 'Bench')).toBe('Bench 4 × 5');
  });

  it('shows RIR 0', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 1, targetReps: '5', targetRir: 0 }, 'Bench')).toBe(
      'Bench 1 × 5, RIR 0',
    );
  });

  it('handles sets only', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 3 }, 'Row')).toBe('Row 3 sets');
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 1 }, 'Row')).toBe('Row 1 set');
  });

  it('handles reps only', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetReps: 'max' }, 'Pull-ups')).toBe('Pull-ups max reps');
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetReps: '8-12' }, 'Curl')).toBe('Curl 8–12 reps');
  });

  it('shows the name alone when no target is known', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x' }, 'Plank')).toBe('Plank');
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetReps: '  ' }, 'Plank')).toBe('Plank');
  });

  it('turns the hyphen in a timed range into an en dash and keeps other text', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 3, targetReps: '30-60s' }, 'Plank')).toBe(
      'Plank 3 × 30–60s',
    );
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetSets: 3, targetReps: 'max' }, 'Pull-ups')).toBe(
      'Pull-ups 3 × max',
    );
  });

  it('keeps RIR when only the name is otherwise known', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'x', targetRir: 2 }, 'Row')).toBe('Row, RIR 2');
  });

  it('uses the name it is given, including a raw id for a missing exercise', () => {
    expect(formatProgramExerciseLine({ exerciseId: 'gone-id', targetSets: 2, targetReps: '10' }, 'gone-id')).toBe(
      'gone-id 2 × 10',
    );
  });
});
