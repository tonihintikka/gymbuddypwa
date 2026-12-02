import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ActiveWorkoutScreen } from '../ActiveWorkoutScreen';
import { Program, WorkoutLog } from '../../../../types/models';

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

describe('ActiveWorkoutScreen set form per exercise', () => {
  const exercises = [
    { id: 'squat', name: 'Squat', isCustom: false },
    { id: 'bench', name: 'Bench Press', isCustom: false },
  ];
  const program: Program = {
    id: 'p1',
    name: 'Test',
    exercises: [
      { exerciseId: 'squat', targetSets: 3, targetReps: '8-12' },
      { exerciseId: 'bench', targetSets: 3, targetReps: '5' },
    ],
  };

  // Holds workout and index like useWorkout does, so the real remount behaviour is exercised.
  const Harness = () => {
    const [w, setW] = useState<WorkoutLog>({
      id: 'w1',
      date: new Date(),
      loggedExercises: [
        { exerciseId: 'squat', sets: [] },
        { exerciseId: 'bench', sets: [] },
      ],
    });
    const [index, setIndex] = useState(0);
    return (
      <ActiveWorkoutScreen
        workout={w}
        program={program}
        exercises={exercises}
        activeExerciseIndex={index}
        onLogSet={(i, weight, reps) =>
          setW(prev => ({
            ...prev,
            loggedExercises: prev.loggedExercises.map((e, n) => (n === i ? { ...e, sets: [...e.sets, { weight, reps }] } : e)),
          }))
        }
        onDeleteSet={vi.fn()}
        onNextExercise={() => setIndex(i => i + 1)}
        onPreviousExercise={() => setIndex(i => i - 1)}
        onAddExercise={vi.fn()}
        onFinishWorkout={vi.fn()}
      />
    );
  };

  const logSet = (weight: string, reps: string) => {
    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: weight } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: reps } });
    fireEvent.click(screen.getByRole('button', { name: /^Log set \d+$/ }));
  };

  it('does not carry the weight to the next exercise and restores it on the way back', () => {
    render(<Harness />);
    logSet('60', '10');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Bench Press' })).toBeInTheDocument();
    expect(screen.getByLabelText('Weight')).toHaveValue('');
    expect(screen.getByLabelText('Reps')).toHaveValue(5); // single-number target

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByLabelText('Weight')).toHaveValue('60');
  });

  it('keeps the logged reps after logging and leaves a range target empty on the first set', () => {
    render(<Harness />);
    expect(screen.getByLabelText('Reps')).toHaveValue(null);
    expect(screen.getByLabelText('Reps')).toHaveAttribute('placeholder', '8-12');

    logSet('60', '10');
    expect(screen.getByLabelText('Reps')).toHaveValue(10);
    expect(screen.getByLabelText('Weight')).toHaveValue('60');
  });

  it('asks for the right mobile keyboards', () => {
    render(<Harness />);
    expect(screen.getByLabelText('Weight')).toHaveAttribute('inputmode', 'decimal');
    expect(screen.getByLabelText('Reps')).toHaveAttribute('inputmode', 'numeric');
  });
});
