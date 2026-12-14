import type { ProgramExercise } from '../../types/models';

// Published exercise lists, used to distinguish defaults from personal edits.
export const previousLowerDays: Record<string, ProgramExercise[][]> = {
  day2: [
    [
      { exerciseId: 'squat', targetSets: 3, targetReps: '8-10' },
      { exerciseId: 'hack-squat', targetSets: 3, targetReps: '8-10' },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8-10' },
      { exerciseId: 'calf-raise', targetSets: 3, targetReps: '12-15' },
      { exerciseId: 'plank', targetSets: 2, targetReps: '20-40s' },
    ],
    [
      { exerciseId: 'squat', targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'hack-squat', targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'calf-raise', targetSets: 3, targetReps: '12-15', targetRir: 2 },
      { exerciseId: 'plank', targetSets: 2, targetReps: '20-40s', targetRir: 2 },
    ],
    [
      { exerciseId: 'squat', alternativeExerciseIds: ['front-squat', 'hack-squat'], targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'hack-squat', targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8-10', targetRir: 3 },
      { exerciseId: 'calf-raise', targetSets: 3, targetReps: '12-15', targetRir: 2 },
      { exerciseId: 'plank', targetSets: 2, targetReps: '20-40s', targetRir: 2 },
    ],
    [
      { exerciseId: 'glute-bridge', targetSets: 2, targetReps: '12-15', targetRir: 3, notes: 'Activation: squeeze the glutes at the top, keep it light. Rest ~45 s.' },
      { exerciseId: 'romanian-deadlift', alternativeExerciseIds: ['dumbbell-romanian-deadlift'], targetSets: 3, targetReps: '8-10', targetRir: 3, notes: 'Main hinge: push the hips back, neutral spine. Rest 2-3 min.' },
      { exerciseId: 'hip-thrust', alternativeExerciseIds: ['glute-bridge'], targetSets: 3, targetReps: '10-12', targetRir: 2, notes: 'Glute focus: ribs down, full hip extension without arching the lower back. Rest ~2 min.' },
      { exerciseId: 'goblet-squat', alternativeExerciseIds: ['leg-press', 'hack-squat'], targetSets: 2, targetReps: '10-12', targetRir: 3, notes: 'Moderate knee-dominant work, keep it light. Rest ~90 s.' },
      { exerciseId: 'calf-raise', targetSets: 2, targetReps: '12-15', targetRir: 2, notes: 'Rest ~60 s.' },
      { exerciseId: 'dead-bug', targetSets: 2, targetReps: '8-10/side', targetRir: 3, notes: 'Deep core: keep the lower back gently on the floor. Rest ~45 s.' },
    ],
  ],
  day4: [
    [
      { exerciseId: 'hack-squat', targetSets: 3, targetReps: '10-12' },
      { exerciseId: 'leg-curl', targetSets: 3, targetReps: '10-12' },
      { exerciseId: 'leg-extension', targetSets: 3, targetReps: '10-12' },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '10-12' },
      { exerciseId: 'plank', targetSets: 2, targetReps: '20-40s' },
    ],
    [
      { exerciseId: 'hack-squat', targetSets: 3, targetReps: '10-12', targetRir: 3 },
      { exerciseId: 'leg-curl', targetSets: 3, targetReps: '10-12', targetRir: 2 },
      { exerciseId: 'leg-extension', targetSets: 3, targetReps: '10-12', targetRir: 2 },
      { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '10-12', targetRir: 3 },
      { exerciseId: 'plank', targetSets: 2, targetReps: '20-40s', targetRir: 2 },
    ],
    [
      { exerciseId: 'bird-dog', targetSets: 2, targetReps: '8/side', targetRir: 3, notes: 'Activation: slow and controlled, hips level. Rest ~45 s.' },
      { exerciseId: 'hip-thrust', alternativeExerciseIds: ['glute-bridge'], targetSets: 3, targetReps: '8-12', targetRir: 2, notes: 'Main glute lift: ribs down, full hip extension without arching the lower back. Rest ~2 min.' },
      { exerciseId: 'back-extension', targetSets: 3, targetReps: '10-15', targetRir: 3, notes: 'Lighter, glute-focused hinge: round the upper back slightly, squeeze the glutes, stop at a straight line. Rest ~90 s.' },
      { exerciseId: 'leg-press', alternativeExerciseIds: ['goblet-squat', 'hack-squat'], targetSets: 2, targetReps: '12-15', targetRir: 3, notes: 'Moderate knee-dominant work, moderate load; feet a bit higher on the platform to involve the glutes. Rest ~90 s.' },
      { exerciseId: 'leg-curl', targetSets: 2, targetReps: '10-12', targetRir: 2, notes: 'Rest ~60 s.' },
      { exerciseId: 'pallof-press', targetSets: 2, targetReps: '10-12/side', targetRir: 3, notes: 'Anti-rotation: resist the pull, do not twist. Rest ~45 s.' },
    ],
    [
      { exerciseId: 'bird-dog', targetSets: 2, targetReps: '8/side', targetRir: 3, notes: 'Activation: slow and controlled, hips level. Rest ~45 s.' },
      { exerciseId: 'hip-thrust', alternativeExerciseIds: ['glute-bridge'], targetSets: 3, targetReps: '8-12', targetRir: 2, notes: 'Main glute lift: ribs down, full hip extension without arching the lower back. Rest ~2 min.' },
      { exerciseId: 'back-extension', targetSets: 3, targetReps: '10-15', targetRir: 3, notes: 'Lighter, glute-focused hinge: round the upper back slightly, squeeze the glutes, stop at a straight line. Rest ~90 s.' },
      { exerciseId: 'hack-squat', alternativeExerciseIds: ['leg-press', 'goblet-squat'], targetSets: 2, targetReps: '12-15', targetRir: 3, notes: 'Moderate knee-dominant work, moderate load. Rest ~90 s.' },
      { exerciseId: 'leg-curl', targetSets: 2, targetReps: '10-12', targetRir: 2, notes: 'Rest ~60 s.' },
      { exerciseId: 'pallof-press', targetSets: 2, targetReps: '10-12/side', targetRir: 3, notes: 'Anti-rotation: resist the pull, do not twist. Rest ~45 s.' },
    ],
    [
      { exerciseId: 'bird-dog', targetSets: 2, targetReps: '8/side', targetRir: 3, notes: 'Activation: slow and controlled, hips level. Rest ~45 s.' },
      { exerciseId: 'hip-thrust', alternativeExerciseIds: ['glute-bridge'], targetSets: 3, targetReps: '8-12', targetRir: 2, notes: 'Main glute lift: ribs down, full hip extension without arching the lower back. Rest ~2 min.' },
      { exerciseId: 'back-extension', targetSets: 3, targetReps: '10-15', targetRir: 3, notes: 'Lighter, glute-focused hinge: round the upper back slightly, squeeze the glutes, stop at a straight line. Rest ~90 s.' },
      { exerciseId: 'hack-squat', alternativeExerciseIds: ['leg-press', 'lever-squat-plate-loaded', 'goblet-squat'], targetSets: 2, targetReps: '12-15', targetRir: 3, notes: 'Moderate knee-dominant work, moderate load. Rest ~90 s.' },
      { exerciseId: 'leg-curl', targetSets: 2, targetReps: '10-12', targetRir: 2, notes: 'Rest ~60 s.' },
      { exerciseId: 'pallof-press', targetSets: 2, targetReps: '10-12/side', targetRir: 3, notes: 'Anti-rotation: resist the pull, do not twist. Rest ~45 s.' },
    ],
  ],
};
