import { GuideButton } from '../../exercise/guides/GuideButton';
import { useId, useState } from 'react';
import { Exercise, ProgramExercise } from '../../../types/models';
import { formatProgramExerciseLine } from '../formatProgramExercise';
import { AlternativePicker } from './AlternativePicker';
import { DayEditor } from './DayEditor';
import { formatTargetRirRange } from '../rir';

interface DayCardProps {
  name: string;
  description?: string;
  exercises: ProgramExercise[];
  /** Exercise catalog, for names in the preview. */
  catalog: Exercise[];
  /** Plain-text note appended to each line, for flat programs that keep several workouts in one list. */
  showNotes?: boolean;
  onStart: (choices?: Record<number, string>) => void;
  onSave?: (original: ProgramExercise[], draft: ProgramExercise[]) => Promise<void>;
}

/**
 * One day of a program. The header toggles a preview of its exercises.
 * Only the Start button starts a workout.
 */
export const DayCard = ({ name, description, exercises, catalog, showNotes = false, onSave, onStart }: DayCardProps) => {
  const [open, setOpen] = useState(false);
  const [choices, setChoices] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState(false);
  const previewId = useId();
  const rirLabel = formatTargetRirRange(exercises);

  if (editing && onSave) return (
    <li className="day-card">
      <DayEditor name={name} exercises={exercises} catalog={catalog} onSave={onSave}
        onClose={() => setEditing(false)} />
    </li>
  );

  return (
    <li className="day-card">
      <div className="day-card-row">
        <button
          type="button"
          className="day-card-header"
          aria-expanded={open}
          aria-controls={previewId}
          onClick={() => {
            if (open) setChoices({});
            setOpen(value => !value);
          }}
        >
          <span className="day-card-name">{name}</span>
          {description && <span className="day-card-description">{description}</span>}
          <span className="day-card-meta">
            {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
            {rirLabel ? ` · ${rirLabel}` : ''}
          </span>
        </button>
        <button type="button" className="start-day-btn" aria-label={`Start ${name}`} onClick={() => onStart(Object.keys(choices).length ? choices : undefined)}>
          Start
        </button>
      </div>
      <ul className="day-preview" id={previewId} hidden={!open}>
        {exercises.map((entry, index) => {
          const currentId = choices[index] ?? entry.exerciseId;
          const name = catalog.find(ex => ex.id === currentId)?.name ?? currentId;
          const line = formatProgramExerciseLine(entry, name);
          return (
            <li key={`${entry.exerciseId}-${index}`}>
              <span>{line}{showNotes && entry.notes ? ` (${entry.notes})` : ''}</span>
              {open && <GuideButton exercise={catalog.find(ex => ex.id === currentId)} />}
              {open && <AlternativePicker entry={entry} currentId={currentId} catalog={catalog}
                onSelect={id => setChoices(previous => ({ ...previous, [index]: id }))} />}
            </li>
          );
        })}
      </ul>
      {open && onSave && <button className="text-link" type="button" onClick={() => {
        setChoices({});
        setEditing(true);
      }}>Edit day</button>}
    </li>
  );
};
