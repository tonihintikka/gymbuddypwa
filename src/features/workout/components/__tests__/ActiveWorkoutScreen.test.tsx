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

describe('workout illustrations', () => {
  it('uses the 3D guide for a squat outside the 40+ program', () => {
    renderScreen();
    expect(screen.getByRole('button', { name: 'Open guide: Squat' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Exercise guide: Squat' })).toBeVisible();
  });

  it('keeps the generic icon and text guide for custom exercises', () => {
    const { container } = render(<ActiveWorkoutScreen
      workout={{ ...workout, loggedExercises: [{ exerciseId: 'custom', sets: [] }] }}
      exercises={[{ id: 'custom', name: 'My squat', isCustom: true, description: { fi: 'Oma ohje', en: 'My cue' } }]}
      activeExerciseIndex={0} onLogSet={vi.fn()} onDeleteSet={vi.fn()}
      onNextExercise={vi.fn()} onPreviousExercise={vi.fn()}
      onAddExercise={vi.fn()} onFinishWorkout={vi.fn()} />);
    expect(container.querySelector('.training-art circle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exercise guide' })).toBeVisible();
    expect(container.querySelector('.motion-thumbnail')).toBeNull();
  });
});

describe('active substitutions', () => {
  it('shows just one picker and a fresh weight field after splitting a row with logged sets', () => {
    const row = { index: 0, exercise: { exerciseId: 'bench', alternativeExerciseIds: ['db'], targetSets: 3 } };
    const previous = { programRow: row, exerciseId: 'db', sets: [{ weight: 20, reps: 8 }] };
    const catalog = [{ id: 'db', name: 'DB bench', isCustom: false }, { id: 'bench', name: 'Bench', isCustom: false }];
    const props = { exercises: catalog, onLogSet: vi.fn(), onDeleteSet: vi.fn(), onNextExercise: vi.fn(),
      onPreviousExercise: vi.fn(), onUseAlternative: vi.fn(), onAddExercise: vi.fn(), onFinishWorkout: vi.fn() };
    const view = render(<ActiveWorkoutScreen {...props} activeExerciseIndex={0}
      workout={{ ...workout, loggedExercises: [previous] }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alternatives' }));
    fireEvent.click(screen.getByRole('button', { name: 'Use Bench today' }));
    view.rerender(<ActiveWorkoutScreen {...props} activeExerciseIndex={1}
      workout={{ ...workout, loggedExercises: [previous, { programRow: row, exerciseId: 'bench', sets: [] }] }} />);
    expect(screen.getAllByRole('button', { name: 'Alternatives' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /use .* today/i })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 3 sets')).toBeVisible();
    expect(screen.getByLabelText('Weight')).toHaveValue('');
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

describe('ActiveWorkoutScreen set progress', () => {
  const sets = (n: number) => Array.from({ length: n }, () => ({ weight: 60, reps: 8 }));
  const renderWith = (done: number, targetSets = 3) =>
    render(
      <ActiveWorkoutScreen
        exercises={[{ id: 'squat', name: 'Squat', isCustom: false }]}
        workout={{ ...workout, loggedExercises: [{ exerciseId: 'squat', sets: sets(done),
          programRow: { index: 0, exercise: { exerciseId: 'squat', targetSets, targetReps: '8-12', targetRir: 3 } } }] }}
        activeExerciseIndex={0} onLogSet={vi.fn()} onDeleteSet={vi.fn()}
        onPreviousExercise={vi.fn()} onNextExercise={vi.fn()} onFinishWorkout={vi.fn()} onAddExercise={vi.fn()}
      />,
    );

  it('counts the logged sets against the target and keeps the reps and RIR targets', () => {
    const { container } = renderWith(2);
    const line = container.querySelector('.training-targets') as HTMLElement;
    expect(line.textContent).toContain('2 of 3 sets');
    expect(line.textContent).toContain('8-12 reps');
    expect(line.textContent).toContain('RIR 3');
    expect(line.textContent).not.toContain('Target:');
    expect(container.querySelector('.target-sets-done')).toBeNull();
  });

  it('numbers the Log set button after the set being logged', () => {
    renderWith(2);
    expect(screen.getByRole('button', { name: 'Log set 3' })).toBeInTheDocument();
  });

  it('marks the target as done at the count and when more sets are logged', () => {
    const { container, unmount } = renderWith(3);
    expect(container.querySelector('.target-sets-done')?.textContent).toContain('✓');
    expect(container.querySelector('.target-sets-done')?.textContent).toContain('3 of 3 sets');
    unmount();

    const over = renderWith(4);
    expect(over.container.querySelector('.target-sets-done')?.textContent).toContain('4 of 3 sets');
    expect(screen.getByRole('button', { name: 'Log set 5' })).toBeInTheDocument();
  });

  it('uses the singular for a target of one set', () => {
    const { container } = renderWith(0, 1);
    expect(container.querySelector('.target-sets')?.textContent).toBe('0 of 1 set');
  });
});
