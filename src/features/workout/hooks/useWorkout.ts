import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { WorkoutLog, LoggedExercise, SetLog, Program } from '../../../types/models';
import { STORES } from '../../../services/db';
import { clearActiveWorkout, loadActiveWorkout, persistActiveWorkout } from '../activeWorkoutStore';

export function useWorkout() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutLog | null>(null);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState<number>(0);

  const { saveItem: saveWorkoutLog } = useIndexedDB<WorkoutLog>(STORES.WORKOUT_LOGS);
  const { getItem: getProgram } = useIndexedDB<Program>(STORES.PROGRAMS);

  // Every change to the workout or the active exercise is written, so a reload resumes it.
  useEffect(() => {
    if (!currentWorkout) return;
    void persistActiveWorkout(currentWorkout, activeExerciseIndex);
  }, [currentWorkout, activeExerciseIndex]);

  /** Called once at app start, after the database is open. Returns true when a workout was restored. */
  const restoreActiveWorkout = useCallback(async () => {
    try {
      const restored = await loadActiveWorkout();
      if (!restored) return false;
      setCurrentWorkout(restored.workout);
      setActiveExerciseIndex(restored.activeExerciseIndex);
      return true;
    } catch (error) {
      console.error('Could not restore the active workout:', error);
      return false;
    }
  }, []);

  const startWorkout = useCallback((programId?: string, dayId?: string) => {
    const newWorkout: WorkoutLog = {
      id: uuidv4(),
      date: new Date(),
      loggedExercises: [],
      programId,
      dayId,
    };
    setCurrentWorkout(newWorkout);
    setActiveExerciseIndex(0);
    return newWorkout;
  }, []);

  const startProgramWorkout = useCallback(async (programId: string, dayId?: string) => {
    const program = await getProgram(programId);
    if (!program) {
      console.error("Program not found with ID:", programId);
      return null;
    }

    let exercisesToLog = program.exercises;

    // If program has days and a dayId is provided, use that day's exercises
    if (program.days && program.days.length > 0) {
      if (dayId) {
        const day = program.days.find(d => d.id === dayId);
        if (day) {
          exercisesToLog = day.exercises;
        } else {
          console.warn("Day not found, falling back to first day");
          exercisesToLog = program.days[0].exercises;
        }
      } else {
        // No day selected — default to first day
        exercisesToLog = program.days[0].exercises;
      }
    }

    const newWorkout = startWorkout(programId, dayId);
    const loggedExercises: LoggedExercise[] = exercisesToLog.map(exercise => ({
      exerciseId: exercise.exerciseId,
      sets: [],
    }));

    setCurrentWorkout({
      ...newWorkout,
      loggedExercises,
    });
    return newWorkout;
  }, [getProgram, startWorkout]);

  const addExerciseToWorkout = useCallback((exerciseId: string) => {
    setCurrentWorkout(prev => {
      if (!prev) return null;
      const newLoggedExercise: LoggedExercise = {
        exerciseId,
        sets: [],
      };
      setActiveExerciseIndex(prev.loggedExercises.length);
      return {
        ...prev,
        loggedExercises: [...prev.loggedExercises, newLoggedExercise],
      };
    });
    return true;
  }, []);

  const logSet = useCallback((exerciseIndex: number, setLog: SetLog) => {
    setCurrentWorkout(prev => {
      if (!prev) return null;
      const updatedExercises = [...prev.loggedExercises];
      updatedExercises[exerciseIndex] = {
        ...updatedExercises[exerciseIndex],
        sets: [...updatedExercises[exerciseIndex].sets, setLog],
      };
      return { ...prev, loggedExercises: updatedExercises };
    });
    return true;
  }, []);

  const deleteSet = useCallback((exerciseIndex: number, setIndex: number) => {
    setCurrentWorkout(prev => {
      if (!prev) return null;
      const updatedExercises = [...prev.loggedExercises];
      const updatedSets = [...updatedExercises[exerciseIndex].sets];
      updatedSets.splice(setIndex, 1);
      updatedExercises[exerciseIndex] = {
        ...updatedExercises[exerciseIndex],
        sets: updatedSets,
      };
      return { ...prev, loggedExercises: updatedExercises };
    });
    return true;
  }, []);

  const finishWorkout = useCallback(async () => {
    let workoutToSave: WorkoutLog | null = null;
    setCurrentWorkout(prev => {
      workoutToSave = prev;
      return null;
    });

    if (!workoutToSave) return false;
    try {
      // useIndexedDB.saveItem reports failure by returning false, not by throwing.
      const saved = await saveWorkoutLog(workoutToSave);
      if (!saved) throw new Error('Workout was not saved');
      await clearActiveWorkout();
      setActiveExerciseIndex(0);
      return true;
    } catch (error) {
      console.error('Error saving workout:', error);
      setCurrentWorkout(workoutToSave);
      return false;
    }
  }, [saveWorkoutLog]);

  const nextExercise = useCallback(() => {
    setActiveExerciseIndex(prev => {
      let nextIndex = prev + 1;
      if (currentWorkout && nextIndex >= currentWorkout.loggedExercises.length) {
        nextIndex = currentWorkout.loggedExercises.length - 1;
      }
      return nextIndex;
    });
    return true;
  }, [currentWorkout]);

  const previousExercise = useCallback(() => {
    setActiveExerciseIndex(prev => {
      const nextIndex = prev - 1;
      if (nextIndex < 0) {
        return 0;
      }
      return nextIndex;
    });
    return true;
  }, []);

  return {
    currentWorkout,
    activeExerciseIndex,
    activeExercise: currentWorkout?.loggedExercises[activeExerciseIndex],
    restoreActiveWorkout,
    startWorkout,
    startProgramWorkout,
    addExerciseToWorkout,
    logSet,
    deleteSet,
    finishWorkout,
    nextExercise,
    previousExercise,
  };
}
