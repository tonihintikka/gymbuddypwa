import { useState } from 'react';
import type { Exercise, ProgramExercise } from '../../../types/models';

interface Props {
  entry: ProgramExercise;
  currentId: string;
  catalog: Exercise[];
  onSelect: (id: string) => void;
}

export function AlternativePicker({ entry, currentId, catalog, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const options = [entry.exerciseId, ...(entry.alternativeExerciseIds ?? [])]
    .filter(id => id !== currentId)
    .map(id => catalog.find(ex => ex.id === id))
    .filter((ex): ex is Exercise => !!ex);
  if (!options.length) return null;

  return <div className="alternative-picker">
    <button type="button" className="text-link" aria-expanded={open}
      onClick={() => setOpen(!open)}>Alternatives</button>
    {open && <ul aria-label="Available alternatives">{options.map(ex =>
      <li key={ex.id}>
        <span>{ex.name}</span>
        <button type="button" className="secondary" aria-label={`Use ${ex.name} today`}
          onClick={() => { onSelect(ex.id); setOpen(false); }}>Use today</button>
      </li>)}</ul>}
  </div>;
}
