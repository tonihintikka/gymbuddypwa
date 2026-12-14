# Exercises

Catalog of movements. Built-ins are compiled into the app. Custom exercises are rows in IndexedDB.

## Source

- [useExercises](../src/features/exercise/hooks/useExercises.ts) — `defaultExercises` plus custom rows from the `exercises` store.
- [ExerciseScreen](../src/features/exercise/components/ExerciseScreen.tsx) and [ExerciseList](../src/features/exercise/components/ExerciseList.tsx).
- [useExerciseFilters](../src/features/exercise/hooks/useExerciseFilters.ts), [FilterChips](../src/features/exercise/components/FilterChips.tsx), [FiltersBottomSheet](../src/features/exercise/components/FiltersBottomSheet.tsx).
- [AddExerciseForm](../src/features/exercise/components/AddExerciseForm.tsx) creates a custom exercise (UUID, `isCustom: true`).

The Exercise screen opens from the Workout tab start screen ("Edit exercises"). There is no Exercises tab; see [architecture](architecture.md).

## Rules

- A built-in id is a stable string (`bench-press`, `hack-squat`). The array in `useExercises` is the list.
- Custom exercises are loaded with [useIndexedDB](../src/hooks/useIndexedDB.ts) on `STORES.EXERCISES` and merged at runtime. They are not in the source array.
- Filters are muscle group, category, and grouping by `baseExercise`.
- Every built-in exercise carries an optional bilingual `description` (`{ fi, en }`) with short technique and safety cues, and some carry `aliases` (alternative English names). The active workout uses descriptions in guides and searches aliases in the equipment picker. See [data models](data-models.md).
- The same catalog feeds [program editors](program.md) and the add-exercise dialog during a [workout](workout-flow.md).

Shape of an `Exercise`: [data models](data-models.md).

## Opening an exercise guide

In the 40+ program, expand a day or open a workout and select **Exercise guide**. The guide uses the selected exercise ID, including today's substitute. Its diagram starts still. Play one repetition or scrub between the endpoints. Close returns focus to the button and preserves the set form. On devices using Finnish the button reads **Liikeohje**. The illustrations show the movement schematically; machine geometry varies by model. The [poses](../src/features/exercise/guides/scenes.ts), [setup cues](../src/features/exercise/guides/content.ts) and catalog descriptions ship with the offline app.

## Standalone 3D prototype

The [preview tool](../tools/motion3d/README.md) uses the existing exercise IDs, setup text and SVG fallback. Its [recipes](../tools/motion3d/moves.json) drive separate 3D models for Goblet Squat, Hack Squat and Bird Dog. The five length controls affect the illustrated skeleton only. They leave no measurements in storage. The production PWA still uses the SVG guides.
