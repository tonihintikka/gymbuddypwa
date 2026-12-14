import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ExerciseView } from '../ExerciseView';
import { WorkoutLog } from '../../../../types/models';

const db = vi.hoisted(() => ({ items: [] as unknown[] }));

vi.mock('../../../../hooks/useIndexedDB', () => ({
  useIndexedDB: () => ({ items: db.items, loading: false, error: null }),
}));

const saved = (id: string, date: string, sets: WorkoutLog['loggedExercises'][number]['sets']): WorkoutLog => ({
  id,
  date: new Date(date),
  loggedExercises: [{ exerciseId: 'squat', sets }],
});

const renderView = () =>
  render(
    <ExerciseView
      exercise={{ id: 'squat', name: 'Squat', isCustom: false }}
      loggedExercise={{ exerciseId: 'squat', sets: [] }}
      programExercise={{ exerciseId: 'squat', targetSets: 3, targetReps: '8-12', targetRir: 3 }}
      onLogSet={vi.fn()}
    />,
  );

describe('ExerciseView last session', () => {
  beforeEach(() => {
    db.items = [];
  });

  it('shows nothing when the exercise was never saved', () => {
    renderView();
    expect(screen.queryByText(/Last time/)).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows the date and every set of the newest saved workout, RIR only where logged', () => {
    db.items = [
      saved('old', '2026-11-05T10:00:00', [{ weight: 50, reps: 8, rir: 3 }]),
      saved('new', '2026-11-12T10:00:00', [
        { weight: 60, reps: 10 },
        { weight: 60, reps: 9, rir: 1 },
        { weight: 57.5, reps: 8 },
      ]),
    ];
    renderView();

    expect(screen.getByText('Last time · 12 Nov')).toBeInTheDocument();
    const row = screen.getByLabelText('Last time');
    expect(row.querySelector('ul')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('60×10 · 60×9 RIR 1 · 57.5×8');
  });

  it('shortens the suggestion and names the older workout when the last one had no RIR', () => {
    db.items = [
      saved('old', '2026-11-05T10:00:00', [{ weight: 60, reps: 8, rir: 3 }]),
      saved('new', '2026-11-12T10:00:00', [{ weight: 62.5, reps: 8 }]),
    ];
    renderView();

    expect(screen.getByRole('status')).toHaveTextContent('Based on RIR 3 on 5 Nov. Try 62.5 kg (+2.5 kg).');
  });

  it('has no source date when the suggestion comes from the same workout as the row', () => {
    db.items = [saved('new', '2026-11-12T10:00:00', [{ weight: 60, reps: 10, rir: 2 }])];
    renderView();

    expect(screen.getByRole('status').textContent).toContain('Keep 60 kg.');
    expect(screen.getByRole('status').textContent).not.toContain('Based on');
  });

  it('fills weight and reps from a tapped set', () => {
    db.items = [saved('new', '2026-11-12T10:00:00', [{ weight: 60, reps: 10 }, { weight: 57.5, reps: 8 }])];
    renderView();

    fireEvent.click(screen.getByRole('button', { name: '57.5×8' }));
    expect(screen.getByLabelText('Weight')).toHaveValue('57.5');
    expect(screen.getByLabelText('Reps')).toHaveValue(8);

    fireEvent.click(screen.getByRole('button', { name: '60×10' }));
    expect(screen.getByLabelText('Weight')).toHaveValue('60');
    expect(screen.getByLabelText('Reps')).toHaveValue(10);
  });
});
