import { useState, useEffect } from 'react';
import { useWorkoutContext } from '../context/WorkoutContext';
import { usePrograms } from '../../program/hooks/usePrograms';
import { useExercises } from '../../exercise/hooks/useExercises';
import { WorkoutStartScreen } from './WorkoutStartScreen';
import { ActiveWorkoutScreen } from './ActiveWorkoutScreen';
import { WorkoutSummary } from './WorkoutSummary';
import { FinishWorkoutDialog } from './FinishWorkoutDialog';
import { AddExerciseToWorkoutDialog } from './AddExerciseToWorkoutDialog';
import { SaveWorkoutAsProgramDialog } from './SaveWorkoutAsProgramDialog';
import { SetLog, WorkoutLog, LoggedExercise } from '../../../types/models';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { STORES } from '../../../services/db';
import { holdUpdates, releaseUpdates } from '../../../pwaUpdate';

export const WorkoutScreen = () => {
  const {
    currentWorkout,
    activeExerciseIndex,
    startWorkout,
    startProgramWorkout,
    addExerciseToWorkout,
    logSet,
    deleteSet,
    nextExercise,
    previousExercise,
    finishWorkout,
    discardWorkout,
  } = useWorkoutContext();

  const { programs, createProgram, addExerciseToProgram } = usePrograms();
  const { exercises } = useExercises();
  const { loadItems: refreshPrograms } = useIndexedDB(STORES.PROGRAMS);

  const [workoutComplete, setWorkoutComplete] = useState(false);
  const [workoutDuration, setWorkoutDuration] = useState('00:00:00');
  const [isAddExerciseDialogOpen, setIsAddExerciseDialogOpen] = useState(false);

  const [isFinishDialogOpen, setIsFinishDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [completedWorkout, setCompletedWorkout] = useState<WorkoutLog | null>(null);
  const [isSaveAsProgramDialogOpen, setIsSaveAsProgramDialogOpen] = useState(false);

  // Program and "empty workout" come from the workout itself, so they survive a restore.
  const sourceWorkout = currentWorkout ?? completedWorkout;
  const activeProgram = sourceWorkout?.programId ?? null;
  const isEmptyWorkout = !!sourceWorkout && !sourceWorkout.programId;

  const programObject = activeProgram ? programs.find(p => p.id === activeProgram) : null;

  // The summary and the save-as-program offer are lost on reload, so no update until they are closed.
  useEffect(() => {
    if (!workoutComplete) return;
    holdUpdates('workout-summary');
    return () => releaseUpdates('workout-summary');
  }, [workoutComplete]);

  useEffect(() => {
    if (!currentWorkout && !workoutComplete) {
      refreshPrograms();
    }
  }, [currentWorkout, workoutComplete, refreshPrograms]);

  const handleStartProgram = async (programId: string, dayId?: string) => {
    await startProgramWorkout(programId, dayId);
  };

  const handleStartEmpty = () => {
    startWorkout();
  };

  const handleLogSet = (
    exerciseIndex: number,
    weight: number,
    reps: number,
    isFailure?: boolean,
    isPaused?: boolean,
    isSlowEccentric?: boolean,
    rir?: number,
  ) => {
    const setLog: SetLog = { weight, reps, isFailure, isPaused, isSlowEccentric };
    if (rir != null && Number.isFinite(rir)) {
      setLog.rir = rir;
    }
    logSet(exerciseIndex, setLog);
  };

  const handleDeleteSet = (exerciseIndex: number, setIndex: number) => {
    deleteSet(exerciseIndex, setIndex);
  };

  const handleAddExercise = (exerciseId: string) => {
    addExerciseToWorkout(exerciseId);
  };

  const hasLoggedSets = !!currentWorkout && currentWorkout.loggedExercises.some(entry => entry.sets.length > 0);

  const closeFinishDialog = () => {
    setIsFinishDialogOpen(false);
    setSaveError(null);
  };

  const handleSaveWorkout = async () => {
    if (!currentWorkout || isSaving) return;
    const startTime = new Date(currentWorkout.date);
    const endTime = new Date();
    const diff = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    const duration = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    setIsSaving(true);
    setSaveError(null);
    const saved = await finishWorkout();
    setIsSaving(false);
    if (!saved) {
      // Stay on the active screen. The workout and the stored copy are untouched.
      setSaveError('Could not save. Your sets are still here. Try again.');
      return;
    }
    setWorkoutDuration(duration);
    setCompletedWorkout({ ...currentWorkout });
    setIsFinishDialogOpen(false);
    setWorkoutComplete(true);
  };

  const handleDiscardWorkout = async () => {
    await discardWorkout();
    closeFinishDialog();
  };

  const handleCloseSummary = () => {
    if (isEmptyWorkout && completedWorkout && completedWorkout.loggedExercises.length > 0) {
      setIsSaveAsProgramDialogOpen(true);
    } else {
      resetWorkoutStates();
    }
  };

  const resetWorkoutStates = () => {
    setWorkoutComplete(false);
    setCompletedWorkout(null);
    refreshPrograms();
  };

  const handleSaveAsProgram = async (programName: string, loggedExercises: LoggedExercise[]) => {
    try {
      const newProgram = await createProgram(programName);
      if (newProgram) {
        for (const loggedExercise of loggedExercises) {
          await addExerciseToProgram(newProgram.id, loggedExercise.exerciseId, loggedExercise.sets.length, loggedExercise.sets[0]?.reps.toString());
        }
        await refreshPrograms();
      }
      setIsSaveAsProgramDialogOpen(false);
      resetWorkoutStates();
    } catch (error) {
      console.error('Error saving workout as program:', error);
      setIsSaveAsProgramDialogOpen(false);
    }
  };

  const handleCancelSaveAsProgram = () => {
    setIsSaveAsProgramDialogOpen(false);
    resetWorkoutStates();
  };

  if (currentWorkout && !workoutComplete) {
    return (
      <>
        <ActiveWorkoutScreen
          workout={currentWorkout}
          exercises={exercises}
          program={programObject}
          activeExerciseIndex={activeExerciseIndex}
          onLogSet={handleLogSet}
          onDeleteSet={handleDeleteSet}
          onNextExercise={nextExercise}
          onPreviousExercise={previousExercise}
          onAddExercise={() => setIsAddExerciseDialogOpen(true)}
          onFinishWorkout={() => setIsFinishDialogOpen(true)}
        />
        <FinishWorkoutDialog
          isOpen={isFinishDialogOpen}
          hasSets={hasLoggedSets}
          isSaving={isSaving}
          saveError={saveError}
          onSave={handleSaveWorkout}
          onKeepTraining={closeFinishDialog}
          onDiscard={handleDiscardWorkout}
        />
        <AddExerciseToWorkoutDialog
          isOpen={isAddExerciseDialogOpen}
          exercises={exercises}
          onAddExercise={handleAddExercise}
          onClose={() => setIsAddExerciseDialogOpen(false)}
        />
      </>
    );
  }

  if (workoutComplete) {
    return (
      <>
        <WorkoutSummary
          workout={completedWorkout || (currentWorkout as WorkoutLog)}
          exercises={exercises}
          programName={programObject?.name}
          duration={workoutDuration}
          onClose={handleCloseSummary}
        />
        <SaveWorkoutAsProgramDialog
          isOpen={isSaveAsProgramDialogOpen}
          loggedExercises={completedWorkout?.loggedExercises || []}
          onSave={handleSaveAsProgram}
          onClose={handleCancelSaveAsProgram}
        />
      </>
    );
  }

  return (
    <WorkoutStartScreen
      programs={programs}
      onStartProgram={handleStartProgram}
      onStartEmpty={handleStartEmpty}
    />
  );
};
