import { useId, useState } from 'react';
import { Exercise, ProgramExercise } from '../../../types/models';
import { formatProgramExerciseLine } from '../formatProgramExercise';
import { formatTargetRirRange } from '../rir';

interface DayCardProps {
  name: string;
  description?: string;
  exercises: ProgramExercise[];
  /** Exercise catalog, for names in the preview. */
  catalog: Exercise[];
  /** Plain-text note appended to each line, for flat programs that keep several workouts in one list. */
  showNotes?: boolean;
  onStart: () => void;
}

/**
 * One day of a program. The header toggles a preview of its exercises.
 * Only the Start button starts a workout.
 */
export const DayCard = ({ name, description, exercises, catalog, showNotes = false, onStart }: DayCardProps) => {
  const [open, setOpen] = useState(false);
  const previewId = useId();
  const rirLabel = formatTargetRirRange(exercises);

  return (
    <li className="day-card">
      <div className="day-card-row">
        <button
          type="button"
          className="day-card-header"
          aria-expanded={open}
          aria-controls={previewId}
          onClick={() => setOpen(value => !value)}
        >
          <span className="day-card-name">{name}</span>
          {description && <span className="day-card-description">{description}</span>}
          <span className="day-card-meta">
            {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
            {rirLabel ? ` · ${rirLabel}` : ''}
          </span>
        </button>
        <button type="button" className="start-day-btn" aria-label={`Start ${name}`} onClick={onStart}>
          Start
        </button>
      </div>
      <ul className="day-preview" id={previewId} hidden={!open}>
        {exercises.map((entry, index) => {
          const name = catalog.find(ex => ex.id === entry.exerciseId)?.name ?? entry.exerciseId;
          const line = formatProgramExerciseLine(entry, name);
          return (
            <li key={`${entry.exerciseId}-${index}`}>
              {line}
              {showNotes && entry.notes ? ` (${entry.notes})` : ''}
            </li>
          );
        })}
      </ul>
    </li>
  );
};
