import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { WorkoutScreen } from '../components/WorkoutScreen';
import { WorkoutProvider, type WorkoutContextType } from '../context/WorkoutContext';

export function createWorkoutContext(overrides: Partial<WorkoutContextType> = {}): WorkoutContextType {
  return {
    drafts: { current: new Map() },
    recovery: undefined,
    skipRecovery: vi.fn(),
    checkpointStatus: 'saved',
    retryCheckpoint: vi.fn(),
    currentWorkout: null,
    activeExerciseIndex: 0,
    activeExercise: undefined,
    restoreActiveWorkout: vi.fn().mockResolvedValue(false),
    startWorkout: vi.fn(),
    startProgramWorkout: vi.fn(),
    addExerciseToWorkout: vi.fn(),
    useAlternative: vi.fn(),
    logSet: vi.fn(),
    deleteSet: vi.fn(),
    finishWorkout: vi.fn().mockResolvedValue(true),
    discardWorkout: vi.fn().mockResolvedValue(true),
    nextExercise: vi.fn(),
    previousExercise: vi.fn(),
    ...overrides,
  };
}

export function renderWorkoutScreen(value: WorkoutContextType) {
  return render(<WorkoutProvider value={value}><WorkoutScreen /></WorkoutProvider>);
}
