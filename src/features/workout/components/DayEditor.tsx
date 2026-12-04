import { useState } from 'react';
import type { Exercise, ProgramExercise } from '../../../types/models';
import { formatProgramExerciseLine } from '../formatProgramExercise';

interface Props {
  name: string;
  exercises: ProgramExercise[];
  catalog: Exercise[];
  onSave: (original: ProgramExercise[], draft: ProgramExercise[]) => Promise<void>;
  onClose: () => void;
}

export function DayEditor({ name, exercises, catalog, onSave, onClose }: Props) {
  const [original] = useState(exercises);
  const [draft, setDraft] = useState(original);
  const [picker, setPicker] = useState<{ index: number; mode: 'replace' | 'add' } | null>(null);
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const exerciseName = (id: string) => catalog.find(item => item.id === id)?.name ?? id;

  function openPicker(index: number, mode: 'replace' | 'add') {
    setPicker({ index, mode });
    setQuery('');
  }

  function updateRow(index: number, row: ProgramExercise) {
    setDraft(rows => rows.map((item, position) => position === index ? row : item));
  }

  function choose(id: string) {
    if (!picker) return;
    const row = draft[picker.index];
    const alternatives = row.alternativeExerciseIds ?? [];
    if (picker.mode === 'replace') {
      updateRow(picker.index, { ...row, exerciseId: id, alternativeExerciseIds: alternatives.filter(alt => alt !== id) });
    } else {
      updateRow(picker.index, { ...row, alternativeExerciseIds: [...alternatives, id] });
    }
    setPicker(null);
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      await onSave(original, draft);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save this day. Try again.');
      setSaving(false);
    }
  }

  if (picker) {
    const row = draft[picker.index];
    const matches = catalog.filter(ex => ex.id !== row.exerciseId &&
      (picker.mode === 'replace' || !row.alternativeExerciseIds?.includes(ex.id)) &&
      ex.name.toLowerCase().includes(query.trim().toLowerCase()));
    return <section className="day-editor">
      <h3>{picker.mode === 'replace' ? 'Replace' : 'Add alternative for'} {exerciseName(row.exerciseId)}</h3>
      <label>Search exercises<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <ul className="day-editor-catalog">{matches.map(ex => <li key={ex.id}>
        <button type="button" className="text-link" onClick={() => choose(ex.id)}>{ex.name}</button>
      </li>)}</ul>
      {!matches.length && <p>No matching exercises.</p>}
      <button type="button" className="secondary" onClick={() => setPicker(null)}>Back to day</button>
    </section>;
  }

  return <section className="day-editor">
    <h3>Edit {name}</h3>
    <p>Changes apply to future workouts for this program day.</p>
    {error && <p role="alert">{error}</p>}
    <fieldset disabled={saving}>
      <ol>{draft.map((row, index) => <li key={index}>
        <strong>{formatProgramExerciseLine(row, exerciseName(row.exerciseId))}</strong>
        {row.notes && <p>{row.notes}</p>}
        <div className="day-editor-actions">
          <button type="button" className="text-link" onClick={() => openPicker(index, 'replace')}>Replace</button>
          <button type="button" className="text-link" onClick={() => openPicker(index, 'add')}>Add alternative</button>
        </div>
        {!!row.alternativeExerciseIds?.length && <ul aria-label="Configured alternatives">
          {row.alternativeExerciseIds.map(id => <li key={id}>{exerciseName(id)} <button type="button" className="text-link"
            aria-label={`Remove ${exerciseName(id)}`} onClick={() => updateRow(index, {
              ...row, alternativeExerciseIds: row.alternativeExerciseIds?.filter(alt => alt !== id),
            })}>Remove</button></li>)}
        </ul>}
      </li>)}</ol>
      <div className="day-editor-actions">
        <button type="button" disabled={draft === original} onClick={save}>Save changes</button>
        <button type="button" className="secondary" onClick={onClose}>Cancel</button>
      </div>
    </fieldset>
  </section>;
}
