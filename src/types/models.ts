/**
 * Core data models for the GymTrack PWA application
 */

/**
 * Represents an exercise definition
 */
export type MuscleGroup = 'Chest' | 'Back' | 'Shoulders' | 'Biceps' | 'Triceps' | 'Quads' | 'Hamstrings' | 'Glutes' | 'Calves' | 'Abs' | 'Other';
export type ExerciseCategory = 'Push' | 'Pull' | 'Legs' | 'Core' | 'Full Body' | 'Other';

export interface Exercise {
  id: string;
  name: string;
  isCustom: boolean;
  muscleGroup?: MuscleGroup;
  category?: ExerciseCategory;
  side?: 'Front' | 'Back' | 'Other';
  baseExercise?: string;
  /** Alternative names for the same movement. Data only; not shown in the UI yet. */
  aliases?: string[];
  /** Short description with technique and safety cues, in Finnish and English. Data only; not shown in the UI yet. */
  description?: LocalizedText;
}

/** Text stored in more than one language. */
export interface LocalizedText {
  fi: string;
  en: string;
}

/**
 * Represents a single set of an exercise
 */
export interface SetLog {
  id?: string;
  weight: number;
  reps: number;
  isFailure?: boolean;
  isPaused?: boolean;
  isSlowEccentric?: boolean;
  /** Reps in reserve, 0–5. Absent on sets logged before RIR existed. */
  rir?: number;
}

/**
 * Represents an exercise performed during a workout
 */
export interface LoggedExercise {
  /** Groups equipment changes outside a program. */
  slotId?: string;
  /** Snapshot of the day row, shared by entries split across equipment. */
  programRow?: { index: number; exercise: ProgramExercise };
  exerciseId: string;
  sets: SetLog[];
}

/**
 * Represents a completed workout
 */
export interface WorkoutLog {
  id: string;
  date: Date;
  loggedExercises: LoggedExercise[];
  programId?: string;
  dayId?: string;
}

/**
 * Represents an exercise within a program template
 */
export interface ProgramExercise {
  restSeconds?: number;
  restRange?: number[];
  alternativeExerciseIds?: string[];
  exerciseId: string;
  targetSets?: number;
  targetReps?: string; // e.g., "5" or "8-12"
  notes?: string;
  /** How many reps to leave in the tank. Absent on older templates. */
  targetRir?: number;
}

/**
 * Represents a single day within a multi-day program
 */
export interface ProgramDay {
  id: string;
  name: string;
  description?: string;
  exercises: ProgramExercise[];
}

/**
 * Represents a workout program template
 */
export interface Program {
  id: string;
  name: string;
  description?: string;
  exercises: ProgramExercise[]; // Flat list for backward compatibility
  days?: ProgramDay[]; // Optional multi-day structure
}
