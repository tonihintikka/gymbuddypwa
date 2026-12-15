import { useEffect, useState } from 'react';
import { AddExerciseForm, type AddExerciseFormProps } from './AddExerciseForm';
import { WorkoutDialog } from '../../workout/components/WorkoutDialog';
import { fi } from '../exerciseText';
import { holdUpdates, releaseUpdates } from '../../../pwaUpdate';

type Props = Pick<AddExerciseFormProps, 'exercise' | 'onAdd' | 'onDelete'> & { onClose: () => void };

export function AddExerciseDialog({ onClose, ...props }: Props) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    holdUpdates('exercise-editor');
    return () => releaseUpdates('exercise-editor');
  }, []);
  const title = props.exercise ? (fi ? 'Muokkaa liikettä' : 'Edit exercise') : (fi ? 'Lisää oma liike' : 'Add exercise');
  return <WorkoutDialog title={title} onClose={onClose} busy={busy}>
    <AddExerciseForm {...props} onCancel={onClose} onBusy={setBusy} />
  </WorkoutDialog>;
}
