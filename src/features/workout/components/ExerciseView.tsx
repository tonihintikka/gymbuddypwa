import { fi } from '../workoutText';
import { useState } from 'react';
import { Exercise, LoggedExercise, ProgramExercise, SetLog } from '../../../types/models';
import { SetInputForm, SetDraft } from './SetInputForm';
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
  rowSets?: { name: string; set: SetLog }[];
  drafts?: Map<string, SetDraft>;
  draftKey?: string;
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
  rowSetCount, rowSets, drafts, draftKey,
  programExercise,
  onLogSet,
  onDeleteSet
}: ExerciseViewProps) => {
  const loggedCount = rowSetCount ?? loggedExercise.sets.length;
  const { lastSession, recommendation } = useExerciseHistory(exercise.id, programExercise?.targetRir);
  // Tapping a set in the "Last time" row fills weight and reps. The nonce makes the same tap work twice.
  const [pickedSet, setPickedSet] = useState<{ weight: number; reps: number; nonce: number } | null>(null);
  const [weightPresetNonce, setWeightPresetNonce] = useState(0);
  // Read once per mount. The parent gives ExerciseView a key per exercise, so this is the
  // state of the exercise when it was opened (for example weight 60 after going Back to it).
  const [defaults] = useState(() => setFormDefaults(loggedExercise.sets, programExercise?.targetReps));

  return (
    <div className="exercise-view">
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
            {fi ? 'Käytä' : 'Use'} {fi ? recommendation.suggestedWeight.toLocaleString('fi-FI') : formatKg(recommendation.suggestedWeight)} kg
          </button>
        </div>
      )}

      <SetInputForm
        drafts={drafts} draftKey={draftKey}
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
        sets={rowSets?.map(item => item.set) ?? loggedExercise.sets}
        names={rowSets?.map(item => item.name)}
        onDeleteSet={onDeleteSet}
      />
    </div>
  );
};
