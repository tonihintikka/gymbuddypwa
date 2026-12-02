# Architecture

How the app is split. The shell is [App.tsx](../src/App.tsx) and [App.css](../src/App.css).

## Stack

- React 19 + TypeScript
- Vite + `vite-plugin-pwa` (Workbox)
- IndexedDB for all persistent data
- Material-ish custom CSS (no component library dependency in core)
- Vitest + Testing Library

## Directory Shape

```
src/
  App.tsx                 # tab shell + providers
  tabs.ts                 # the three tab ids, normalizeTab
  components/             # PWA chrome
  features/
    exercise/
    program/
    workout/
    history/
    progress/
  hooks/useIndexedDB.ts
  services/db.ts
  types/models.ts
```

## Feature Module Pattern

Every feature follows:

```
features/<name>/
  hooks/          # data + business logic
  components/     # screens and UI pieces
  index.ts        # public exports
```

Screens are thin. Logic lives in hooks. Components receive data and callbacks.

## State Boundaries

| Concern | Where it lives |
|---------|----------------|
| Active workout | React state in `useWorkout` (lifted via context) |
| Programs, exercises, history | IndexedDB via `useIndexedDB` |
| UI tab | localStorage + URL hash, validated by `normalizeTab` |
| Programs / Exercises sub-view, "Show all programs", open day cards | Local `useState`, never stored |
| Built-in program definitions | Static array in `usePrograms.ts`, seeded to IDB |

## Navigation

[App.tsx](../src/App.tsx) owns the bottom tab bar: Workout, History, Progress. The active tab is stored in `localStorage` and mirrored to the hash. Nothing reads the hash. There is no router.

[normalizeTab](../src/tabs.ts) validates the saved value. Anything else, including the old `exercises` and `programs`, becomes `workout`. A restored active workout also forces `workout`.

Programs and Exercises are not tabs. [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) keeps `manageView` (`'programs' | 'exercises' | null`) in local state. The start screen links open it, a `← Back` header leaves it, and [ProgramScreen](../src/features/program/components/ProgramScreen.tsx) and [ExerciseScreen](../src/features/exercise/components/ExerciseScreen.tsx) are rendered unchanged inside. The active workout and the summary are checked first, so they always win. Back reloads programs and exercises so the start screen and day previews show the edits. The Workout tab stays highlighted, and tapping it does not close the sub-view.

The document does not scroll. [`.app-content`](../src/App.css) is the scroller, and `.app-nav` is `position: fixed`. A page wider than the phone makes iOS Safari un-fix that bar. See [bottom nav](bugs/bottom-nav-not-fixed.md) and [PWA](pwa.md).

## Workout Context

[WorkoutProvider](../src/features/workout/context/WorkoutContext.tsx) wraps the app so the active workout survives tab switches. `useWorkoutContext` exposes the same interface as [useWorkout](../src/features/workout/hooks/useWorkout.ts). The flow is [workout flow](workout-flow.md).

## Key Invariants

- A `WorkoutLog` is only written to IndexedDB when the user finishes the workout.
- Built-in programs cannot be deleted (checked by ID in `deleteProgram`).
- Multi-day programs keep a flat `exercises` array for backward compatibility (often empty when `days` is present).
- Exercise IDs are stable strings (e.g. `'hack-squat'`, `'angled-t-bar-row'`). Custom exercises get UUIDs.
