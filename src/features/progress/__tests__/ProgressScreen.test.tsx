import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getAllItems, STORES } from '../../../services/db';
import type { WorkoutLog } from '../../../types/models';
import ProgressScreen from '../components/ProgressScreen';

vi.mock('../../../services/db', async importOriginal => ({
  ...await importOriginal<typeof import('../../../services/db')>(),
  getAllItems: vi.fn(),
}));
vi.mock('react-chartjs-2', () => ({ Line: (props: { 'aria-label': string }) =>
  <canvas role="img" aria-label={props['aria-label']} /> }));

function workout(daysAgo: number, exerciseId: string, weight: number): WorkoutLog {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return { id: String(daysAgo), date, loggedExercises: [{ exerciseId, sets: [{ weight, reps: 4 }] }] };
}

let logs: WorkoutLog[];
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  logs = [workout(1, 'bench-press', 62.5), workout(3, 'squat', 80), workout(5, 'bench-press', 60)];
  vi.mocked(getAllItems).mockImplementation(async store => store === STORES.WORKOUT_LOGS ? logs : []);
});
afterEach(() => vi.unstubAllGlobals());

describe('Progress tab', () => {
  it('opens the latest eligible exercise and lets every card select the chart', async () => {
    logs.unshift(workout(0, 'deleted', 100));
    render(<ProgressScreen />);
    expect(await screen.findByRole('button', { name: /Select exercise, Bench Press/i })).toBeVisible();
    for (const [title, unit] of [['Max weight', 'kg'], ['Daily volume', 'kg'], ['Daily reps', 'reps'], ['Estimated 1RM', 'kg']]) {
      const card = screen.getByRole('button', { name: new RegExp(title) });
      fireEvent.click(card);
      expect(card).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('img', { name: `${title} (${unit})` })).toBeVisible();
    }
    expect(screen.getByRole('button', { name: /Max weight/ })).toHaveTextContent('62.5 kg+2.5 kg');
  });

  it('recovers from a stale choice and restores the exercise picked on the last visit', async () => {
    localStorage.setItem('progressExerciseId', 'deleted');
    const view = render(<ProgressScreen />);
    fireEvent.click(await screen.findByRole('button', { name: /Select exercise, Bench Press/i }));
    fireEvent.click(screen.getByText('Squat'));
    view.unmount();
    render(<ProgressScreen />);
    expect(await screen.findByRole('button', { name: /Select exercise, Squat/i })).toBeVisible();
    expect(screen.queryByText(/changes since/i)).toBeNull();
  });

  it('explains an empty range and lets the user include older sets', async () => {
    logs = [workout(55, 'squat', 20)];
    render(<ProgressScreen />);
    expect(await screen.findByText(/No sets for Squat in this range/)).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'ALL' }));
    expect(screen.getByRole('button', { name: /Max weight 20 kg/i })).toBeVisible();
  });

  it('shows first-workout instructions after loading empty history', async () => {
    logs = [];
    render(<ProgressScreen />);
    expect(screen.getByText(/Loading progress/)).toBeVisible();
    expect(await screen.findByText(/Open Workout, log a set/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /Select exercise/ })).toBeNull();
  });
});
