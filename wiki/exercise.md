# Exercises

Catalog of movements. Built-ins are compiled into the app. Custom exercises are rows in IndexedDB.

## Source

- [useExercises](../src/features/exercise/hooks/useExercises.ts) — `defaultExercises` plus custom rows from the `exercises` store.
- [ExerciseScreen](../src/features/exercise/components/ExerciseScreen.tsx) and [ExerciseList](../src/features/exercise/components/ExerciseList.tsx).
- [useExerciseFilters](../src/features/exercise/hooks/useExerciseFilters.ts) and [exerciseText](../src/features/exercise/exerciseText.ts) handle filtering and bilingual search.
- [AddExerciseDialog](../src/features/exercise/components/AddExerciseDialog.tsx) opens the [custom exercise form](../src/features/exercise/components/AddExerciseForm.tsx).

## Exercise library

Open **Edit exercises** (Liikekirjasto) from the Workout start screen. Search by Finnish or English name or by an alias such as `RDL`. **Filters** narrows the list by muscle group and category and can group variations by base exercise. Tap a built-in row to open its guide. Closing it returns you to the same list and search.

**Add Exercise** (Lisää liike) creates a custom exercise. Give it a name and optionally add a muscle group, category and written guide. **More details** contains search aliases, body side, base exercise and a second language for the guide. If you enter one language, the workout shows that text in both locales. A custom exercise uses a dumbbell icon.

After adding an exercise, the **Custom** (Omat) list opens. Tap a row to edit it. Saving keeps its UUID, so programs and workout logs still refer to the same exercise. Deletion requires confirmation and can leave an unknown exercise in older records. Built-in exercises are read-only.

During a workout the [add dialog](../src/features/workout/components/AddExerciseToWorkoutDialog.tsx) uses the same list. Tap the name or picture to preview an available guide. Only **Add** appends the exercise.

## Rules

- A built-in id is a stable string (`bench-press`, `hack-squat`). The array in `useExercises` is the list.
- Custom exercises are loaded with [useIndexedDB](../src/hooks/useIndexedDB.ts) on `STORES.EXERCISES` and merged at runtime. They are not in the source array.
- Filters are muscle group, category, and grouping by `baseExercise`.
- Every built-in exercise carries an optional bilingual `description` (`{ fi, en }`) with short technique and safety cues, and some carry `aliases` (alternative English names). The library and workout pickers search those aliases. See [data models](data-models.md).
- The same catalog feeds [program editors](program.md) and the add-exercise dialog during a [workout](workout-flow.md).

Shape of an `Exercise`: [data models](data-models.md).

## Opening an exercise guide

Expand a day or open the current exercise and tap **Exercise guide** (Liikeohje). The guide follows the selected exercise, including a substitute. The 40+ template has 29 positions across five days and 29 distinct illustrated movements when alternatives are included. Day 3 offers the chest-supported lateral raise machine in place of the dumbbell lateral raise.

| Available content | Expanded day | Active workout |
| --- | --- | --- |
| Setup and scene | Illustrated guide | Movement thumbnail and illustrated guide |
| Description only | No guide button | Dumbbell icon and text guide |
| Neither | No guide button | Dumbbell icon without a guide button |

[Training.css](../src/features/workout/components/Training.css) hides the thumbnail or icon on very short screens. The [active screen](../src/features/workout/components/ActiveWorkoutScreen.tsx) uses the description in the current language when an illustration is missing. Custom exercises keep their own names.

The [illustrated guide](../src/features/exercise/guides/guide.ts) opens on a still frame. Play one repetition, pause or drag the slider. Tap a thumbnail or the text button to open the same guide. Each 3D model offers five views. Closing the guide returns focus to its button and keeps the set form intact. The diagrams show the movement schematically. Machine geometry can vary by model.

## Adding a guide

Use the same catalog ID in the [bilingual setup text](../src/features/exercise/guides/content.ts), [3D recipe](../tools/motion3d/moves.json) and [SVG scenes](../src/features/exercise/guides/scenes.ts). Follow the [3D workflow](../tools/motion3d/README.md) to generate the fallback and thumbnail. The [original SVG instructions](../tools/motion/README.md) cover hand-drawn diagrams. Editing a guide under an existing ID needs no program migration. If a program row also changes, follow [the template migration procedure](storage.md#changing-a-built-in-template).

## 3D exercise guides

The 83 built-in exercise IDs use 76 distinct rig names. Several exercises share a model. For example, `push-up` and `push-ups` use the same motion so older programs can keep their IDs. The IronFit and PRIMAL chest presses share a schematic press path. The drawings do not specify the dimensions of either machine.

[Motion families](../tools/motion3d/families.mjs) dispatch each additional rig to its pose and equipment functions. [The projection script](../tools/motion3d/project.mjs) samples these models at five points and stores lines for the SVG fallback. Entries that use an existing drawing, such as the two face pulls, reuse that drawing. The fallback runs without Three.js.

[GuideButton](../src/features/exercise/guides/GuideButton.tsx) uses a small WebP image generated from the same model with default proportions. The [service worker](../vite.config.ts) caches the images and the separate player bundle. The first open imports the [player](../tools/motion3d/player.mjs). Guides reuse a single WebGL context. Closing a guide stops playback and releases the model.

Rotate by dragging, select one of five angles or zoom. Tap 1× to slow playback to half speed. The joint overlay and five lengths illustrate a model. Lengths reset on reload. Machine shapes are schematic. The app does not infer a person's joint centres or equipment settings.

If WebGL 2 or the player is unavailable, the [SVG animation](../src/features/exercise/guides/scenes.ts) still works. Exercises with only a description keep the text guide and generic icon in the workout. If the thumbnail alone fails to load, its button displays a still SVG frame.

### Joint angles

The app build, HTML preview and thumbnail generator call the same [pose checks](../tools/motion3d/pose.mjs). Each movement runs at 101 points in the cycle for the default proportions and all 32 combinations of the five slider endpoints. The [angle limits](../tools/motion3d/limits.mjs) apply to the model. A free foot follows the shin. On the leg press the foot follows the plate, whose angle is independent of the rail.

The elbow limit is the angle between the bones, so the same bend folded the other way still passes. Curls and pushdowns also check the bend direction. Hip thrust keeps both hands on the bar in the hip crease, and the elbow must bend out and down rather than up over the shoulder. The bar center stays at least one rod-radius outside the pelvis and thigh surface. The wrist limit includes the overhand thumb angle. Other exercises keep their own arm paths.

A failed check stops generation and identifies the movement, phase and proportions. Joint errors also name the side, angle and accepted range. Review the [rendered motion](../tools/motion3d/README.md) for collisions and grip placement. Sampling can miss an error between frames.
