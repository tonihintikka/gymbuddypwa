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

Expand a day or open the current exercise and tap **Exercise guide** (Liikeohje). The guide follows the selected exercise, including a substitute. The 40+ template has 29 positions across five days and 28 distinct illustrated movements when alternatives are included.

| Available content | Expanded day | Active workout |
| --- | --- | --- |
| Setup and scene | Illustrated guide | Movement thumbnail and illustrated guide |
| Description only | No guide button | Dumbbell icon and text guide |
| Neither | No guide button | Dumbbell icon without a guide button |

[Training.css](../src/features/workout/components/Training.css) hides the thumbnail or icon on very short screens. The [active screen](../src/features/workout/components/ActiveWorkoutScreen.tsx) uses the description in the current language when an illustration is missing. Custom exercises keep their own names.

The [illustrated guide](../src/features/exercise/guides/guide.ts) opens on a still frame. Play one repetition, pause or drag the slider. Tap a thumbnail or the text button to open the same guide. Each 3D model offers five views. Closing the guide returns focus to its button and keeps the set form intact. The diagrams show the movement schematically. Machine geometry can vary by model.

## Adding a guide

Follow the [movement guide instructions](../tools/motion/README.md). The app checks the same exercise ID in [setup](../src/features/exercise/guides/content.ts) and [scenes](../src/features/exercise/guides/scenes.ts). The recipe tool creates previews. The production renderer reads the bundled TypeScript tables. Editing a guide under an existing ID needs no program migration. If a program row also changes, follow [the template migration procedure](storage.md#changing-a-built-in-template).

## 3D exercise guides

The 40+ program has 28 distinct movements including alternatives. [GuideButton](../src/features/exercise/guides/GuideButton.tsx) uses a small WebP image generated from the same model with default proportions. The [service worker](../vite.config.ts) caches the images and the separate player bundle. The first open imports the [player](../tools/motion3d/player.mjs). Guides reuse a single WebGL context. Closing a guide stops playback and releases the model.

Rotate by dragging, select one of five angles or zoom. Tap 1× to slow playback to half speed. The joint overlay and five lengths illustrate a model. Lengths reset on reload. Machine shapes are schematic. The app does not infer a person's joint centres or equipment settings.

If WebGL 2 or the player is unavailable, the [SVG animation](../src/features/exercise/guides/scenes.ts) still works. Exercises with only a description keep the text guide and generic icon in the workout. See [authoring instructions](../tools/motion3d/README.md) for the shared IDs, generator and checks. Adding artwork under existing IDs leaves the program data and IndexedDB schema unchanged.
