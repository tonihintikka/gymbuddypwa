# Storage

## IndexedDB

Defined in [src/services/db.ts](../src/services/db.ts).

- Database name: `gymtrack-db`
- Version: 1
- Object stores: `exercises`, `programs`, `workoutLogs`, `settings`
- Key path: `id` on all stores

The service exposes a singleton connection (`getDatabase`) and CRUD helpers (`saveItem`, `getAllItems`, `getItemById`, `deleteItem`).

## React Hook

[useIndexedDB](../src/hooks/useIndexedDB.ts) wraps the service:

- Loads all items on mount
- Exposes `items`, `loading`, `error`
- `saveItem` / `deleteItem` reload the list after mutation
- `getItem` is a direct lookup

## Built-in Program Seeding

[usePrograms](../src/features/program/hooks/usePrograms.ts) contains a static `builtInPrograms` array. See [programs](program.md).

[loadPrograms](../src/features/program/loadPrograms.ts) reads the saved programs, inserts missing templates and migrates existing built-ins in one IndexedDB transaction. It returns the committed records to the UI. Custom program IDs bypass migration. Existing flat-to-day and missing-target migrations still run.

### Changing a built-in template

A release can update the app while a phone still holds yesterday's program in IndexedDB. For example, the old 40+ Lower B starts with Hack Squat. The current default starts with Bird Dog and offers Lever Squat as a Hack Squat alternative.

1. Before editing a saved template, capture the affected rows from the last published version in Git. Include intermediate releases that a phone might have installed. For the 40+ lower days, append those rows to [previousLowerDays](../src/features/program/previousLowerDays.ts). Keep earlier entries so users can skip releases.
2. Update the template in [usePrograms](../src/features/program/hooks/usePrograms.ts). For changes outside the two lower days, extend [migrateBuiltInProgram](../src/features/program/migrateBuiltInProgram.ts) for the affected program and field. A new program ID already takes the insert path. Changing an exercise description in the bundled catalog requires no program migration.
3. Match the saved day against a published default before replacing its rows. Compare order, IDs, targets, rest times, notes and alternatives. A custom note or an explicitly empty alternative list can be a deliberate edit. Preserve edits and the other days. This operation writes to the programs store only. A change to row values uses the existing database schema.
4. Add a case with the old saved data and run `npm test -- src/features/program/__tests__`. Check an untouched day, an edited day and a second load of the upgraded record. Run the [same-origin upgrade test](testing.md#upgrade-from-the-previous-release) with the old and new builds. Check the preview and an active session separately. The session can still carry the row it copied at Start.

## Backup

A backup is one JSON file, not a fifth object store. Shape and merge rules: [backup and storage](backup-and-storage.md). The four stores above are what the file contains. `settings` holds `{ id: 'backup-meta', lastBackupAt }` after a successful export.

On startup [App.tsx](../src/App.tsx) calls `navigator.storage.persist()` when the origin is not already persisted.

## Active workout

`settings` also holds `{ id: 'activeWorkout', workout, activeExerciseIndex, recovery? }` while a workout is in progress. Same store, no `DB_VERSION` change. The record is deleted after a successful finish and after discard. It is not a row in `workoutLogs`. Code: [activeWorkoutStore](../src/features/workout/activeWorkoutStore.ts). The backup export skips it. See [workout flow](workout-flow.md).

## Preferences and temporary state

[App](../src/App.tsx) saves the last tab as `activeTab` in localStorage. [Progress](../src/features/progress/components/ProgressScreen.tsx) remembers the last exercise as `progressExerciseId`. Neither key is part of an IndexedDB backup.

The following stay outside the database.

- Unsubmitted set drafts and the selected duration for a future set. The current countdown has its own saved deadline.
- The active program. It is computed from `workoutLogs[].programId` on every start screen render ([workout flow](workout-flow.md)). "Show all programs", open day cards and the Programs/Exercises sub-view are local React state.

GymTrack has no user accounts or cloud sync.
