import type { ReactNode } from 'react';
import { WorkoutContext, type WorkoutContextType } from './useWorkoutContext';

export type { WorkoutContextType } from './useWorkoutContext';

export function WorkoutProvider({ children, value }: { children: ReactNode; value: WorkoutContextType }) {
  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>;
}
