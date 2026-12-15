# Data Models

Source of truth: [src/types/models.ts](../src/types/models.ts).

## Exercise

```ts
interface Exercise {
  id: string;
  name: string;
  isCustom: boolean;
  muscleGroup?: MuscleGroup;
  category?: ExerciseCategory;
  side?: 'Front' | 'Back' | 'Other';
  baseExercise?: string;
  aliases?: string[];              // search terms in the library and workout pickers
  description?: LocalizedText;     // { fi, en } technique notes for the exercise guide
}
```

`LocalizedText` is `{ fi: string; en: string }`. Every built-in exercise in [useExercises](../src/features/exercise/hooks/useExercises.ts) has a `description`. The `aliases` and `description` properties are optional, so older custom exercises and backups without them stay valid. Backup export writes whole exercise records and import passes them through unchanged, so the fields survive a backup round trip. No IndexedDB index or version bump is involved.

Built-in exercises live in [useExercises](../src/features/exercise/hooks/useExercises.ts). Custom exercises are stored in IndexedDB and merged at runtime. See [exercises](exercise.md).

## Program

```ts
interface Program {
  id: string;
  name: string;
  description?: string;
  exercises: ProgramExercise[];   // flat list (legacy / simple programs)
  days?: ProgramDay[];            // multi-day structure
}
```

`ProgramExercise` can include a fixed `restSeconds` or a list of duration choices in seconds (`restRange`). It carries `targetSets`, `targetReps`, optional `notes`, and optional `targetRir` (reps in reserve the set should finish with).

The optional `alternativeExerciseIds` on a program row lists exercise catalog IDs available for a one-workout switch.

`ProgramDay` has its own `id`, `name`, optional `description`, and `exercises`.

### Multi-day rule

If `days` exists and is non-empty, the workout start flow shows a day picker and only the selected day's exercises are copied into the `WorkoutLog`. The flat `exercises` array is ignored in that case.

## WorkoutLog

```ts
interface WorkoutLog {
  id: string;
  date: Date;
  loggedExercises: LoggedExercise[];
  programId?: string;
  dayId?: string;
}
```

`LoggedExercise` stores the actual exercise ID and its sets. For both flat and multi-day programs, its optional `programRow` stores the original row index and a snapshot of the program exercise. Entries split by an equipment change share the index. A free exercise gets a shared `slotId` when the user switches equipment. On restore, [useWorkout](../src/features/workout/hooks/useWorkout.ts) can attach matching program rows to an older session with no grouping fields. [workoutSlots](../src/features/workout/workoutSlots.ts) counts each remaining ungrouped entry separately.

`SetLog` stores `weight`, `reps`, optional modifiers (`isFailure`, `isPaused`, `isSlowEccentric`), and optional `rir` (0–5). Timed sets have an optional `id`. The [active workout record](../src/features/workout/activeWorkoutStore.ts) stores `recovery: { setId, until }`, where `until` is the deadline in milliseconds since the Unix epoch. Restore keeps only a future deadline with a matching set. See [RIR tracking](rir-tracking.md).

## Relationships

```
Exercise (catalog)
    ↑ referenced by
ProgramExercise → Program (template)
    ↑ copied into
LoggedExercise → WorkoutLog (instance)
```

Nothing is relational at the database level. All foreign keys are plain string IDs resolved in memory.

A backup file is not a fifth model. It is `{ app: 'gymbuddy', schemaVersion, exportedAt, data }` where `data` holds the four IndexedDB stores. Sets and program exercises may omit `rir` and `targetRir`. See [backup and storage](backup-and-storage.md).
