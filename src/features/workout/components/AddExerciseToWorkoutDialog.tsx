import type { Exercise } from '../../../types/models';
import { ExerciseList } from '../../exercise/components/ExerciseList';
import { WorkoutDialog } from './WorkoutDialog';
import { fi } from '../workoutText';

interface AddExerciseToWorkoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onAddExercise: (exerciseId: string) => void;
}

export function AddExerciseToWorkoutDialog({ isOpen, onClose, exercises, onAddExercise }: AddExerciseToWorkoutDialogProps) {
  if (!isOpen) return null;
  return <WorkoutDialog title={fi ? 'Lisää liike treeniin' : 'Add Exercise to Workout'} onClose={onClose}>
    <ExerciseList exercises={exercises} onPick={id => {
      onAddExercise(id);
      onClose();
    }} />
  </WorkoutDialog>;
}
