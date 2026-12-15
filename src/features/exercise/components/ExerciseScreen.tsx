import { useLayoutEffect, useRef, useState } from 'react';
import { useExercises } from '../hooks/useExercises';
import { ExerciseList } from './ExerciseList';
import { AddExerciseDialog } from './AddExerciseDialog';
import type { Exercise } from '../../../types/models';

export const ExerciseScreen = () => {
  const { exercises, loading, error, addExercise, updateExercise, removeExercise } = useExercises();
  const [editor, setEditor] = useState<Exercise | 'new' | null>(null);
  const [created, setCreated] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scroll = screen.current?.closest('.app-content');
    if (scroll) scroll.scrollTop = 0;
  }, [created]);

  const editing = editor && editor !== 'new' ? editor : undefined;

  return <div ref={screen} className="exercise-screen feature-container">
    {error && <p role="alert">{error}</p>}
    <ExerciseList key={created} initiallyOwn={created > 0} exercises={exercises} loading={loading}
      onAddExercise={() => setEditor('new')} onEdit={setEditor} />
    {editor && <AddExerciseDialog
      exercise={editing}
      onClose={() => setEditor(null)}
      onDelete={editing ? () => removeExercise(editing.id) : undefined}
      onAdd={async changes => {
        if (editing) return updateExercise(editing.id, changes);
        const saved = await addExercise(changes);
        if (saved) setCreated(count => count + 1);
        return saved;
      }}
    />}
  </div>;
};
