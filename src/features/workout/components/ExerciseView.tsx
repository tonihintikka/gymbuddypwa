import { GuideButton } from '../../exercise/guides/GuideButton';
import { useState } from 'react';
import { Exercise, LoggedExercise, ProgramExercise } from '../../../types/models';
import { SetInputForm } from './SetInputForm';
import { LoggedSetsList } from './LoggedSetsList';
import { useExerciseHistory } from '../hooks/useExerciseHistory';
import { LastSessionRow } from './LastSessionRow';
import { formatKg } from '../rir';
import { setFormDefaults } from '../setFormDefaults';

interface ExerciseViewProps {
  waitingForSave?: boolean;
  exercise: Exercise;
  loggedExercise: LoggedExercise;
  programExercise?: ProgramExercise;
  rowSetCount?: number;
  onLogSet: (
    weight: number,
    reps: number,
    isFailure?: boolean,
    isPaused?: boolean,
    isSlowEccentric?: boolean,
    rir?: number,
  ) => void;
  onDeleteSet?: (index: number) => void;
}

export const ExerciseView = ({
  waitingForSave,
  exercise,
  loggedExercise,
  rowSetCount,
  programExercise,
  onLogSet,
  onDeleteSet
}: ExerciseViewProps) => {
  const loggedCount = rowSetCount ?? loggedExercise.sets.length;
  const setsDone = !!programExercise?.targetSets && loggedCount >= programExercise.targetSets;
  const { lastSession, recommendation } = useExerciseHistory(exercise.id, programExercise?.targetRir);
  // Tapping a set in the "Last time" row fills weight and reps. The nonce makes the same tap work twice.
  const [pickedSet, setPickedSet] = useState<{ weight: number; reps: number; nonce: number } | null>(null);
  const [weightPresetNonce, setWeightPresetNonce] = useState(0);
  // Read once per mount. The parent gives ExerciseView a key per exercise, so this is the
  // state of the exercise when it was opened (for example weight 60 after going Back to it).
  const [defaults] = useState(() => setFormDefaults(loggedExercise.sets, programExercise?.targetReps));

  return (
    <div className="exercise-view">
      <div className="exercise-header">
        <h3>{exercise.name}</h3>
        <GuideButton exercise={exercise} />
        {programExercise && (
          <div className="exercise-targets">
            {programExercise.targetSets && (
              <span className={`target-sets${setsDone ? ' target-sets-done' : ''}`}>
                {setsDone && <span aria-hidden="true">✓ </span>}
                {loggedCount} of {programExercise.targetSets} {programExercise.targetSets === 1 ? 'set' : 'sets'}
                {setsDone && <span className="visually-hidden"> (done)</span>}
              </span>
            )}
            {programExercise.targetReps && (
              <span className="target-reps">
                {programExercise.targetReps} reps
              </span>
            )}
            {programExercise.targetRir != null && (
              <span className="target-rir">
                RIR {programExercise.targetRir}
              </span>
            )}
          </div>
        )}
        {programExercise?.notes && (
          <p className="exercise-notes">{programExercise.notes}</p>
        )}
      </div>

      {lastSession && (
        <LastSessionRow
          session={lastSession}
          onPickSet={set => setPickedSet(prev => ({ weight: set.weight, reps: set.reps, nonce: (prev?.nonce ?? 0) + 1 }))}
        />
      )}

      {recommendation && (
        <div className="set-recommendation" role="status">
          <p>{recommendation.message}</p>
          <button
            type="button"
            className="use-suggested-weight-btn secondary"
            onClick={() => setWeightPresetNonce(nonce => nonce + 1)}
          >
            Use {formatKg(recommendation.suggestedWeight)} kg
          </button>
        </div>
      )}

      <SetInputForm
        waitingForSave={waitingForSave}
        onLogSet={onLogSet}
        programExercise={programExercise}
        weightPreset={recommendation?.suggestedWeight}
        weightPresetNonce={weightPresetNonce}
        initialWeight={defaults.weight}
        initialReps={defaults.reps}
        pickedSet={pickedSet}
        setNumber={loggedCount + 1}
      />

      <LoggedSetsList
        sets={loggedExercise.sets}
        onDeleteSet={onDeleteSet}
      />
    </div>
  );
};
