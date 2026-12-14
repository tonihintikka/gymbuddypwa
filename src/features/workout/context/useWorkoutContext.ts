import { createContext, useContext } from 'react';
import type { useWorkout } from '../hooks/useWorkout';

export type WorkoutContextType = ReturnType<typeof useWorkout>;
export const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export const useWorkoutContext = () => {
  const context = useContext(WorkoutContext);
  if (context === undefined) {
    throw new Error('useWorkoutContext must be used within a WorkoutProvider');
  }
  return context;
};
