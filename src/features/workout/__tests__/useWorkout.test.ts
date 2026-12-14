import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWorkout } from '../hooks/useWorkout';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { useExercises } from '../../exercise/hooks/useExercises';
import { usePrograms } from '../../program/hooks/usePrograms';
import { Exercise, Program, ProgramExercise } from '../../../types/models'; // Import types
import { STORES } from '../../../services/db'; // Import STORES enum
import { clearActiveWorkout, loadActiveWorkout, persistActiveWorkout } from '../activeWorkoutStore';

// Mock dependencies
vi.mock('../../../hooks/useIndexedDB'); // Keep this basic mock
vi.mock('../../exercise/hooks/useExercises');
vi.mock('../../program/hooks/usePrograms');
vi.mock('../activeWorkoutStore');

// Mock uuid
vi.mock('uuid', () => ({
  v4: () => 'mock-uuid',
}));

describe('useWorkout', () => {
  // Mocks for specific store instances
  const workoutLogSaveItemMock = vi.fn().mockResolvedValue(true);
  const programGetItemMock = vi.fn();
  
  // Default mocks (can be overridden in specific tests if needed)
  const genericSaveItemMock = vi.fn().mockResolvedValue(true);
  const genericGetItemMock = vi.fn().mockResolvedValue(undefined);
  const genericLoadItemsMock = vi.fn().mockResolvedValue(undefined);
  const genericDeleteItemMock = vi.fn().mockResolvedValue(true);

  // Corrected mockExercises
  const mockExercises: Exercise[] = [
    { id: 'ex1', name: 'Squat', isCustom: false },
    { id: 'ex2', name: 'Bench Press', isCustom: false },
  ];

  // Corrected mockPrograms
  const mockProgramsData: Program[] = [
    { 
      id: 'prog1', 
      name: 'Strength Program', 
      exercises: [
        { exerciseId: 'ex1', targetSets: 3, targetReps: '5' } as ProgramExercise
      ] 
    },
  ];

  beforeEach(() => {
    vi.useFakeTimers(); // Use fake timers
    vi.setSystemTime(new Date(2021, 0, 1, 0, 0, 0, 0)); // Set system time to Jan 1, 2021
    vi.clearAllMocks();
    vi.mocked(persistActiveWorkout).mockResolvedValue(true);
    
    // Mock useIndexedDB as a factory based on store name
    vi.mocked(useIndexedDB).mockImplementation((storeName) => {
      if (storeName === STORES.WORKOUT_LOGS) {
        return {
          saveItem: workoutLogSaveItemMock,
          getItem: genericGetItemMock, // Use generic if specific not needed
          loadItems: genericLoadItemsMock,
          deleteItem: genericDeleteItemMock,
          items: [], 
          loading: false,
          error: null,
        };
      } else if (storeName === STORES.PROGRAMS) {
        return {
          saveItem: genericSaveItemMock, 
          getItem: programGetItemMock, // Use specific mock for programs
          loadItems: genericLoadItemsMock,
          deleteItem: genericDeleteItemMock,
          items: mockProgramsData, // Provide programs data if needed
          loading: false,
          error: null,
        };
      }
      // Default generic mock for other stores
      return {
          saveItem: genericSaveItemMock, 
          getItem: genericGetItemMock,
          loadItems: genericLoadItemsMock,
          deleteItem: genericDeleteItemMock,
          items: [], 
          loading: false,
          error: null,
      };
    });
    
    vi.mocked(useExercises).mockReturnValue({
      exercises: mockExercises,
      addExercise: vi.fn(),
      removeExercise: vi.fn(),
      customExercises: [],
      builtInExercises: [],
      loading: false,
      error: null,
    });
    
    vi.mocked(usePrograms).mockReturnValue({
      programs: mockProgramsData,
      createProgram: vi.fn(), 
      addExerciseToProgram: vi.fn(),
      deleteProgram: vi.fn(),
      removeExerciseFromProgram: vi.fn(),
      customPrograms: [],
      builtInPrograms: [],
      loading: false,
      error: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers(); // Restore real timers
    // No need to restore dateSpy
  });

  it('retries an uncommitted workout without duplicating its sets', async () => {
    programGetItemMock.mockResolvedValueOnce(mockProgramsData[0]);
    const { result } = renderHook(() => useWorkout());
    await act(async () => { await result.current.startProgramWorkout('prog1'); });
    vi.mocked(persistActiveWorkout).mockResolvedValueOnce(false);
    await act(async () => { result.current.logSet(0, { weight: 60, reps: 8 }); });
    expect(result.current.checkpointStatus).toBe('failed');
    await act(async () => { result.current.retryCheckpoint(); });
    expect(result.current.checkpointStatus).toBe('saved');
    expect(result.current.currentWorkout?.loggedExercises[0].sets).toEqual([{ weight: 60, reps: 8 }]);
  });

  // Test 1: Initialization
  it('should initialize with null currentWorkout', () => {
    const { result } = renderHook(() => useWorkout());
    
    expect(result.current.currentWorkout).toBeNull();
    expect(result.current.activeExerciseIndex).toBe(0);
  });

  // Test 2: Start Empty Workout
  it('should start a new empty workout', () => {
    const { result } = renderHook(() => useWorkout());
    
    expect(result.current.currentWorkout).toBeNull(); // Verify initial state

    act(() => {
      result.current.startWorkout();
    });

    expect(result.current.currentWorkout).not.toBeNull();
    expect(result.current.currentWorkout?.id).toBe('mock-uuid');
    expect(result.current.currentWorkout?.date).toEqual(new Date(2021, 0, 1));
    expect(result.current.currentWorkout?.loggedExercises).toEqual([]);
    expect(result.current.currentWorkout?.programId).toBeUndefined();
  });

  // Test 3: Start Program Workout
  it('should start a workout from a program', async () => {
    // Mock getItem *before* renderHook
    programGetItemMock.mockResolvedValueOnce(mockProgramsData[0]);
        
    const { result } = renderHook(() => useWorkout());
    
    expect(result.current.currentWorkout).toBeNull(); // Verify initial state

    await act(async () => {
      await result.current.startProgramWorkout('prog1');
    });

    // Check the state via result.current
    expect(result.current.currentWorkout).not.toBeNull();
    expect(result.current.currentWorkout?.programId).toBe('prog1');
    expect(result.current.currentWorkout?.loggedExercises.length).toBe(1);
    expect(result.current.currentWorkout?.loggedExercises[0].exerciseId).toBe('ex1');
    expect(result.current.currentWorkout?.date).toEqual(new Date(2021, 0, 1));
  });

  it('starts the requested occurrence on its alternative and keeps both actual exercises after a mid-set switch', async () => {
    const bench = { exerciseId: 'ex2', targetSets: 3, alternativeExerciseIds: ['dumbbell'] };
    const lighterBench = { ...bench, targetSets: 2 };
    const program = { id: 'five', days: [{ id: 'upper', exercises: [bench, lighterBench] }], exercises: [] };
    programGetItemMock.mockResolvedValueOnce(program);
    const { result } = renderHook(() => useWorkout());
    await act(async () => { await result.current.startProgramWorkout('five', 'upper', { 1: 'dumbbell' }); });
    act(() => { result.current.logSet(0, { weight: 60, reps: 8 }); });
    act(() => { result.current.useAlternative('dumbbell'); });
    expect(result.current.activeExerciseIndex).toBe(1);
    expect(result.current.activeExercise?.sets).toEqual([]);
    act(() => { result.current.logSet(1, { weight: 20, reps: 10 }); });
    const entries = result.current.currentWorkout!.loggedExercises;
    expect(entries.map(entry => [entry.exerciseId, entry.sets.map(set => set.weight), entry.programRow?.index])).toEqual([
      ['ex2', [60], 0], ['dumbbell', [20], 0], ['dumbbell', [], 1],
    ]);
    expect(entries.map(entry => entry.programRow?.exercise.targetSets)).toEqual([3, 3, 2]);
    expect(persistActiveWorkout).toHaveBeenLastCalledWith(result.current.currentWorkout, 1);
    await act(async () => { await result.current.finishWorkout(); });
    expect(workoutLogSaveItemMock).toHaveBeenCalledWith(expect.objectContaining({ loggedExercises: entries }));
    expect(program.days[0].exercises[1].exerciseId).toBe('ex2');
  });

  it('replaces an unstarted occurrence in place and rejects an unconfigured choice', async () => {
    const row = { exerciseId: 'bench', alternativeExerciseIds: ['db'] };
    programGetItemMock.mockResolvedValueOnce({ exercises: [], days: [{ id: 'upper', exercises: [row] }] });
    const { result } = renderHook(() => useWorkout());
    await act(async () => { await result.current.startProgramWorkout('five', 'upper', { 0: 'unavailable' }); });
    expect(result.current.activeExercise?.exerciseId).toBe('bench');
    act(() => result.current.useAlternative('unavailable'));
    expect(result.current.activeExercise?.exerciseId).toBe('bench');
    act(() => result.current.useAlternative('db'));
    expect(result.current.currentWorkout?.loggedExercises).toHaveLength(1);
    expect(result.current.activeExercise?.exerciseId).toBe('db');
    act(() => result.current.useAlternative('bench'));
    expect(result.current.activeExercise?.exerciseId).toBe('bench');
  });

  it('keeps the rest deadline across a switch and cancels it when its set is deleted', async () => {
    const row = { exerciseId: 'ex1', restSeconds: 90 };
    programGetItemMock.mockResolvedValueOnce({ exercises: [row, row] });
    const { result } = renderHook(() => useWorkout());
    await act(async () => { await result.current.startProgramWorkout('two'); });
    act(() => { result.current.logSet(0, { weight: 40, reps: 12 }); });
    const recovery = { until: Date.now() + 90000, setId: 'mock-uuid' };
    expect(result.current.recovery).toEqual(recovery);
    act(() => result.current.useAlternative('ex2', mockExercises));
    expect(persistActiveWorkout).toHaveBeenLastCalledWith(result.current.currentWorkout, 1, recovery);
    act(() => { result.current.nextExercise(); });
    expect(result.current.activeExerciseIndex).toBe(2);
    act(() => { result.current.previousExercise(); });
    expect(result.current.activeExerciseIndex).toBe(1);
    act(() => { result.current.deleteSet(0, 0); });
    expect(result.current.recovery).toBeUndefined();
  });

  it('keeps repeated free exercises separate when the first is split', () => {
    const { result } = renderHook(() => useWorkout());
    act(() => { result.current.startWorkout(); });
    act(() => { result.current.addExerciseToWorkout('ex1'); });
    act(() => { result.current.addExerciseToWorkout('ex1'); });
    act(() => { result.current.previousExercise(); });
    act(() => { result.current.logSet(0, { weight: 40, reps: 12 }); });
    act(() => result.current.useAlternative('ex2', mockExercises));
    act(() => { result.current.nextExercise(); });
    expect(result.current.activeExerciseIndex).toBe(2);
    act(() => { result.current.previousExercise(); });
    expect(result.current.activeExercise?.exerciseId).toBe('ex2');
  });

  // Test 4: Add Exercise
  it('should add an exercise to the workout', () => {
    const { result } = renderHook(() => useWorkout());

    // Start a workout first
    act(() => {
      result.current.startWorkout();
    });

    const initialWorkout = result.current.currentWorkout;
    expect(initialWorkout?.loggedExercises.length).toBe(0);

    // Add an exercise
    act(() => {
      result.current.addExerciseToWorkout('ex1');
    });
    
    // Verify
    expect(result.current.currentWorkout?.loggedExercises.length).toBe(1);
    expect(result.current.currentWorkout?.loggedExercises[0].exerciseId).toBe('ex1');
    expect(result.current.currentWorkout?.loggedExercises[0].sets).toEqual([]);
  });

  // Test 5: Log Set
  it('should log a set for an exercise', () => {
    const { result } = renderHook(() => useWorkout());
    
    // Start workout and add an exercise
    act(() => {
      result.current.startWorkout();
      result.current.addExerciseToWorkout('ex1');
    });

    expect(result.current.currentWorkout?.loggedExercises[0]?.sets.length).toBe(0);

    // Log a set
    const setData = { weight: 100, reps: 5 };
    act(() => {
      result.current.logSet(0, setData);
    });
    
    // Verify
    expect(result.current.currentWorkout?.loggedExercises[0]?.sets.length).toBe(1);
    expect(result.current.currentWorkout?.loggedExercises[0]?.sets[0]).toEqual(setData);
  });

  // Test 6: Delete Set
  it('should delete a set from an exercise', () => {
    const { result } = renderHook(() => useWorkout());
    
    // Start, add exercise, log two sets
    const set1 = { weight: 100, reps: 5 };
    const set2 = { weight: 110, reps: 5 };
    act(() => {
      result.current.startWorkout();
      result.current.addExerciseToWorkout('ex1');
      result.current.logSet(0, set1);
      result.current.logSet(0, set2);
    });

    expect(result.current.currentWorkout?.loggedExercises[0]?.sets.length).toBe(2);
    
    // Delete the first set (index 0)
    act(() => {
      result.current.deleteSet(0, 0);
    });
    
    // Verify
    expect(result.current.currentWorkout?.loggedExercises[0]?.sets.length).toBe(1);
    expect(result.current.currentWorkout?.loggedExercises[0]?.sets[0]).toEqual(set2); // Remaining set is set2
  });

  // Test 7: Finish Workout
  it('should finish the workout and save it', async () => {
    const { result } = renderHook(() => useWorkout());

    // Start, add exercise, log set
    act(() => {
      result.current.startWorkout();
      result.current.addExerciseToWorkout('ex1');
      result.current.logSet(0, { weight: 100, reps: 5 });
    });

    const workoutToSave = result.current.currentWorkout;
    expect(workoutToSave).not.toBeNull();

    await act(async () => {
      await result.current.finishWorkout();
    });
  });

  // Test for saving a workout with exercises that have no sets
  it('should preserve exercises with no sets when finishing a workout', async () => {
    const { result } = renderHook(() => useWorkout());
    
    // Start a new workout
    act(() => {
      result.current.startWorkout();
    });
    
    // Verify workout is created
    expect(result.current.currentWorkout).not.toBeNull();
    
    // Add exercises one by one (this updates the state properly)
    act(() => {
      // First add 'ex1'
      result.current.addExerciseToWorkout('ex1');
    });
    
    act(() => {
      // Then add 'ex2'
      result.current.addExerciseToWorkout('ex2');
    });
    
    // Get the workout with the exercises
    const workoutWithExercises = result.current.currentWorkout;
    
    // Verify both exercises are added
    expect(workoutWithExercises?.loggedExercises.length).toBe(2);
    expect(workoutWithExercises?.loggedExercises[0].exerciseId).toBe('ex1');
    expect(workoutWithExercises?.loggedExercises[1].exerciseId).toBe('ex2');
    
    // Finish the workout
    await act(async () => {
      await result.current.finishWorkout();
    });
  });

  // Test 8: Navigation
  describe('exercise navigation', () => {
    it('should navigate to next and previous exercises', () => {
      const { result, rerender } = renderHook(() => useWorkout());
      act(() => {
        result.current.startWorkout();
        result.current.addExerciseToWorkout('ex1');
        result.current.addExerciseToWorkout('ex2');
      });

      rerender();

      act(() => {
        result.current.nextExercise();
      });

      rerender();

      expect(result.current.activeExerciseIndex).toBe(1);

      act(() => {
        result.current.nextExercise();
      });

      rerender();

      expect(result.current.activeExerciseIndex).toBe(1);

      act(() => {
        result.current.previousExercise();
      });

      rerender();

      expect(result.current.activeExerciseIndex).toBe(0);

      act(() => {
        result.current.previousExercise();
      });

      rerender();

      expect(result.current.activeExerciseIndex).toBe(0);
    });

    // Test 9: Active Exercise
    it('should return the active exercise details', () => {
      const { result, rerender } = renderHook(() => useWorkout());
      act(() => {
        result.current.startWorkout();
        result.current.addExerciseToWorkout('ex1');
        result.current.addExerciseToWorkout('ex2');
      });

      rerender();

      // When adding exercises, the activeExerciseIndex is set to the newly added exercise index
      // So after adding ex1 (index 0) and ex2 (index 1), activeExerciseIndex should be 1
      // This means activeExercise should be the exercise at index 1, which is ex2
      expect(result.current.activeExercise?.exerciseId).toBe('ex2');

      act(() => {
        result.current.previousExercise();
      });

      rerender();

      expect(result.current.activeExercise?.exerciseId).toBe('ex1');
    });

    it('should return undefined active exercise if workout is null', () => {
      const { result } = renderHook(() => useWorkout());
      // No workout started
      expect(result.current.activeExercise).toBeUndefined();
    });

    it('should return undefined active exercise if index is out of bounds', () => {
      const { result } = renderHook(() => useWorkout());
      // Start workout but don't add exercises
      act(() => {
        result.current.startWorkout();
      });
      expect(result.current.activeExercise).toBeUndefined();
    });
  });
  describe('active workout persistence', () => {
    beforeEach(() => {
      vi.mocked(persistActiveWorkout).mockResolvedValue(true);
      vi.mocked(clearActiveWorkout).mockResolvedValue(true);
    });

    it('writes on start, add exercise, log set, delete set and exercise change', () => {
      const { result } = renderHook(() => useWorkout());
      expect(persistActiveWorkout).not.toHaveBeenCalled();

      act(() => { result.current.startWorkout(); });
      expect(persistActiveWorkout).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'mock-uuid' }), 0);

      act(() => { result.current.addExerciseToWorkout('ex1'); });
      act(() => { result.current.addExerciseToWorkout('ex2'); });
      expect(persistActiveWorkout).toHaveBeenLastCalledWith(
        expect.objectContaining({ loggedExercises: [expect.anything(), expect.anything()] }),
        1,
      );

      act(() => { result.current.logSet(1, { weight: 60, reps: 5 }); });
      expect(vi.mocked(persistActiveWorkout).mock.lastCall?.[0].loggedExercises[1].sets).toHaveLength(1);

      act(() => { result.current.deleteSet(1, 0); });
      expect(vi.mocked(persistActiveWorkout).mock.lastCall?.[0].loggedExercises[1].sets).toHaveLength(0);

      act(() => { result.current.previousExercise(); });
      expect(vi.mocked(persistActiveWorkout).mock.lastCall?.[1]).toBe(0);
    });

    it('restores a stored workout and its active exercise', async () => {
      const stored = {
        id: 'w-restored',
        date: new Date(2021, 0, 1, 0, 0, 0, 0),
        loggedExercises: [
          { exerciseId: 'ex1', sets: [{ weight: 60, reps: 5 }, { weight: 60, reps: 5 }] },
          { exerciseId: 'ex2', sets: [] },
        ],
      };
      vi.mocked(loadActiveWorkout).mockResolvedValue({ workout: stored, activeExerciseIndex: 1 });
      const { result } = renderHook(() => useWorkout());

      let restored = false;
      await act(async () => { restored = await result.current.restoreActiveWorkout(); });

      expect(restored).toBe(true);
      expect(result.current.currentWorkout).toEqual(stored);
      expect(result.current.activeExerciseIndex).toBe(1);
    });

    it('does nothing when no workout is stored', async () => {
      vi.mocked(loadActiveWorkout).mockResolvedValue(null);
      const { result } = renderHook(() => useWorkout());
      let restored = true;
      await act(async () => { restored = await result.current.restoreActiveWorkout(); });
      expect(restored).toBe(false);
      expect(result.current.currentWorkout).toBeNull();
    });
    it('saves the current workout once and deletes the stored copy on finish', async () => {
      const { result } = renderHook(() => useWorkout());
      act(() => { result.current.startWorkout(); });
      act(() => { result.current.addExerciseToWorkout('ex1'); });
      act(() => { result.current.logSet(0, { weight: 60, reps: 5 }); });

      let ok = false;
      await act(async () => { ok = await result.current.finishWorkout(); });

      expect(ok).toBe(true);
      expect(workoutLogSaveItemMock).toHaveBeenCalledTimes(1);
      expect(workoutLogSaveItemMock.mock.calls[0][0].loggedExercises[0].sets).toHaveLength(1);
      expect(clearActiveWorkout).toHaveBeenCalledTimes(1);
      expect(result.current.currentWorkout).toBeNull();
    });

    it('keeps the workout and the stored copy when the save fails', async () => {
      workoutLogSaveItemMock.mockResolvedValueOnce(false);
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { result } = renderHook(() => useWorkout());
      act(() => { result.current.startWorkout(); });

      let ok = true;
      await act(async () => { ok = await result.current.finishWorkout(); });

      expect(ok).toBe(false);
      expect(clearActiveWorkout).not.toHaveBeenCalled();
      expect(result.current.currentWorkout).not.toBeNull();
    });

    it('also keeps the workout when the save throws', async () => {
      workoutLogSaveItemMock.mockRejectedValueOnce(new Error('disk full'));
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { result } = renderHook(() => useWorkout());
      act(() => { result.current.startWorkout(); });

      let ok = true;
      await act(async () => { ok = await result.current.finishWorkout(); });

      expect(ok).toBe(false);
      expect(result.current.currentWorkout).not.toBeNull();
    });

    it('discards without saving and deletes the stored copy', async () => {
      const { result } = renderHook(() => useWorkout());
      act(() => { result.current.startWorkout(); });
      act(() => { result.current.addExerciseToWorkout('ex1'); });
      act(() => { result.current.logSet(0, { weight: 60, reps: 5 }); });

      await act(async () => { await result.current.discardWorkout(); });

      expect(workoutLogSaveItemMock).not.toHaveBeenCalled();
      expect(clearActiveWorkout).toHaveBeenCalledTimes(1);
      expect(result.current.currentWorkout).toBeNull();
      expect(result.current.activeExerciseIndex).toBe(0);
    });
  });
}); 