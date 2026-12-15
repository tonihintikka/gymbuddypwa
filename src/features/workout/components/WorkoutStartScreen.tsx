import { useState } from 'react';
import { Exercise, Program, ProgramDay, ProgramExercise } from '../../../types/models';
import { fi } from '../workoutText';
import { DayCard } from './DayCard';

interface WorkoutStartScreenProps {
  programs: Program[];
  /** The program of the newest saved workout, or null. See findActiveProgram. */
  activeProgram: Program | null;
  exercises: Exercise[];
  onStartProgram: (programId: string, dayId?: string, choices?: Record<number, string>) => void;
  onEditDay?: (programId: string, dayId: string, original: ProgramExercise[], draft: ProgramExercise[]) => Promise<void>;
  onStartEmpty: () => void;
  /** Open the Programs and Exercises screens. The links show only when given. */
  onManagePrograms?: () => void;
  onManageExercises?: () => void;
  loading?: boolean;
}

export const WorkoutStartScreen = ({
  programs,
  activeProgram,
  exercises,
  onStartProgram,
  onStartEmpty,
  onEditDay,
  onManagePrograms,
  onManageExercises,
  loading = false,
}: WorkoutStartScreenProps) => {
  const [filter, setFilter] = useState('');
  // Local on purpose: reloading or leaving the tab returns to the active-program view.
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProgram = programs.find(p => p.id === selectedId);

  const filteredPrograms = programs.filter(program =>
    program.name.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading programs...</div>;
  }

  const emptyButton = (
    <button className="start-empty-workout-btn" onClick={onStartEmpty}>
      Start empty workout
    </button>
  );

  const manageLinks = (onManagePrograms || onManageExercises) && (
    <div className="start-screen-links">
      {onManagePrograms && (
        <button type="button" className="text-link" onClick={onManagePrograms}>
          Change program / Edit programs
        </button>
      )}
      {onManageExercises && (
        <button type="button" className="text-link" onClick={onManageExercises}>
          {fi ? 'Liikekirjasto' : 'Edit exercises'}
        </button>
      )}
    </div>
  );

  const renderDay = (program: Program, day: ProgramDay) => (
    <DayCard key={`${program.id}:${day.id}`} name={day.name} description={day.description}
      exercises={day.exercises} catalog={exercises}
      onSave={onEditDay && ((original, draft) => onEditDay(program.id, day.id, original, draft))}
      onStart={choices => choices ? onStartProgram(program.id, day.id, choices) : onStartProgram(program.id, day.id)} />
  );

  // Active-program view: the program's days, expandable, with Start on each.
  if (activeProgram && !showAll) {
    const days = activeProgram.days && activeProgram.days.length > 0 ? activeProgram.days : null;
    return (
      <div className="workout-start-screen">
        <div className="workout-start-header">
          <h2>{activeProgram.name}</h2>
          {activeProgram.description && <p className="day-select-subtitle">{activeProgram.description}</p>}
        </div>

        <ul className="day-list">
          {days ? (
            days.map(day => renderDay(activeProgram, day))
          ) : (
            <DayCard
              name="All exercises"
              exercises={activeProgram.exercises}
              catalog={exercises}
              showNotes
              onStart={() => onStartProgram(activeProgram.id)}
            />
          )}
        </ul>

        <div className="start-screen-links">
          <button type="button" className="text-link" onClick={() => setShowAll(true)}>
            Show all programs
          </button>
        </div>

        <div className="start-screen-empty">{emptyButton}</div>

        {manageLinks}
      </div>
    );
  }

  // Day picker for a multi-day program chosen from the full list.
  if (selectedProgram && selectedProgram.days && selectedProgram.days.length > 0) {
    return (
      <div className="workout-start-screen">
        <div className="workout-start-header">
          <button className="back-button" onClick={() => setSelectedId(null)}>
            ← Back
          </button>
          <h2>{selectedProgram.name}</h2>
          <p className="day-select-subtitle">Select a day to start</p>
        </div>

        <ul className="day-list">
          {selectedProgram.days.map(day => renderDay(selectedProgram, day))}
        </ul>
      </div>
    );
  }

  // Full list: the start screen when there is no active program.
  return (
    <div className="workout-start-screen">
      <div className="workout-start-header">
        {activeProgram && (
          <button type="button" className="back-button" onClick={() => setShowAll(false)}>
            Back to {activeProgram.name}
          </button>
        )}
        <h2>Start Workout</h2>
        {emptyButton}
      </div>

      <div className="workout-program-section">
        <h3>Or select a program:</h3>

        <div className="program-search">
          <input
            type="text"
            placeholder="Search programs..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        {filteredPrograms.length === 0 ? (
          <div className="no-programs">
            {filter ?
              `No programs found matching "${filter}"` :
              'No programs available. Create a program first.'}
          </div>
        ) : (
          <ul className="program-list">
            {filteredPrograms.map(program => {
              const hasDays = program.days && program.days.length > 0;
              const exerciseCount = hasDays
                ? program.days!.reduce((sum, d) => sum + d.exercises.length, 0)
                : program.exercises.length;

              return (
                <li
                  key={program.id}
                  className="program-item"
                  onClick={() => {
                    if (hasDays) {
                      setSelectedId(program.id);
                    } else {
                      onStartProgram(program.id);
                    }
                  }}
                >
                  <div className="program-info">
                    <span className="program-name">{program.name}</span>
                    <span className="program-exercises-count">
                      {hasDays
                        ? `${program.days!.length} days • ${exerciseCount} exercises`
                        : `${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}`}
                    </span>
                  </div>
                  <button
                    className="start-program-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasDays) {
                        setSelectedId(program.id);
                      } else {
                        onStartProgram(program.id);
                      }
                    }}
                  >
                    {hasDays ? 'Select Day' : 'Start'}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {manageLinks}
    </div>
  );
};
