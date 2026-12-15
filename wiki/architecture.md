# Architecture

How the app is split. The shell is [App.tsx](../src/App.tsx) and [App.css](../src/App.css).

## Stack

- React 19 + TypeScript
- Vite + `vite-plugin-pwa` (Workbox)
- IndexedDB for workout data and localStorage for navigation preferences
- Feature CSS and shared app styles
- Three.js for the [3D guides](exercise.md#3d-exercise-guides) and SVG for the fallback
- Vitest + Testing Library

## Directory structure

```
src/
  App.tsx                 # tab shell + providers
  tabs.ts                 # the three tab ids, normalizeTab
  components/             # PWA chrome
  features/
    backup/
    exercise/
    program/
    workout/
    history/
    progress/
  hooks/useIndexedDB.ts
  services/db.ts
  types/models.ts
```

The [motion tools](../tools/motion3d/README.md) live outside `src/`. The standalone preview and the app share the same poses, equipment and viewer. The app loads the viewer when a guide opens.

## Feature modules

Most feature folders follow this pattern.

```
features/<name>/
  hooks/          # data + business logic
  components/     # screens and UI pieces
  index.ts        # public exports
```

Screens are thin. Logic lives in hooks. Components receive data and callbacks.

## Data ownership and recovery

| Data | Owner and write point | On reopening | Check |
| --- | --- | --- | --- |
| Program day | The day editor writes the saved program in IndexedDB when the user saves changes. | Future sessions use the edited targets and alternatives. | [Day editor tests](../src/features/workout/components/__tests__/DayCardEditing.test.tsx) |
| Preview choice | The expanded day card holds a choice for this workout until Start copies it into the session. | Leaving the preview discards the choice. | [Day editor tests](../src/features/workout/components/__tests__/DayCardEditing.test.tsx) |
| Active workout | React context holds the live session. The [active workout store](../src/features/workout/activeWorkoutStore.ts) queues writes to the IndexedDB settings record named `activeWorkout`. | The next set can be logged after the transaction commits. Reopening restores the sets, selected exercise and any running countdown. Finish or discard clears the record. An exported backup excludes it. | [Recovery tests](../src/features/workout/__tests__/activeWorkoutStore.test.ts) |
| Set draft | [useWorkout](../src/features/workout/hooks/useWorkout.ts) keeps form values in memory by workout, position and exercise ID. | Switching tabs keeps the draft. Reloading clears it. | [Guide acceptance test](../scripts/guide-acceptance.mjs) |
| Completed workout | Save workout writes a history record using the actual exercise IDs. Splitting a row preserves the sets logged before a substitution. | History reads the saved record. An export includes it. | [Workout acceptance test](../scripts/workout-acceptance.mjs) |
| Progress | The Progress screen derives results from saved sets on matching training days. It remembers the exercise selection in localStorage. | Opening Progress computes the report again. | [Progress tests](../src/features/progress/__tests__/progressReport.test.ts) |
| Backup | History exports the four IndexedDB stores, excluding the active session. Import applies the chosen merge or replacement in one transaction. | A fresh installation can recover the saved history from the file. | [Backup and storage](backup-and-storage.md) and the [acceptance test](../scripts/workout-acceptance.mjs) |

## Navigation

[App.tsx](../src/App.tsx) owns the bottom tab bar: Workout, History, Progress. The active tab is stored in `localStorage` and mirrored to the hash. Nothing reads the hash. There is no router.

[normalizeTab](../src/tabs.ts) validates the saved value. Anything else, including the old `exercises` and `programs`, becomes `workout`. A restored active workout also forces `workout`.

Programs and Exercises are not tabs. [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) keeps `manageView` (`'programs' | 'exercises' | null`) in local state. The start screen links open it, a `← Back` header leaves it, and [ProgramScreen](../src/features/program/components/ProgramScreen.tsx) and [ExerciseScreen](../src/features/exercise/components/ExerciseScreen.tsx) are rendered unchanged inside. The active workout and the summary are checked first, so they always win. Back reloads programs and exercises so the start screen and day previews show the edits. The Workout tab stays highlighted, and tapping it does not close the sub-view.

The document does not scroll. [`.app-content`](../src/App.css) is the scroller, and `.app-nav` is `position: fixed`. A page wider than the phone makes iOS Safari un-fix that bar. See [bottom nav](bugs/bottom-nav-not-fixed.md) and [PWA](pwa.md).

## Workout Context

[WorkoutProvider](../src/features/workout/context/WorkoutContext.tsx) wraps the app so the active workout survives tab switches. [useWorkoutContext](../src/features/workout/context/useWorkoutContext.ts) reads the value returned by [useWorkout](../src/features/workout/hooks/useWorkout.ts). The flow is [workout flow](workout-flow.md).

## Key Invariants

- History gains a record when the user saves a finished workout. The in-progress snapshot lives in the settings store.
- Built-in programs cannot be deleted (checked by ID in `deleteProgram`).
- Multi-day programs keep a flat `exercises` array for backward compatibility (often empty when `days` is present).
- Exercise IDs are stable strings (e.g. `'hack-squat'`, `'angled-t-bar-row'`). Custom exercises get UUIDs.
