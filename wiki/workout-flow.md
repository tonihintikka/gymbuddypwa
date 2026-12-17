# Workout Flow

From the start screen to a saved log. Types: [data models](data-models.md). Load hints: [RIR tracking](rir-tracking.md).

## Source

- [useWorkout](../src/features/workout/hooks/useWorkout.ts)
- [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx)
- [WorkoutStartScreen](../src/features/workout/components/WorkoutStartScreen.tsx)
- [ActiveWorkoutScreen](../src/features/workout/components/ActiveWorkoutScreen.tsx)
- [dateFormatters](../src/utils/dateFormatters.ts)
- [resolveProgramExercise](../src/features/workout/resolveProgramExercise.ts)
- [FinishWorkoutDialog](../src/features/workout/components/FinishWorkoutDialog.tsx)
- [setFormDefaults](../src/features/workout/setFormDefaults.ts)
- [activeWorkoutStore](../src/features/workout/activeWorkoutStore.ts)
- [pwaUpdate](../src/pwaUpdate.ts)
- [DayCard](../src/features/workout/components/DayCard.tsx)
- [formatProgramExercise](../src/features/workout/formatProgramExercise.ts)
- [activeProgram](../src/features/workout/activeProgram.ts)

## Start

[WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) loads programs, exercises and `workoutLogs`, computes the active program (below) and passes `programs`, `activeProgram`, `exercises` and `loading` to `WorkoutStartScreen`. Loading is true while any of the three is loading, so the full list never flashes before the active-program view. The effect that runs when no workout is active and no summary is open calls `reload` on all three (`usePrograms` and `useExercises` expose `reload`; before, a second `useIndexedDB` instance refreshed a list nobody read). After Save, the logs are reloaded while the summary shows.

[WorkoutStartScreen](../src/features/workout/components/WorkoutStartScreen.tsx) has two views:

- **Active-program view** (an active program exists and "Show all programs" is off): the program name and description, one [DayCard](../src/features/workout/components/DayCard.tsx) per day in `days` order, a "Show all programs" link, and a small outlined "Start empty workout" button. A program without `days` shows one card, "All exercises", that starts with no day. No day is pre-selected: the app does not guess today's day.
- **Full list** (no active program, a deleted active program, or "Show all programs"): "Start Workout", the small "Start empty workout" button, the search box and one row per program. A multi-day program opens a day picker built from the same DayCard. With an active program the list starts with "Back to {name}".

"Show all" and the open cards are local state. They are never stored, so a reload or a finished workout returns to the active-program view.

## Programs and Exercises

The start screen has the links "Change program / Edit programs" and "Edit exercises" (also in the full list, so a first-time user with no program can reach them). They set `manageView` in `WorkoutScreen`, which renders the Programs or Exercises screen under a `← Back` header. `manageView` is checked after the active-workout and summary branches, is not persisted and plays no part in `holdUpdates`/`releaseUpdates`. ProgramScreen's own back button (detail to list) is separate from the header Back, which leaves the sub-view. Details: [architecture](architecture.md).

## Day preview

A day card has a header button (`aria-expanded`, `aria-controls`) and a Start button. Tapping the header toggles a list of the day's exercises. Only Start begins a workout. Several cards can be open at once, and all start collapsed. The list sits in the page flow, so it scrolls with `.app-content`.

Each line comes from [formatProgramExerciseLine](../src/features/workout/formatProgramExercise.ts): `Squat 3 × 8–12, RIR 3`. Reps ranges get an en dash, a missing RIR is left out, a missing exercise shows its raw id. A flat program's card shows the whole `exercises` list in stored order and appends `notes` in brackets (several built-ins keep three workouts in one flat list). There are no weights in the preview; the active screen has the "Last time" row.

In a multi-day program, **Alternatives → Use today** changes the preview for that row. The [day card](../src/features/workout/components/DayCard.tsx) passes a map of row indexes to chosen exercise IDs to `startProgramWorkout` when the user presses Start. Collapsing the card or opening **Edit day** clears the temporary choices. [Editing a program day](program.md#editing-a-program-day) changes future workouts.

## Active program

The active program is derived, never stored. It is recomputed from `workoutLogs` each time the start screen shows. [findActiveProgram](../src/features/workout/activeProgram.ts) takes the program of the newest saved workout that has a `programId` (dates sorted as `new Date(log.date)`, because a restored backup holds strings). Empty workouts are skipped. If that program no longer exists the result is `null`; it does not fall back to an older log. A workout in progress or a discarded one is not in `workoutLogs`, so it changes nothing until it is saved.

## startProgramWorkout

1. Load the program from IndexedDB.
2. If `days` exist and `dayId` is given, use that day's exercises. Otherwise fall back to first day or flat list.
3. Create a new `WorkoutLog` with `programId` and `dayId`.
4. Map the chosen exercises into `loggedExercises` with empty sets. Each program row, including a flat program row, carries its index and a snapshot of its targets, rest settings, default exercise and alternatives. A preview choice must appear in that row’s alternatives.
5. Set it as `currentWorkout`.

`WorkoutScreen` does not keep its own copy of the program or of "is this an empty workout". Both come from the workout: the program is `workout.programId`, and a workout without `programId` is empty and offers save-as-program after the summary.

## Start screen and the active workout

[WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) checks `currentWorkout && !workoutComplete` first, then the summary, then `manageView`, then the start screen. A restored or just-started workout therefore always shows the active screen, in any tab visit: the start screen, the full list, previews and sub-views are not rendered. A reload resets "Show all programs" and `manageView`. Discarding returns to the start screen with the previous active program; saving makes the saved workout's program active. `manageView` is separate from the update holds (`active-workout`, `workout-summary`) and does not set or release them.

## Active Session

`ActiveWorkoutScreen` receives the workout, program, exercises, and callbacks.

- The workout header replaces the app banner on the active tab. It shows the day, elapsed time, exercise, targets and guide. The finish dialog includes the program name. Tap the thumbnail or the guide button to open the [same movement](exercise.md#opening-an-exercise-guide). Custom exercises show a dumbbell icon and can open a written description when available.
- The header timer is `now - workout.date`, from [formatElapsed](../src/utils/dateFormatters.ts). The screen keeps no start time of its own, so switching tabs or reloading does not restart it. The summary duration uses the same helper.
- Previous and Next move between [workout positions](../src/features/workout/workoutSlots.ts). Each position points to the latest equipment choice for that row.
- New program workouts use their saved row snapshots for targets. Older sessions without snapshots can resolve targets from the program.
- Logging a set appends to the current exercise's `sets` array in React state. RIR is optional (0–5 buttons).
- The set form keeps a draft in memory per workout, position and exercise. It survives tab changes and equipment switches. Reloading the app clears unsubmitted values. [ActiveWorkoutScreen](../src/features/workout/components/ActiveWorkoutScreen.tsx) gives `ExerciseView` a `key` of workout, position and exercise id (the same exercise can appear twice), and `ExerciseView` reads [setFormDefaults](../src/features/workout/setFormDefaults.ts) once per mount:
  - An existing draft takes priority. Otherwise weight comes from the last set in the current log entry or starts empty.
  - Reps: the last logged set's reps, else `targetReps` when it is a single number ("5"). A range ("8-12") leaves the field empty and stays as the placeholder, because a range cannot go into a `type="number"` input.
  - After Log Set, weight and reps stay (people usually repeat). RIR and the Failure/Paused/Slow Eccentric boxes reset. If you tap Log set while editing Weight or Reps, that field keeps focus. See [keyboard handling](safari-webkit.md#keyboard-and-dialogs).
  - Weight is `type="text"` with `inputMode="decimal"`, parsed by [parseWeightInput](../src/features/workout/parseWeight.ts), which accepts `62,5` and `62.5`. On a comma region the iOS decimal keypad has only ",", and WebKit rejects "62,5" in a number input and silently blocks the submit. Log set stays disabled until the weight parses. Reps keep `type="number"` with `inputMode="numeric"`.
- The target line shows progress, not just the target: `2 of 3 sets` (when the template has `targetSets`), followed by the reps and RIR targets. At the target it gets a check mark (`target-sets-done`). More sets can still be logged and the count keeps going (`4 of 3 sets`).
- The next Log set button becomes available after IndexedDB commits the active workout. A failed write offers Retry save and keeps the workout in memory. Weight and Reps are followed immediately by the submit button. RIR and modifiers follow below. The button reads `Log set N`, where N is the number of the set being logged. The exercise counter is independent of the set number. The form also rejects a second submit within 350 ms.
- [Log Set](../src/features/workout/components/SetInputForm.tsx) stretches to the form's content box (`align-self: stretch`, no horizontal padding, no `width: 100%`). WebKit still overflows a content-box button that is `width: 100%` plus padding. See [Safari and WebKit](safari-webkit.md).
- Under the exercise header, above the set form, [LastSessionRow](../src/features/workout/components/LastSessionRow.tsx) shows `Last time · 12 Nov` and every set of this exercise in the newest saved workout that has it (`60×10 · 60×9 RIR 1 · 57.5×8`). `RIR n` appears only on sets that recorded it. The date reads Today, Yesterday, or day and short month. If the exercise has no saved sets, nothing is shown. Tapping a set copies its weight and reps into the form.
- [useExerciseHistory](../src/features/workout/hooks/useExerciseHistory.ts) reads `workoutLogs` for both the row and a one-line load hint from the last saved set that has an RIR. The active workout is not in `workoutLogs`, so it is never a source. See [RIR tracking](rir-tracking.md).
- "Add Exercise" opens the [exercise library](exercise.md#exercise-library). Tap a row to read its guide or **Add** to append an empty `LoggedExercise`. The library editor is available from the start screen.

## Persistence

The in-progress workout is written to the `settings` store as `{ id: 'activeWorkout', workout, activeExerciseIndex, recovery? }` ([activeWorkoutStore](../src/features/workout/activeWorkoutStore.ts)). [useWorkout](../src/features/workout/hooks/useWorkout.ts) writes it from an effect, so every change to the workout or to the active exercise (start, log set, delete set, add exercise, Previous/Next) is saved. It is never written to `workoutLogs`, so History, Progress and the RIR suggestion do not see an unfinished workout.

- Writes and deletes go through one queue, so a slow write cannot land after the delete that follows it.
- If a write fails, [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) keeps the set in memory, disables further submissions and shows **Retry save** (Yritä uudelleen). Retry writes the same session again. A reload before a successful retry can lose the latest change.
- At start, [App](../src/App.tsx) calls `restoreActiveWorkout()` after `initDatabase`, before the first render of the tabs. A restored workout opens the Workout tab even if `localStorage` remembers another tab. `date` is turned back into a `Date` (a structured clone keeps it, a JSON round trip makes it a string). The saved index is clamped to the exercise list. The [workout hook](../src/features/workout/hooks/useWorkout.ts) then selects the latest equipment choice at that position.
- The record is deleted after a successful finish. A failed save does not delete it.
- [Backup](backup-and-storage.md) leaves the record out of the exported `settings`, because an unfinished workout is device state.

Service worker updates wait while a workout is active or the summary is on screen. See [PWA and offline](pwa.md).

## Finish and discard

"Finish Workout" in the header opens [FinishWorkoutDialog](../src/features/workout/components/FinishWorkoutDialog.tsx). The workout stays in the active store until the user saves or discards it.

- Sets are logged: "Save workout" (primary), "Keep training", and a text-style "Discard workout".
- No set is logged in any exercise: the dialog says so and offers only "Discard workout" and "Keep training". An empty workout is never saved.
- "Discard workout" asks once more ("Discard this workout?"). Confirming calls `discardWorkout()`, which deletes the `activeWorkout` record and clears the state. It is the only way to throw a workout away.

`finishWorkout` in [useWorkout](../src/features/workout/hooks/useWorkout.ts):

1. Reads `currentWorkout` from the hook's current value (not from inside a `setCurrentWorkout` updater, which only worked because React ran that updater eagerly).
2. Writes the `WorkoutLog` to IndexedDB via `saveItem`. `useIndexedDB.saveItem` reports failure by returning `false`, not by throwing, so both a `false` and a throw count as a failure.
3. On failure it returns `false` and changes nothing: the workout stays in state and the `activeWorkout` record stays. The dialog stays open and shows "Could not save. Your sets are still here. Try again." The summary is not shown.
4. On success it deletes the `activeWorkout` record, clears state and returns `true`.

After a successful save, `WorkoutScreen` shows `WorkoutSummary`. A workout started without a program can be saved as a new program after the summary. It still needs at least one set.

## Edit History

[useHistory.updateWorkoutLog](../src/features/history/hooks/useHistory.ts) writes an edited `WorkoutLog` back to IndexedDB and reloads. Used by [WorkoutDetailView](../src/features/history/components/WorkoutDetailView.tsx). See [history](history.md).

## Using other equipment

In the day preview, **Alternatives** lists configured choices. During training, **Alternatives** (Vaihda liike) opens [the exercise picker](../src/features/workout/components/ActiveWorkoutScreen.tsx). It shows program choices first and searches the catalog by name, localized name and alias. Custom exercises appear too.

On Lower B, log one set of Hack Squat and choose Goblet Squat. The header stays at exercise 4 of 6, the target shows 1 of 2 sets and the next button logs set 2. The [logged sets list](../src/features/workout/components/LoggedSetsList.tsx) shows the movement used for each set. History, Progress and load hints use that movement’s ID.

[useAlternative](../src/features/workout/hooks/useWorkout.ts) replaces an empty entry. If the current entry already has sets, the hook inserts a new entry at the same [position](../src/features/workout/workoutSlots.ts). Program entries share `programRow.index`. Free exercises share a `slotId` after a swap. **Add Exercise** always creates another position.

## Rest between sets

The [40+ lower days](program.md#rest-times) supply the rest settings. Logging a set starts the fixed duration or the duration selected for that position. The selector defaults to **Timer off**. Its selection for future sets lives in the active screen.

The workout keeps one [countdown](../src/features/workout/components/WorkoutClock.tsx). Opening a guide or switching equipment leaves it running. **Skip**, deleting the source set or logging another set clears it. A new timed set starts its own countdown. Finishing or discarding the workout clears it too.

The [active record](../src/features/workout/activeWorkoutStore.ts) saves the deadline and source set ID together. The clock reads the deadline again when the app returns to the foreground. An open screen shows **Rest complete** at zero. After a reload, only an unexpired timer whose source set still exists returns.
