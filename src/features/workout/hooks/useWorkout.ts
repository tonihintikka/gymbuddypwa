import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { WorkoutLog, LoggedExercise, SetLog, Program, Exercise } from '../../../types/models';
import { STORES } from '../../../services/db';
import { clearActiveWorkout, loadActiveWorkout, persistActiveWorkout, Recovery } from '../activeWorkoutStore';

import { locateSlot } from '../workoutSlots';
import type { SetDraft } from '../components/SetInputForm';

export function useWorkout() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutLog | null>(null);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState<number>(0);

  const [recovery, setRecovery] = useState<Recovery>();
  const drafts = useRef(new Map<string, SetDraft>());

  const { saveItem: saveWorkoutLog } = useIndexedDB<WorkoutLog>(STORES.WORKOUT_LOGS);
  const { getItem: getProgram } = useIndexedDB<Program>(STORES.PROGRAMS);

  const [checkpoint, setCheckpoint] = useState<{ workout: WorkoutLog; index: number; recovery?: Recovery; saved: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retryCheckpoint = () => setAttempt(value => value + 1);
  const checkpointStatus = checkpoint?.workout === currentWorkout && checkpoint?.index === activeExerciseIndex && checkpoint.recovery === recovery
    ? (checkpoint.saved ? 'saved' : 'failed') : 'saving';

  useEffect(() => {
    if (!currentWorkout) {
      setCheckpoint(null);
      return;
    }
    let current = true;
    const save = recovery
      ? persistActiveWorkout(currentWorkout, activeExerciseIndex, recovery)
      : persistActiveWorkout(currentWorkout, activeExerciseIndex);
    void save.then(saved => {
      if (current) setCheckpoint({ workout: currentWorkout, index: activeExerciseIndex, recovery, saved });
    });
    return () => { current = false; };
  }, [currentWorkout, activeExerciseIndex, recovery, attempt]);

  /** Called once at app start, after the database is open. Returns true when a workout was restored. */
  const restoreActiveWorkout = useCallback(async () => {
    try {
      const restored = await loadActiveWorkout();
      if (!restored) return false;
      let workout = restored.workout;
      if (workout.programId && !workout.loggedExercises.some(entry => entry.programRow || entry.slotId)) {
        const program = await getProgram(workout.programId);
        const day = workout.dayId ? program?.days?.find(candidate => candidate.id === workout.dayId) : program;
        if (day) {
          const loggedExercises = workout.loggedExercises.map((entry, index) => {
            const exercise = day.exercises[index];
            return exercise && exercise.exerciseId === entry.exerciseId
              ? { ...entry, programRow: { index, exercise } } : entry;
          });
          workout = { ...workout, loggedExercises };
        }
      }
      setCurrentWorkout(workout);
      const { slot } = locateSlot(workout.loggedExercises, restored.activeExerciseIndex);
      setActiveExerciseIndex(slot?.current ?? 0);
      setRecovery(restored.recovery);
      return true;
    } catch (error) {
      console.error('Could not restore the active workout:', error);
      return false;
    }
  }, [getProgram]);

  const startWorkout = useCallback((programId?: string, dayId?: string) => {
    const newWorkout: WorkoutLog = {
      id: uuidv4(),
      date: new Date(),
      loggedExercises: [],
      programId,
      dayId,
    };
    drafts.current.clear();
    setRecovery(undefined);
    setCurrentWorkout(newWorkout);
    setActiveExerciseIndex(0);
    return newWorkout;
  }, []);

  const startProgramWorkout = useCallback(async (programId: string, dayId?: string, choices: Record<number, string> = {}) => {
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
    const loggedExercises: LoggedExercise[] = exercisesToLog.map((exercise, index) => {
      const chosenId = choices[index];
      return {
        exerciseId: exercise.alternativeExerciseIds?.includes(chosenId) ? chosenId : exercise.exerciseId,
        sets: [],
        programRow: { index, exercise },
      };
    });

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

  const useAlternative = useCallback((exerciseId: string, catalog?: Exercise[]) => {
    if (!currentWorkout) return;
    const entries = currentWorkout.loggedExercises;
    const current = entries[activeExerciseIndex];
    if (!current || current.exerciseId === exerciseId) return;
    const row = current.programRow?.exercise;
    const allowed = catalog ? catalog.some(item => item.id === exerciseId)
      : row?.exerciseId === exerciseId || row?.alternativeExerciseIds?.includes(exerciseId);
    if (!allowed) return;

    const next = [...entries];
    const group = current.programRow
      ? { programRow: current.programRow }
      : { slotId: current.slotId ?? uuidv4() };
    const replacement = { ...group, exerciseId, sets: [] };
    if (current.sets.length) {
      next[activeExerciseIndex] = { ...current, ...group };
      next.splice(activeExerciseIndex + 1, 0, replacement);
      setActiveExerciseIndex(activeExerciseIndex + 1);
    } else {
      next[activeExerciseIndex] = replacement;
    }
    setCurrentWorkout({ ...currentWorkout, loggedExercises: next });
  }, [activeExerciseIndex, currentWorkout]);

  const logSet = useCallback((exerciseIndex: number, setLog: SetLog, restSeconds?: number) => {
    const seconds = restSeconds ?? currentWorkout?.loggedExercises[exerciseIndex]?.programRow?.exercise.restSeconds;
    const timed = seconds && Number.isFinite(seconds) && seconds > 0;
    const set = timed ? { ...setLog, id: uuidv4() } : setLog;
    setRecovery(timed && set.id ? { setId: set.id, until: Date.now() + seconds * 1000 } : undefined);
    setCurrentWorkout(prev => {
      if (!prev) return null;
      const updatedExercises = [...prev.loggedExercises];
      updatedExercises[exerciseIndex] = {
        ...updatedExercises[exerciseIndex],
        sets: [...updatedExercises[exerciseIndex].sets, set],
      };
      return { ...prev, loggedExercises: updatedExercises };
    });
    return true;
  }, [currentWorkout]);

  const deleteSet = useCallback((exerciseIndex: number, setIndex: number) => {
    const id = currentWorkout?.loggedExercises[exerciseIndex]?.sets[setIndex]?.id;
    if (id) setRecovery(timer => timer?.setId === id ? undefined : timer);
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
  }, [currentWorkout]);

  /** Saves the current workout. Returns false, and keeps the workout, when the save fails. */
  const finishWorkout = useCallback(async () => {
    if (!currentWorkout) return false;
    const workoutToSave = currentWorkout;
    try {
      // useIndexedDB.saveItem reports failure by returning false, not by throwing.
      const saved = await saveWorkoutLog(workoutToSave);
      if (!saved) throw new Error('Workout was not saved');
    } catch (error) {
      console.error('Error saving workout:', error);
      return false;
    }
    // Delete the stored copy first, then clear state in the same tick as the caller's follow-up,
    // so the start screen does not flash between the save and the summary.
    await clearActiveWorkout();
    drafts.current.clear();
    setRecovery(undefined);
    setCurrentWorkout(null);
    setActiveExerciseIndex(0);
    return true;
  }, [currentWorkout, saveWorkoutLog]);

  /** Throws the workout away, including the stored copy. */
  const discardWorkout = useCallback(async () => {
    await clearActiveWorkout();
    drafts.current.clear();
    setRecovery(undefined);
    setCurrentWorkout(null);
    setActiveExerciseIndex(0);
    return true;
  }, []);

  const move = useCallback((offset: number) => {
    setActiveExerciseIndex(index => {
      const { slots, position } = locateSlot(currentWorkout?.loggedExercises ?? [], index);
      return slots[position + offset]?.current ?? index;
    });
    return true;
  }, [currentWorkout]);

  return {
    drafts,
    recovery,
    skipRecovery: () => setRecovery(undefined),
    checkpointStatus,
    retryCheckpoint,
    currentWorkout,
    activeExerciseIndex,
    activeExercise: currentWorkout?.loggedExercises[activeExerciseIndex],
    restoreActiveWorkout,
    startWorkout,
    startProgramWorkout,
    addExerciseToWorkout,
    useAlternative,
    logSet,
    deleteSet,
    finishWorkout,
    discardWorkout,
    nextExercise: () => move(1),
    previousExercise: () => move(-1),
  };
}
