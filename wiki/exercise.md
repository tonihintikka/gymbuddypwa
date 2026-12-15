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

Expand a program day and select **Exercise guide**. In the workout, tap the same button or the thumbnail. Both open the [guide](../src/features/exercise/guides/guide.ts) for the current exercise, including a substitute. The guide starts still. Play one repetition, pause or drag the slider. Closing the guide returns focus to the opener and keeps the set form intact.

## 3D exercise guides

All 82 built-in exercise IDs have guides. The 40+ program uses 28 of them, including alternatives. Several exercises share a model. For example, `push-up` and `push-ups` use the same motion so older programs can keep their IDs. The IronFit and PRIMAL chest presses share a schematic press path. The drawings do not specify the dimensions of either machine.

[Motion families](../tools/motion3d/families.mjs) dispatch each additional rig to its pose and equipment functions. [The projection script](../tools/motion3d/project.mjs) samples these models at five points and stores lines for the SVG fallback. Entries that use an existing drawing, such as the two face pulls, reuse that drawing. The fallback runs without Three.js.

[GuideButton](../src/features/exercise/guides/GuideButton.tsx) uses a small WebP image generated from the same model with default proportions. The [service worker](../vite.config.ts) caches the images and the separate player bundle. The first open imports the [player](../tools/motion3d/player.mjs). Guides reuse a single WebGL context. Closing a guide stops playback and releases the model.

Rotate by dragging, select one of five angles or zoom. Tap 1× to slow playback to half speed. The joint overlay and five lengths illustrate a model. Lengths reset on reload. Machine shapes are schematic. The app does not infer a person's joint centres or equipment settings.

If WebGL 2 or the player is unavailable, the [SVG animation](../src/features/exercise/guides/scenes.ts) still works. Exercises with only a description keep the text guide and generic icon in the workout. See [authoring instructions](../tools/motion3d/README.md) for the shared IDs, generator and checks. Adding artwork under existing IDs leaves the program data and IndexedDB schema unchanged.

### Joint angles

The app build, HTML preview and thumbnail generator call the same [pose checks](../tools/motion3d/pose.mjs). Each movement runs at 101 points in the cycle for the default proportions and all 32 combinations of the five slider endpoints. The [angle limits](../tools/motion3d/limits.mjs) apply to the model. A free foot follows the shin. On the leg press the foot follows the plate, whose angle is independent of the rail.

A failed check stops generation and identifies the movement, phase and proportions. Joint errors also name the side, angle and accepted range. Review the [rendered motion](../tools/motion3d/README.md) for collisions and grip placement. Sampling can miss an error between frames.
