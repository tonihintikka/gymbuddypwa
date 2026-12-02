import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActiveWorkoutScreen } from '../ActiveWorkoutScreen';
import { WorkoutLog } from '../../../../types/models';

vi.mock('../../../../hooks/useIndexedDB', () => ({
  useIndexedDB: () => ({ items: [], loading: false, error: null }),
}));

const workout: WorkoutLog = {
  id: 'w1',
  date: new Date('2026-12-02T10:00:00.000Z'),
  loggedExercises: [{ exerciseId: 'squat', sets: [] }],
};

const renderScreen = () =>
  render(
    <ActiveWorkoutScreen
      workout={workout}
      exercises={[{ id: 'squat', name: 'Squat', isCustom: false }]}
      activeExerciseIndex={0}
      onLogSet={vi.fn()}
      onDeleteSet={vi.fn()}
      onNextExercise={vi.fn()}
      onPreviousExercise={vi.fn()}
      onAddExercise={vi.fn()}
      onFinishWorkout={vi.fn()}
    />,
  );

describe('ActiveWorkoutScreen timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-02T10:12:05.000Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('shows time since the workout started, not since the screen mounted', () => {
    renderScreen();
    expect(screen.getByText('00:12:05')).toBeInTheDocument();
  });

  it('does not restart when the screen is unmounted and mounted again', () => {
    const first = renderScreen();
    first.unmount();
    vi.setSystemTime(new Date('2026-12-02T10:20:00.000Z'));
    renderScreen();
    expect(screen.getByText('00:20:00')).toBeInTheDocument();
  });
});
