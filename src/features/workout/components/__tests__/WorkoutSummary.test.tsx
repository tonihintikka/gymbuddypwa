import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WorkoutSummary } from '../WorkoutSummary';
import type { Exercise, WorkoutLog } from '../../../../types/models';

const exercises = [
  { id: 'bench', name: 'Bench Press' },
  { id: 'row', name: 'Angled T-Bar Row Machine' },
] as Exercise[];

const workout: WorkoutLog = {
  id: 'w1',
  date: new Date('2026-12-02T11:57:00'),
  programId: 'p1',
  loggedExercises: [
    { exerciseId: 'bench', sets: [{ weight: 62.5, reps: 8 }] },
    { exerciseId: 'row', sets: [] },
  ],
};

function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });
}

describe('WorkoutSummary exercise list', () => {
  it('lists every exercise with its sets', () => {
    render(<WorkoutSummary workout={workout} exercises={exercises} duration="00:01:00" onClose={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Bench Press' })).toBeInTheDocument();
    expect(screen.getByText('62.5 kg × 8 reps')).toBeInTheDocument();
    expect(screen.getByText('No sets logged')).toBeInTheDocument();
  });

  it('is styled only by Workout.css', () => {
    // Vitest does not apply CSS here, so this reads the files. All feature CSS
    // is global in the built app: a `.exercise-summary` rule in History.css
    // (display:flex, justify-content:flex-end) once put the exercises side by
    // side and pushed the first one off the left edge of a phone screen.
    const src = resolve(process.cwd(), 'src');
    const owners = cssFiles(src)
      .filter(file => /(^|\n)\s*\.exercise-summary\s*\{/.test(readFileSync(file, 'utf8')))
      .map(file => relative(src, file));

    expect(owners).toEqual(['features/workout/components/Workout.css']);
  });
});
