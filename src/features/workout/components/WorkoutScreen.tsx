import { fi } from '../workoutText';
import { useState, useEffect, useMemo } from 'react';
import { useWorkoutContext } from '../context/useWorkoutContext';
import { usePrograms } from '../../program/hooks/usePrograms';
import { useExercises } from '../../exercise/hooks/useExercises';
import { ProgramScreen } from '../../program/components/ProgramScreen';
import { ExerciseScreen } from '../../exercise/components/ExerciseScreen';
import { WorkoutStartScreen } from './WorkoutStartScreen';
import { ActiveWorkoutScreen } from './ActiveWorkoutScreen';
import { WorkoutSummary } from './WorkoutSummary';
import { FinishWorkoutDialog } from './FinishWorkoutDialog';
import { AddExerciseToWorkoutDialog } from './AddExerciseToWorkoutDialog';
import { SaveWorkoutAsProgramDialog } from './SaveWorkoutAsProgramDialog';
import { findActiveProgram } from '../activeProgram';
import { SetLog, WorkoutLog, LoggedExercise } from '../../../types/models';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { formatElapsed } from '../../../utils/dateFormatters';
import { STORES } from '../../../services/db';
import { holdUpdates, releaseUpdates } from '../../../pwaUpdate';

export const WorkoutScreen = () => {
  const {
    currentWorkout,
    recovery, drafts, skipRecovery,
    checkpointStatus,
    retryCheckpoint,
    activeExerciseIndex,
    startWorkout,
    startProgramWorkout,
    addExerciseToWorkout,
    useAlternative: switchExercise,
    logSet,
    deleteSet,
    nextExercise,
    previousExercise,
    finishWorkout,
    discardWorkout,
  } = useWorkoutContext();

  const { programs, loading: programsLoading, createProgram, addExerciseToProgram, editDay, reload: reloadPrograms } = usePrograms();
  const { exercises, loading: exercisesLoading, reload: reloadExercises } = useExercises();
  const { items: workoutLogs, loading: logsLoading, loadItems: reloadLogs } = useIndexedDB<WorkoutLog>(STORES.WORKOUT_LOGS);

  // Programs and Exercises open from the start screen, inside this tab. Not persisted.
  const [manageView, setManageView] = useState<'programs' | 'exercises' | null>(null);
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
  const workoutProgramId = sourceWorkout?.programId ?? null;
  const isEmptyWorkout = !!sourceWorkout && !sourceWorkout.programId;

  const programObject = workoutProgramId ? programs.find(p => p.id === workoutProgramId) : null;

  // Derived from the saved workouts each time the start screen shows. Nothing is stored.
  const activeProgram = useMemo(() => findActiveProgram(workoutLogs, programs), [workoutLogs, programs]);

  // The summary and the save-as-program offer are lost on reload, so no update until they are closed.
  useEffect(() => {
    if (!workoutComplete) return;
    holdUpdates('workout-summary');
    return () => releaseUpdates('workout-summary');
  }, [workoutComplete]);

  useEffect(() => {
    if (!currentWorkout && !workoutComplete) {
      reloadPrograms();
      reloadExercises();
      reloadLogs();
    }
  }, [currentWorkout, workoutComplete, reloadPrograms, reloadExercises, reloadLogs]);

  const closeManageView = () => {
    setManageView(null);
    // Edits were made through other hook instances. Reload so the start screen and previews show them.
    reloadPrograms();
    reloadExercises();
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
    restSeconds?: number,
  ) => {
    const setLog: SetLog = { weight, reps, isFailure, isPaused, isSlowEccentric };
    if (rir != null && Number.isFinite(rir)) {
      setLog.rir = rir;
    }
    logSet(exerciseIndex, setLog, restSeconds);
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
    const duration = formatElapsed(currentWorkout.date);

    setIsSaving(true);
    setSaveError(null);
    // Hold before saving. finishWorkout clears the workout, which releases App's
    // 'active-workout' hold one render before the summary effect above takes over.
    // Without this, a waiting update reloads the page and the summary never shows.
    holdUpdates('workout-summary');
    const saved = await finishWorkout();
    setIsSaving(false);
    if (!saved) {
      releaseUpdates('workout-summary');
      // Stay on the active screen. The workout and the stored copy are untouched.
      setSaveError(fi ? 'Tallennus epäonnistui. Sarjat ovat tallella. Yritä uudelleen.' : 'Could not save. Your sets are still here. Try again.');
      return;
    }
    setWorkoutDuration(duration);
    setCompletedWorkout({ ...currentWorkout });
    setIsFinishDialogOpen(false);
    setWorkoutComplete(true);
    // The saved workout may change the active program. Have it ready before the summary closes.
    reloadLogs();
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
    reloadPrograms();
  };

  const handleSaveAsProgram = async (programName: string, loggedExercises: LoggedExercise[]) => {
    try {
      const newProgram = await createProgram(programName);
      if (newProgram) {
        for (const loggedExercise of loggedExercises) {
          await addExerciseToProgram(newProgram.id, loggedExercise.exerciseId, loggedExercise.sets.length, loggedExercise.sets[0]?.reps.toString());
        }
        await reloadPrograms();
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
        {checkpointStatus === 'failed' && <p role="alert" className="training-error">
          {fi ? 'Tallennus epäonnistui. Pidä treeni auki.' : 'This workout has unsaved changes. Keep it open.'}
          <button onClick={retryCheckpoint}>{fi ? 'Yritä uudelleen' : 'Retry save'}</button>
        </p>}
        <ActiveWorkoutScreen
          waitingForSave={checkpointStatus === 'saving' || checkpointStatus === 'failed'}
          workout={currentWorkout}
          exercises={exercises}
          program={programObject}
          activeExerciseIndex={activeExerciseIndex}
          onUseAlternative={id => switchExercise(id, exercises)}
          drafts={drafts?.current}
          recovery={recovery}
          onSkipRecovery={skipRecovery}
          onLogSet={handleLogSet}
          onDeleteSet={handleDeleteSet}
          onNextExercise={nextExercise}
          onPreviousExercise={previousExercise}
          onAddExercise={() => setIsAddExerciseDialogOpen(true)}
          onFinishWorkout={() => setIsFinishDialogOpen(true)}
        />
        <FinishWorkoutDialog
          programName={programObject?.name}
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

  if (manageView) {
    return (
      <div className="manage-view">
        <div className="manage-header">
          <button type="button" className="text-link manage-back" onClick={closeManageView}>
            {fi && manageView === 'exercises' ? '← Takaisin' : '← Back'}
          </button>
        </div>
        {manageView === 'programs' ? <ProgramScreen /> : <ExerciseScreen />}
      </div>
    );
  }

  return (
    <WorkoutStartScreen
      programs={programs}
      activeProgram={activeProgram}
      exercises={exercises}
      loading={programsLoading || logsLoading || exercisesLoading}
      onEditDay={editDay}
      onStartProgram={startProgramWorkout}
      onStartEmpty={handleStartEmpty}
      onManagePrograms={() => setManageView('programs')}
      onManageExercises={() => setManageView('exercises')}
    />
  );
};
