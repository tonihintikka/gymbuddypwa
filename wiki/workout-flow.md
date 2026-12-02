# Workout Flow

From the start screen to a saved log. Types: [data models](data-models.md). Load hints: [RIR tracking](rir-tracking.md).

## Source

- [useWorkout](../src/features/workout/hooks/useWorkout.ts)
- [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx)
- [WorkoutStartScreen](../src/features/workout/components/WorkoutStartScreen.tsx)
- [ActiveWorkoutScreen](../src/features/workout/components/ActiveWorkoutScreen.tsx)
- [resolveProgramExercise](../src/features/workout/resolveProgramExercise.ts)
- [activeWorkoutStore](../src/features/workout/activeWorkoutStore.ts)
- [pwaUpdate](../src/pwaUpdate.ts)

## Start

`WorkoutStartScreen` shows:

- "Start Empty Workout" → `startWorkout()` with no program.
- Program list. If a program has `days`, clicking it sets local state and shows the day picker.
- Day picker calls `onStartProgram(programId, dayId)`.

`WorkoutScreen` receives this and calls `startProgramWorkout(programId, dayId)`.

## startProgramWorkout

1. Load the program from IndexedDB.
2. If `days` exist and `dayId` is given, use that day's exercises. Otherwise fall back to first day or flat list.
3. Create a new `WorkoutLog` with `programId` and `dayId`.
4. Map the chosen exercises into `loggedExercises` (empty sets).
5. Set it as `currentWorkout`.

`WorkoutScreen` does not keep its own copy of the program or of "is this an empty workout". Both come from the workout: the program is `workout.programId`, and a workout without `programId` is empty and offers save-as-program after the summary.

## Active Session

`ActiveWorkoutScreen` receives the workout, program, exercises, and callbacks.

- Header shows program name and, if `dayId` is present, the resolved day name.
- Previous / Next change `activeExerciseIndex`.
- `resolveProgramExercise` loads that day's template row (targets, including `targetRir`). The flat `exercises` array is not used when the program has days.
- Logging a set appends to the current exercise's `sets` array in React state. RIR is optional (0–5 buttons).
- [Log Set](../src/features/workout/components/SetInputForm.tsx) stretches to the form's content box (`align-self: stretch`, no horizontal padding, no `width: 100%`). WebKit still overflows a content-box button that is `width: 100%` plus padding. See [Safari and WebKit](safari-webkit.md).
- [useSetRecommendation](../src/features/workout/hooks/useSetRecommendation.ts) shows a one-line load hint from the last saved set of this exercise that has an RIR. See [RIR tracking](rir-tracking.md).
- "Add Exercise" appends a new empty `LoggedExercise`.

## Persistence

The in-progress workout is written to the `settings` store as `{ id: 'activeWorkout', workout, activeExerciseIndex }` ([activeWorkoutStore](../src/features/workout/activeWorkoutStore.ts)). [useWorkout](../src/features/workout/hooks/useWorkout.ts) writes it from an effect, so every change to the workout or to the active exercise (start, log set, delete set, add exercise, Previous/Next) is saved. It is never written to `workoutLogs`, so History, Progress and the RIR suggestion do not see an unfinished workout.

- Writes and deletes go through one queue, so a slow write cannot land after the delete that follows it.
- A failed write is logged to the console and does not block the UI.
- At start, [App](../src/App.tsx) calls `restoreActiveWorkout()` after `initDatabase`, before the first render of the tabs. A restored workout opens the Workout tab even if `localStorage` remembers another tab. `date` is turned back into a `Date` (a structured clone keeps it, a JSON round trip makes it a string). The saved index is clamped to the exercise list.
- The record is deleted after a successful finish. A failed save does not delete it.
- [Backup](backup-and-storage.md) leaves the record out of the exported `settings`, because an unfinished workout is device state.

Service worker updates wait while a workout is active or the summary is on screen. See [PWA and offline](pwa.md).

## Finish

`finishWorkout`:

1. Captures the current workout.
2. Clears React state.
3. Writes the `WorkoutLog` to IndexedDB via `saveItem`.
4. On failure, restores the workout so the user can retry.
5. On success, deletes the `activeWorkout` record.

`useIndexedDB.saveItem` reports failure by returning `false`, not by throwing. `finishWorkout` treats `false` as a failure.

After finish, `WorkoutScreen` shows `WorkoutSummary`. If the workout was empty (no program), it offers to save it as a new program.

## Edit History

[useHistory.updateWorkoutLog](../src/features/history/hooks/useHistory.ts) writes an edited `WorkoutLog` back to IndexedDB and reloads. Used by [WorkoutDetailView](../src/features/history/components/WorkoutDetailView.tsx). See [history](history.md).
