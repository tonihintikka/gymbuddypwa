# Wiki log

Append-only. Newest last. One heading per change so `grep "^## \[" wiki/log.md | tail -5` shows the latest entries.

`src/` is the source. Entries here record when the compiled pages were updated from that code.

## [2026-11-24] ingest | initial wiki compiled from the source

Architecture, data models, storage, workout flow, feature-module notes, and PWA. Written from the code, not from the planning docs under `docs/`.

## [2026-11-25] ingest | RIR tracking and set recommendations

`SetLog.rir` and `ProgramExercise.targetRir` shipped. Page: [rir-tracking.md](rir-tracking.md). The 5-day program seeds RIR 2–3.

## [2026-11-26] fix | bottom nav regression

The RIR column widened the logged-sets table and iOS Safari un-fixed the tab bar. Page: [bugs/bottom-nav-not-fixed.md](bugs/bottom-nav-not-fixed.md).

## [2026-11-26] lint | catalog aligned to src/features

Replaced double-bracket links with relative Markdown links. Split the feature notes into pages that match `src/features/`. Added this log and the conventions in [AGENTS.md](../AGENTS.md).

## [2026-11-26] fix | Log Set button wider than the form

`button { all: unset }` in [index.css](../src/index.css) beat `* { box-sizing: border-box }`, so `.log-set-btn` at `width: 100%` added its padding outside the grey form and the card. Buttons are border-box again. See [workout flow](workout-flow.md).

## [2026-11-26] fix | Log Set still wide in iOS Safari

WebKit does not honor a later `box-sizing` the way Chromium did, and `width: 100%` plus horizontal padding on a `<button>` paints past the form. Log Set now stretches inside the form with no horizontal padding. The injected `registerSW.js` never reloaded an installed PWA, so the old CSS stayed on screen. Registration in [main.tsx](../src/main.tsx) reloads when the new worker activates. Page: [safari-webkit.md](safari-webkit.md).

## [2026-11-27] ingest | backup file and persistent storage

History’s Backup & data screen exports every IndexedDB store to `gymbuddy-backup-YYYY-MM-DD.json` and can merge or replace from that file. Startup asks for persistent storage. Page: [backup-and-storage.md](backup-and-storage.md).

## [2026-11-27] fix | import the old history-only export

A top-level JSON array of workout logs is accepted as history only. Empty workouts are skipped unless the user unchecks that box. An unknown exercise id still imports and is labeled “Unknown exercise”.

## [2026-12-02] ingest | active workout persisted, update held during a workout

The in-progress workout is mirrored to `settings` (`activeWorkout`) and restored at start. The service worker uses `registerType: 'prompt'` and applies an update only when no workout or summary is open. Pages: [workout-flow.md](workout-flow.md), [pwa.md](pwa.md), [storage.md](storage.md), [safari-webkit.md](safari-webkit.md), [backup-and-storage.md](backup-and-storage.md).

## [2026-12-02] ingest | finish dialog, discard, save errors

Finish opens a dialog (save, keep training, discard with a second confirmation). A failed save keeps the workout and shows an inline error. `finishWorkout` no longer reads state inside an updater. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] ingest | timer counts from the workout start

The header timer and the summary duration both use `formatElapsed(workout.date)`. The header no longer restarts at 00:00:00 when the screen remounts. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] ingest | set form resets per exercise

The set form is keyed by active index plus exercise id. Weight starts from the exercise's own last set, reps stay after logging, a range target is no longer put into the number input. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] ingest | Last time row and shorter suggestion

`findLastSessionForExercise` and `LastSessionRow` show the previous session of an exercise under its header. `useSetRecommendation` became `useExerciseHistory`. The suggestion message states only the action and names the source date when it comes from an older workout. Pages: [workout-flow.md](workout-flow.md), [rir-tracking.md](rir-tracking.md).

## [2026-12-02] ingest | set progress against the target

The target line reads `2 of 3 sets` with a check mark at the target, and the button reads `Log set N`. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] fix | decimal comma and the summary after an update

Found in an installed PWA in the iOS simulator. "12,5" in the weight field did nothing, because WebKit rejects a comma in a number input and the decimal keypad on a comma region offers only ",". The weight field is now text and `parseWeightInput` accepts both separators. History edit parsed the weight with `parseInt`; it now uses `parseFloat`. Separately, a waiting service worker reloaded the page right after Save, so the summary never showed; `handleSaveWorkout` now holds updates before it saves. Pages: [workout-flow.md](workout-flow.md), [pwa.md](pwa.md).

## [2026-12-02] ingest | active program is derived

`findActiveProgram` returns the program of the newest saved workout that has a `programId`, or `null`. Nothing is stored. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] ingest | start screen opens on the active program, day preview

`WorkoutStartScreen` shows the active program's days as expandable cards. The header toggles a preview (`formatProgramExerciseLine`), only the Start button starts. "Show all programs" opens the old list. `usePrograms` and `useExercises` expose `reload`. The old separate day picker state remains only for multi-day programs chosen from the full list. Page: [workout-flow.md](workout-flow.md).

## [2026-12-02] ingest | three tabs, Programs and Exercises behind the start screen

The bottom bar is Workout, History, Progress. `normalizeTab` validates the saved tab. Programs and Exercises open as a `manageView` sub-view of `WorkoutScreen` with a Back header. The two nav icons are deleted. Pages: [architecture.md](architecture.md), [workout-flow.md](workout-flow.md), [program.md](program.md), [exercise.md](exercise.md).

## [2026-12-02] ingest | start screen, restored workout and storage notes

Documented the branch order in `WorkoutScreen` (active workout, summary, sub-view, start screen) and that the active program and sub-view state are not stored. An App test covers a restored workout over a saved History tab. Pages: [workout-flow.md](workout-flow.md), [storage.md](storage.md).

## [2026-12-02] fix | day-card header and text links had a filled background

`App.css` gives every `button` a primary background and a darker one on hover. `.day-card-header` and `.text-link` are buttons, so they rendered as blue blocks with dark or blue text on top. `Workout.css` now resets the background for both, hover included. Found in the browser at 375×812; the unit tests do not compute that style. Pages: none changed.

## [2026-12-02] fix | sub-view Back button and duplicate title

Tested on the iOS simulator as an installed PWA. The sub-view Back button rendered as a filled blue block, like the day-card header before it. It now uses `.text-link`. The `manage-title` span is removed because `ProgramList` and `ExerciseList` render their own h2. The same run confirmed: day preview opens without starting a workout, "62,5" logs as 62.5 kg, the summary shows while an update waits and the update applies after Done, and the start screen switches to the program just trained. Pages: none changed.

## [2026-12-02] fix | workout summary exercises laid out in a row

`History.css` had an unused `.exercise-summary` rule (`display: flex; justify-content: flex-end`) since `bd3c869`. It styled the workout summary, where the class is used, and pushed the first exercise off a phone screen. The rule is deleted. `WorkoutSummary.test.tsx` fails if any stylesheet other than Workout.css defines `.exercise-summary`. New pages: [testing.md](testing.md) and [bugs/global-css-leaks.md](bugs/global-css-leaks.md). Findings and the testing backlog: `docs/2026-12-02-simulator-findings-and-backlog.md`. `docs/archive/testing-instructions.md` uses the three-tab selectors.

## [2026-12-03] fix | exercise progress report

[Progress](progress.md) now skips workout days without the selected exercise. Cards show the latest matching day, including fractional weights, and select the corresponding chart. The tab remembers which exercise was open.

## [2026-12-03] ingest | edit program days and switch equipment

Documented permanent day edits and alternatives in [Programs](program.md), session-only equipment changes in [Workout flow](workout-flow.md) and their stored fields in [Data models](data-models.md).

## [2026-12-03] fix | log a set with the iPhone keypad open

[Workout flow](workout-flow.md) places Log set below Weight and Reps.

## [2026-12-04] fix | workout recovery and release checks

[Architecture](architecture.md) records who owns each stored value. [Testing](testing.md) covers the production build, offline resume, backup restore and the installed iPhone app. Earlier implementation plans are in the [archive](../docs/archive/README.md).

## [2026-12-09] ingest | exercise descriptions and aliases

`Exercise` gained optional `aliases` and bilingual `description` (`{ fi, en }`). All 71 built-ins have a description. Data only, not shown in the UI. Pages: [data models](data-models.md), [exercises](exercise.md).

## [2026-12-11] fix | Upgrade saved 40+ lower days

Program loading now migrates published lower-day defaults in IndexedDB. See [Changing a built-in template](storage.md#changing-a-built-in-template) for the migration and its regression tests.

## [2026-12-14] ingest | Guides for the 40+ program

All 28 exercises used across the five days and their alternatives have a movement guide in the day preview and active workout. See [Exercises](exercise.md#opening-an-exercise-guide).

## [2026-12-14] ingest | Mobile workout and rest timer

[Workout flow](workout-flow.md) covers position counting, set drafts and recovery after a restart. [Data models](data-models.md) records the optional fields. [Testing](testing.md#automated-iphone-workout) describes the installed PWA test.

## [2026-12-14] lint | Type the workout tests and exercise picker

The [workout screen tests](../src/features/workout/__tests__/workoutScreenFixture.tsx) share a typed context fixture. The [provider and hook](architecture.md) live in separate modules for React Fast Refresh. The [progress picker](../src/features/progress/components/ExercisePicker.tsx) accepts grouped exercises or the history hook's result.

## [2026-12-14] fix | Document the mobile workout release

[Release checks](testing.md#release-verification-on-2026-12-14) separate the installed iOS 26.1 result from the SpringBoard crash and the unresolved iOS 27.2 launch. [Lower B troubleshooting](pwa.md#when-lower-b-looks-out-of-date) distinguishes the installed build, the saved template and a workout already in progress. The [archive](../docs/archive/README.md) holds the original workout and illustration proposals. The [coding workflow](../AGENTS.md#workflow-for-every-change) starts with a documentation review and records expected behavior before implementation.

## [2026-12-14] ingest | Three movement previews

The [3D experiment](exercise.md#3d-exercise-guides) runs in a local HTML file. It has its own dependencies and tests. The app bundle and IndexedDB schema are unchanged.

## [2026-12-14] ingest | Interactive guides for the 40+ program

All 28 exercises now have [3D guides](exercise.md#3d-exercise-guides) and tappable thumbnails. The [offline checks](testing.md#3d-guides) cover all default and alternative movements.

## [2026-12-14] fix | Check joint angles before rendering exercise guides

The [3D generator](exercise.md#joint-angles) now checks the same poses before building the app, preview or thumbnails. [Regression tests](testing.md#3d-guides) cover joint errors that passed the length checks.

## [2026-12-15] ingest | Guides for the full exercise catalog

All 82 built-in IDs now have [3D guides](exercise.md#3d-exercise-guides). The [browser checks](testing.md#3d-guides) cover the full list and allow identical thumbnails to share one cached asset.

## [2026-12-15] fix | Align release and authoring instructions with the catalog

The [release checks](testing.md#catalog-checks-on-2026-12-15) distinguish the 28-movement SVG preview from the 82-entry app. The [coding guide](../AGENTS.md) now links to the shared 3D generator and the fallback workflow.

## [2026-12-15] fix | Wait for the replacement worker to finish installing

The [upgrade check](testing.md#catalog-checks-on-2026-12-15) waits for the installed worker, verifies the entry script on the first reopen and checks the saved workout. The app still defers updates during a workout.

## [2026-12-15] fix | Open guides and edit custom exercises in the library

The [library](exercise.md#exercise-library) and [workout picker](workout-flow.md) share a searchable list. Custom exercises keep their IDs when edited. The [offline check](testing.md#exercise-library-checks) covers guide previews and the saved record after a rename.

## [2026-12-15] fix | Rest the hip thrust arms on the bench

The hip thrust arms stay on the bench for the whole lift. The elbow check now rejects the same bend folded up over the shoulders, and the palm lies flat instead of rolling the thumb into the pad. Other exercises keep their arm paths. The hip thrust thumbnail is regenerated. The hand-drawn SVG fallback was already a side view with the arms down and is unchanged.

## [2026-12-15] fix | Hold the hip thrust bar across the hips

The hip thrust guide uses a barbell in the hip crease. The hands keep an overhand grip just outside the hips, and the elbows bend out and down. The joint check requires the hands to stay on that bar. The setup text, thumbnail and side-view fallback match the bar.

## [2026-12-15] fix | Rest the hip thrust bar on the pelvis

The bar center is lifted to the front of the pelvis and thighs, using the shirt, pelvis oval and thigh tube plus the rod radius. It touches that surface at the bottom and at the top and no longer passes through the mesh. A mesh check rejects a bar moved back into the hips.

## [2026-12-17] ingest | Chest-supported lateral raise machine

[Sivunosto laitteessa](exercise.md#opening-an-exercise-guide) is an alternative to the dumbbell lateral raise on Day 3 and on the push day. The [3D guide](../tools/motion3d/limbs.mjs) uses a seat, a chest pad and two handled levers. Existing rows that have not set alternatives receive the new choice when the program loads.

## [2026-12-17] fix | Keep the active set input visible on iPhone

The [iPhone set entry fix](bugs/ios-set-entry-focus.md) keeps the active field visible after the viewport moves and preserves focus on submit. The [Upper B checks](testing.md#set-entry-with-a-keyboard) cover a third set with two rows of previous results.
