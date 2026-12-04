import { useState, useEffect } from 'react';
import { WorkoutLog, Program, Exercise } from '../../../types/models';
import { AlternativePicker } from './AlternativePicker';
import { ExerciseView } from './ExerciseView';
import { resolveProgramExercise } from '../resolveProgramExercise';
import { formatElapsed } from '../../../utils/dateFormatters';

interface ActiveWorkoutScreenProps {
  waitingForSave?: boolean;
  workout: WorkoutLog;
  program?: Program | null;
  exercises: Exercise[];
  activeExerciseIndex: number;
  onLogSet: (
    exerciseIndex: number,
    weight: number,
    reps: number,
    isFailure?: boolean,
    isPaused?: boolean,
    isSlowEccentric?: boolean,
    rir?: number,
  ) => void;
  onDeleteSet: (exerciseIndex: number, setIndex: number) => void;
  onUseAlternative?: (id: string) => void;
  onNextExercise: () => void;
  onPreviousExercise: () => void;
  onAddExercise: () => void;
  onFinishWorkout: () => void;
}

export const ActiveWorkoutScreen = ({
  waitingForSave,
  workout,
  program,
  exercises,
  activeExerciseIndex,
  onLogSet,
  onDeleteSet,
  onNextExercise,
  onPreviousExercise,
  onAddExercise,
  onUseAlternative,
  onFinishWorkout
}: ActiveWorkoutScreenProps) => {
  // Elapsed time runs from the workout's own start time, so it survives tab switches and reloads.
  const startTime = workout.date;
  const [elapsedTime, setElapsedTime] = useState<string>(() => formatElapsed(startTime));

  useEffect(() => {
    const tick = () => setElapsedTime(formatElapsed(startTime));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  // Get current exercise
  const currentLoggedExercise = workout.loggedExercises[activeExerciseIndex];

  if (!currentLoggedExercise) {
    return (
      <div className="no-exercises-message">
        <p>No exercises in this workout yet.</p>
        <button onClick={onAddExercise}>Add Exercise</button>
      </div>
    );
  }

  const currentExercise = exercises.find(e => e.id === currentLoggedExercise.exerciseId) ?? {
    id: currentLoggedExercise.exerciseId,
    name: 'Unknown exercise',
    isCustom: true,
  };

  // Day programs store targets on the day. The flat list is often empty.
  const row = currentLoggedExercise.programRow;
  const programExercise = row?.exercise ?? resolveProgramExercise(
    program,
    workout.dayId,
    activeExerciseIndex,
    currentLoggedExercise.exerciseId,
  );

  // Resolve day name if workout was started from a specific day
  const dayName = workout.dayId && program?.days
    ? program.days.find(d => d.id === workout.dayId)?.name
    : null;

  // Handle logging a set for the current exercise
  const handleLogSet = (
    weight: number,
    reps: number,
    isFailure?: boolean,
    isPaused?: boolean,
    isSlowEccentric?: boolean,
    rir?: number,
  ) => {
    onLogSet(activeExerciseIndex, weight, reps, isFailure, isPaused, isSlowEccentric, rir);
  };

  // Handle deleting a set from the current exercise
  const handleDeleteSet = (setIndex: number) => {
    onDeleteSet(activeExerciseIndex, setIndex);
  };

  const headerTitle = dayName
    ? `${program?.name || 'Workout'} – ${dayName}`
    : (program?.name || 'Workout');

  return (
    <div className="active-workout-screen">
      <div className="workout-header">
        <div className="workout-info">
          <h2>{headerTitle}</h2>
          <div className="workout-time">
            <span className="time-label">Time:</span>
            <span className="time-value">{elapsedTime}</span>
          </div>
        </div>

        <button
          className="finish-workout-btn"
          onClick={onFinishWorkout}
        >
          Finish Workout
        </button>
      </div>

      <div className="exercise-navigation">
        <button
          className="prev-exercise-btn"
          onClick={onPreviousExercise}
          disabled={activeExerciseIndex === 0}
        >
          Previous
        </button>
        <div className="exercise-position">
          {activeExerciseIndex + 1} / {workout.loggedExercises.length}
        </div>
        <button
          className="next-exercise-btn"
          onClick={onNextExercise}
          disabled={activeExerciseIndex === workout.loggedExercises.length - 1}
        >
          Next
        </button>
      </div>

      {row && onUseAlternative && (
        <AlternativePicker key={`alternatives:${activeExerciseIndex}:${currentExercise.id}`} entry={row.exercise}
          currentId={currentExercise.id} catalog={exercises} onSelect={onUseAlternative} />
      )}
      <ExerciseView
        waitingForSave={waitingForSave}
        // Index plus id: the same exercise can appear twice. A new key gives the set form fresh state.
        key={`${activeExerciseIndex}:${currentLoggedExercise.exerciseId}`}
        exercise={currentExercise}
        loggedExercise={currentLoggedExercise}
        programExercise={programExercise}
        rowSetCount={row && workout.loggedExercises.reduce((count, item) =>
          item.programRow?.index === row.index ? count + item.sets.length : count, 0)}
        onLogSet={handleLogSet}
        onDeleteSet={handleDeleteSet}
      />

      <div className="workout-actions">
        <button
          className="add-exercise-btn"
          onClick={onAddExercise}
        >
          Add Exercise
        </button>
      </div>
    </div>
  );
};
