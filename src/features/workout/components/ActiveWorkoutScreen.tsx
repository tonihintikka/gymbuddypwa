import { useState, useLayoutEffect, useRef } from 'react';
import { WorkoutDialog } from './WorkoutDialog';
import { GuideButton } from '../../exercise/guides/GuideButton';
import { hasGuide } from '../../exercise/guides/guide';
import { picture } from '../../exercise/guides/scenes';
import { locateSlot } from '../workoutSlots';
import { dayTitle, exerciseName, fi, workoutNote } from '../workoutText';
import { RestClock, WorkoutClock } from './WorkoutClock';
import type { SetDraft } from './SetInputForm';
import type { Recovery } from '../activeWorkoutStore';
import './Training.css';
import { WorkoutLog, Program, Exercise } from '../../../types/models';
import { ExerciseView } from './ExerciseView';
import { resolveProgramExercise } from '../resolveProgramExercise';

interface ActiveWorkoutScreenProps {
  waitingForSave?: boolean;
  recovery?: Recovery;
  onSkipRecovery?: () => void;
  drafts?: Map<string, SetDraft>;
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
    restSeconds?: number,
  ) => void;
  onDeleteSet: (exerciseIndex: number, setIndex: number) => void;
  onUseAlternative?: (id: string) => void;
  onNextExercise: () => void;
  onPreviousExercise: () => void;
  onAddExercise: () => void;
  onFinishWorkout: () => void;
}

export const ActiveWorkoutScreen = ({
  waitingForSave, recovery, onSkipRecovery, drafts,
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
  const [dialog, setDialog] = useState<'switch' | 'guide' | null>(null);
  const [query, setQuery] = useState('');
  const [restChoices, setRestChoices] = useState<Record<number, number>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const entries = workout.loggedExercises;
  const { position, slots, slot } = locateSlot(entries, activeExerciseIndex);
  const current = entries[activeExerciseIndex];
  const day = program?.days?.find(item => item.id === workout.dayId);
  const title = day ? dayTitle(day.name) : program?.name || (fi ? 'Vapaa treeni' : 'Workout');
  const finish = <button className="end-training" onClick={onFinishWorkout}>{fi ? 'Lopeta treeni' : 'Finish Workout'}</button>;
  const add = <div className="workout-actions">
    <button className="add-exercise-btn" onClick={onAddExercise}>{fi ? 'Lisää liike' : 'Add Exercise'}</button>
  </div>;

  useLayoutEffect(() => {
    const scroll = heading.current?.closest('.app-content');
    if (scroll) scroll.scrollTop = 0;
  }, [position, current?.exerciseId]);

  if (!current) return <section className="empty-training">
    <h1>{title}</h1>
    <p>{fi ? 'Lisää ensimmäinen liike.' : 'No exercises in this workout yet.'}</p>
    {add}{finish}
  </section>;

  const lookup = (id: string) => exercises.find(item => item.id === id) ?? {
    id, name: fi ? 'Tuntematon liike' : 'Unknown exercise', isCustom: true,
  };
  const exercise = lookup(current.exerciseId);
  const row = current.programRow?.exercise ?? (!current.slotId
    ? resolveProgramExercise(program, workout.dayId, position, current.exerciseId) : undefined);
  const sets = slot.indices.flatMap(index => entries[index].sets.map((set, setIndex) => ({
    set, index, setIndex, name: exerciseName(lookup(entries[index].exerciseId)),
  })));
  const preferred = new Set([row?.exerciseId, ...(row?.alternativeExerciseIds ?? [])]);
  const name = exerciseName(exercise);
  const description = exercise.description?.[fi ? 'fi' : 'en'];
  const illustrated = !exercise.isCustom && hasGuide(exercise.id);
  const reps = row?.targetReps;
  const reached = row?.targetSets != null && sets.length >= row.targetSets;
  const key = JSON.stringify([workout.id, position, current.exerciseId]);
  const close = () => setDialog(null);
  const showChoices = (programOnly: boolean) => {
    const options = exercises.filter(item => item.id !== current.exerciseId && preferred.has(item.id) === programOnly
      && [item.name, exerciseName(item), ...(item.aliases ?? [])].some(label =>
        label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
    if (!options.length) return null;
    return <section>
      <h3>{programOnly ? (fi ? 'Ohjelman vaihtoehdot' : 'Program choices') : (fi ? 'Muut liikkeet' : 'Other exercises')}</h3>
      {options.map(item => <button key={item.id} className="switch-option secondary"
        aria-label={fi ? 'Valitse ' + exerciseName(item) : 'Use ' + item.name + ' today'}
        onClick={() => {
          close();
          onUseAlternative?.(item.id);
          requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
        }}>{exerciseName(item)}</button>)}
    </section>;
  };
  const choices = dialog === 'switch' && showChoices(true);
  const other = dialog === 'switch' && showChoices(false);
  return <section className="active-workout-screen" lang={fi ? 'fi' : 'en'}>
    <header className="training-header">
      <div className="training-line">
        <strong>{title}</strong>
        <WorkoutClock start={workout.date} />
        {finish}
      </div>
      <div className="training-nav">
        <button aria-label={fi ? 'Edellinen liike' : 'Previous'} disabled={position === 0} onClick={onPreviousExercise}>‹</button>
        <div>
          <span>{`${fi ? 'Liike' : 'Exercise'} ${position + 1} / ${slots.length}`}</span>
          {slots.length <= 12 && <div className="training-steps" aria-hidden="true">
            {slots.map((item, index) => <span key={item.current} className={index === position ? 'selected' : ''} />)}
          </div>}
        </div>
        <button aria-label={fi ? 'Seuraava liike' : 'Next'} disabled={position === slots.length - 1} onClick={onNextExercise}>›</button>
      </div>
      <div className="training-title">
        <div>
          <h1 ref={heading} tabIndex={-1} aria-live="polite">{name}</h1>
          <div className="training-targets">
            {row?.targetSets != null && <span className={reached ? 'target-sets-done' : 'target-sets'}>
              {reached && '✓ '}{sets.length}{fi ? ' / ' : ' of '}{row.targetSets} {fi ? 'sarjaa' : row.targetSets === 1 ? 'set' : 'sets'}
            </span>}
            {reps && <span>{fi ? (reps.includes('/side') ? reps.replace('/side', ' / puoli') : reps + ' toistoa') : reps + ' reps'}</span>}
            {row?.targetRir != null && <span>RIR {row.targetRir}</span>}
          </div>
        </div>
        {illustrated
          ? <svg key={exercise.id} className="training-art" aria-hidden="true"
              viewBox={['hack-squat', 'lever-squat-plate-loaded'].includes(exercise.id) ? '33 42 160 170' : '0 0 245 215'}
              dangerouslySetInnerHTML={{ __html: picture(exercise.id, 0.75) }} />
          : <svg className="training-art" aria-hidden="true" viewBox="0 0 88 88" fill="none" stroke="currentColor">
              <circle cx="44" cy="44" r="36" opacity=".28" />
              <path d="M22 44h44M28 37v14m7-21v28m18-28v28m7-21v14" strokeWidth="5" strokeLinecap="round" />
            </svg>}
      </div>
      <div className="training-actions">
        {illustrated ? <GuideButton exercise={exercise} /> : description &&
          <button aria-haspopup="dialog" onClick={() => setDialog('guide')}>{fi ? 'Liikeohje' : 'Exercise guide'}</button>}
        {onUseAlternative && exercises.some(item => item.id !== exercise.id) &&
          <button aria-haspopup="dialog" onClick={() => { setQuery(''); setDialog('switch'); }}>
            <span aria-hidden="true">⇄ </span>{fi ? 'Vaihda liike' : 'Alternatives'}
          </button>}
      </div>
    </header>
    {dialog === 'guide' && <WorkoutDialog title={name} onClose={close}><p>{description}</p></WorkoutDialog>}
    {dialog === 'switch' && <WorkoutDialog title={fi ? 'Vaihda liike' : 'Change exercise'} onClose={close}>
      <p>{fi ? 'Vaihto koskee vain tämän treenin seuraavia sarjoja.' : 'Use another exercise for the remaining sets today.'}</p>
      <label>{fi ? 'Etsi liikettä' : 'Search exercises'}
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      {choices}{other}
      {!choices && !other && <p>{fi ? 'Liikkeitä ei löytynyt.' : 'No matches.'}</p>}
    </WorkoutDialog>}
    <div className="training-panel">
      {recovery && onSkipRecovery && <RestClock key={recovery.setId} until={recovery.until} onSkip={onSkipRecovery} />}
      {row?.notes && (!recovery || !row.restSeconds) && <p className="training-note">{workoutNote(row.notes)}</p>}
      {Array.isArray(row?.restRange) && <label className="rest-choice">{fi ? 'Palautus' : 'Rest'}
        <select value={restChoices[position] ?? 0}
          onChange={event => setRestChoices({ ...restChoices, [position]: Number(event.target.value) })}>
          <option value="0">{fi ? 'Ei ajastinta' : 'Timer off'}</option>
          {row.restRange.map(seconds => <option key={seconds} value={seconds}>{(seconds / 60).toLocaleString(fi ? 'fi-FI' : 'en-US')} min</option>)}
        </select>
      </label>}
      <ExerciseView key={key} waitingForSave={waitingForSave}
        drafts={drafts} draftKey={key}
        exercise={exercise} loggedExercise={current} programExercise={row}
        rowSetCount={sets.length} rowSets={sets}
        onLogSet={(weight, reps, failure, paused, slow, rir) =>
          onLogSet(activeExerciseIndex, weight, reps, failure, paused, slow, rir, restChoices[position])}
        onDeleteSet={index => onDeleteSet(sets[index].index, sets[index].setIndex)} />
    </div>
    {add}
  </section>;
};
