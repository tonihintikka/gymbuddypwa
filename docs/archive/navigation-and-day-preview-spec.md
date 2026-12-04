# Navigation and day preview: spec

Date: 2026-12-02. Status: approved for implementation on branch `feature/navigation-day-preview`, which starts from the tip of `feature/workout-session-flow`.

This spec covers the bottom navigation and the Workout tab's start screen. It builds on the unpushed work in [workout-session-flow-spec.md](workout-session-flow-spec.md), in particular the restored in-progress workout. The active workout screen itself does not change.

What the code does today, checked on 2026-12-02:

- [App.tsx](../../src/App.tsx) renders five bottom tabs: Workout, Exercises, Programs, History, Progress. The tab id is read from `localStorage` (`activeTab`) with no validation, and written back together with `window.location.hash`. The hash is only written. Nothing reads it.
- [WorkoutStartScreen](../../src/features/workout/components/WorkoutStartScreen.tsx) lists every program with a search box. Tapping a program with `days` opens a separate day picker view ("Select a day to start"). Tapping a program without `days` starts it at once. In the day picker the whole `li.day-card` has an `onClick` that starts the workout, next to a "Start Day" button that does the same. A day card shows the day name, description, exercise count and the target RIR range. It does not show the exercises.
- "Start Empty Workout" is the first, full-size element of the start screen.
- Only one built-in program has `days` (`five-day-40plus` in [usePrograms.ts](../../src/features/program/hooks/usePrograms.ts)). The other built-ins, and every program a user creates, keep one flat `exercises` list. [ProgramDetail](../../src/features/program/components/ProgramDetail.tsx) lists the flat list only.
- [WorkoutScreen](../../src/features/workout/components/WorkoutScreen.tsx) renders the active workout when `currentWorkout` is set, the summary after Finish, and otherwise the start screen. The restored workout from the previous branch ([activeWorkoutStore.ts](../../src/features/workout/activeWorkoutStore.ts), `restoreActiveWorkout` in [useWorkout](../../src/features/workout/hooks/useWorkout.ts)) fills `currentWorkout` before the first render, and App switches to the Workout tab.

Read first: [wiki/workout-flow.md](../../wiki/workout-flow.md), [wiki/program.md](../../wiki/program.md), [wiki/exercise.md](../../wiki/exercise.md), [wiki/architecture.md](../../wiki/architecture.md), [wiki/safari-webkit.md](../../wiki/safari-webkit.md).

## Priorities

| # | Change | Why |
|---|--------|-----|
| 1 | Derive the active program from the last saved workout | The start screen should open on what the user is training, without a setting to maintain. |
| 2 | Start screen shows the active program and its days | Today the user taps through a program list and a day picker every session. |
| 3 | Day preview, and Start only on the Start button | A tap on a day card starts a workout today, so the user cannot look before committing. |
| 4 | Three bottom tabs, with Programs and Exercises behind the start screen | Five tabs for a screen used a few times per session. Management is rare. |

Do them in this order. Each one is its own commit. Sections 1 and 2 can land before 3 and 4 without breaking anything.

## 1. Active program

The active program is derived. There is no setting, no new field and no write.

Definition: the active program is the program of the most recent workout in `workoutLogs` that has a `programId`.

Requirements:

- Add a pure function `findActiveProgram(logs: WorkoutLog[], programs: Program[]): Program | null`, for example in `src/features/workout/activeProgram.ts`, next to [rir.ts](../../src/features/workout/rir.ts).
- Sort by `date` descending, the same way `findLastSessionForExercise` does (`new Date(log.date)`, because backups restore dates as strings).
- Skip a log with no `programId`. These are empty workouts.
- Take the first remaining log. If no program in `programs` has that `programId` (deleted program), the result is `null`. Do not fall through to the next-older log. A deleted program means the same as no history: show everything.
- Return `null` when no log has a `programId` (first launch, or only empty workouts).
- The active workout is not a source. It is not in `workoutLogs` (see [workout-session-flow-spec.md](workout-session-flow-spec.md), section 1).
- Starting a workout from another program does not change the active program until that workout is saved. A discarded workout changes nothing. A workout saved with no logged sets cannot exist, because Finish refuses to save an empty workout.
- The start screen reads `workoutLogs` each time it is shown, not only on mount. After the summary closes and the start screen returns, the new workout must count. See section 2 for how.
- Ties on `date` are not defined. Any of the tied logs may win.

Acceptance:

- Logs: Push day (program A, 10 Nov), Upper (program B, 12 Nov), empty workout (13 Nov). Active program is B.
- Logs: only empty workouts. Active program is `null`.
- Latest log points to a deleted program. Active program is `null`, even though an older log points to a live program.
- Save a workout from program B while A is active. Back on the start screen, B is active.

## 2. Start screen

### 2.1 Active-program view

Shown when `findActiveProgram` returns a program and "Show all programs" is off.

Layout, top to bottom:

1. Heading: the program name. Under it, the program description when there is one.
2. One card per day (section 3), in `program.days` order.
3. A text-style link "Show all programs" under the cards.
4. A secondary "Start empty workout" button. It is smaller than the day Start button: text-style or outlined, not filled with the primary colour. It stays visible without scrolling on a 375×812 screen when the program has up to five collapsed day cards.
5. The links "Change program / Edit programs" and "Edit exercises" (section 4.2).

A program without `days` (flat) shows one card. Its title is "All exercises", its count is `program.exercises.length`, and Start calls `onStartProgram(program.id)` with no day, as today.

Requirements:

- Do not pre-select or highlight a day. The app does not guess "today's day".
- The program list, the search box and the day-picker view stop being the first thing the user sees. The old day picker view (`selectedProgram` state in `WorkoutStartScreen`) is removed. Its job moves into the day cards.

### 2.2 Full list

"Show all programs" switches to today's list: the search box, one row per program, "Select Day" or "Start" per row, and the day picker for multi-day programs.

Requirements:

- Keep the current list markup, the filter and the empty-state text. Add a link "Back to {active program name}" at the top, only when an active program exists.
- "Show all" is local component state in `WorkoutStartScreen`. It is not written to `localStorage` or IndexedDB. Reloading, leaving the tab or finishing a workout returns to the active-program view.
- The day picker opened from the full list keeps working as today, with one change: its day cards use the same expandable card as section 3, so there is one day-card component.
- When there is no active program (first launch or deleted program), the full list is the start screen and the "Back to" link is absent. The "Start empty workout" button is the same smaller secondary button in both views.

### 2.3 Data loading

- `WorkoutStartScreen` receives `activeProgram: Program | null` and `exercises: Exercise[]` as props. [WorkoutScreen](../../src/features/workout/components/WorkoutScreen.tsx) computes the active program with `findActiveProgram`.
- `WorkoutScreen` reads `workoutLogs` with `useIndexedDB(STORES.WORKOUT_LOGS)` and calls `loadItems` in the effect that now runs when `!currentWorkout && !workoutComplete`. That effect is the right trigger for logs.
- Fix a related bug on the way. That same effect calls `refreshPrograms` from a second `useIndexedDB(STORES.PROGRAMS)` instance, which does not update the `programs` that `usePrograms` returns. Expose a `reload` from `usePrograms` (and from `useExercises` if it has none) and call those instead. Without this, a program edited in section 4 shows stale in the start screen.
- While programs or logs are loading, show the existing "Loading programs..." state. Do not flash the full list and then switch to the active-program view.

Acceptance:

- First launch (no logs): full list, as today, with "Start empty workout" as a smaller button.
- After one saved Upper workout: reload, the start screen shows Upper and its days. "Show all programs" shows the list. Reload again, back to Upper.
- Start Lower from the full list, log a set, Finish, close the summary: the start screen shows Lower.
- Delete the active program (custom programs only; built-ins cannot be deleted, see `deleteProgram` in [usePrograms.ts](../../src/features/program/hooks/usePrograms.ts)): the full list shows, no error.
- The start screen at 375 px has no horizontal scroll.

## 3. Day preview

Each day card expands in place to show what the day contains.

Requirements:

- A day card has a header row (day name, description, exercise count, RIR range, as in the current card) and a Start button. Tapping the header row toggles the preview. The header is a `button` with `aria-expanded` and `aria-controls`, so it works with a keyboard and a screen reader. Do not leave an `onClick` on the `li`.
- The Start button calls `onStartProgram(programId, dayId)`. Nothing else starts a workout: remove the `li onClick` that does it today, and make sure a tap on the header does not reach the Start handler.
- The preview is a list, one line per exercise, in the day's order: `{exercise name} {targetSets} × {targetReps}, RIR {targetRir}`. Example: `Squat 3 × 8–12, RIR 3`.
- Name comes from `exercises` by `exerciseId`. If the exercise no longer exists, show the raw `exerciseId`. Do not hide the line.
- Format of the targets, from [ProgramExercise](../../src/types/models.ts) (`targetSets`, `targetReps` string, `targetRir`, all optional):
  - Sets and reps: `3 × 8–12`. Replace the ASCII hyphen in a range such as `8-12` with an en dash, as the example shows. Keep other values as typed (`max`, `30-60s` becomes `30–60s`).
  - Only sets known: `3 sets`. Only reps known: `8–12 reps`. Neither: the name alone.
  - RIR: `, RIR 3` when `targetRir` is set, nothing otherwise. Old templates have no RIR, so many lines will have none.
- No weights and no last-session data in the preview. That is decided: the active screen already has the "Last time" row.
- Several cards may be open at once. Collapsed is the default on every render of the start screen. The open state is local and not persisted.
- Expanding a card must not move the Start button off screen on a 375×812 screen for a day of up to eight exercises. If it would, the preview scrolls with the page (`.app-content`), not inside the card.
- Flat (single-day) programs: the single card from section 2.1 expands the same way and lists `program.exercises`. For the built-ins that keep several workouts in one flat list with `notes: 'Workout 1'` (for example `three-day-split`), the preview shows the whole list in stored order and appends the note in plain text after the line. This repeats what the program already does when started today (it logs every flat exercise) and is not changed here.
- Pure formatting goes in one function, for example `formatProgramExerciseLine(exercise, name)` in `src/features/workout/`, with a unit test next to [rir.test.ts](../../src/features/workout/__tests__/rir.test.ts).

Acceptance:

- Tap the Upper day card header: the exercises appear, the workout does not start. Tap again: the list collapses.
- Tap Start on a collapsed card: the workout starts for that day, with that day's exercises.
- A line for `{ targetSets: 3, targetReps: '8-12', targetRir: 3 }` on Squat reads `Squat 3 × 8–12, RIR 3`. A line with only `targetReps: 'max'` reads `Pull-ups max reps`.
- A flat program shows one expandable card with all its exercises.

## 4. Navigation

### 4.1 Three tabs

- The bottom bar has Workout, History, Progress, in that order.
- Remove the Exercises and Programs buttons from [App.tsx](../../src/App.tsx), and the `exercises` and `programs` branches in `<main>`. Remove the two nav icons (`public/icons/nav-exercises.svg`, `nav-programs.svg`) once nothing references them. Check the service worker precache config before deleting.
- `.app-nav button { flex: 1 }` already spreads buttons evenly. No CSS change is expected. The WebKit rules in [wiki/safari-webkit.md](../../wiki/safari-webkit.md) stay.
- `activeTab` is validated when it is read. Allowed values: `workout`, `history`, `progress`. Any other saved value, including `exercises` and `programs`, becomes `workout`. A restored active workout also forces `workout`, as today.
- The hash: nothing reads it today, so no route can currently land on `#exercises` or `#programs` from a link. Keep writing `#{activeTab}`. If an implementation later starts reading the hash, it must go through the same validation. Add the validation as a small pure function (for example `normalizeTab(value: unknown): Tab`) and test it with `'exercises'`, `'programs'`, `'#programs'`, `null` and garbage.

### 4.2 Reaching Programs and Exercises

Choice: a sub-view inside the Workout tab, opened from the start screen, with a back button. Not a new tab, not a route.

Why this and not the alternatives:

- There is no router ([wiki/architecture.md](../../wiki/architecture.md)). A sub-view is one `useState` in [WorkoutScreen](../../src/features/workout/components/WorkoutScreen.tsx) and needs no new dependency, no URL scheme and no change to the tab bar.
- [ProgramScreen](../../src/features/program/components/ProgramScreen.tsx) and [ExerciseScreen](../../src/features/exercise/components/ExerciseScreen.tsx) already work as stand-alone screens with no props. They are reused as they are.
- A modal or full-screen overlay would add focus handling and a second scroll container, which the iOS nav rules in [wiki/safari-webkit.md](../../wiki/safari-webkit.md) make risky.
- Putting them under History or Progress would mix editing with read-only screens.

Requirements:

- `WorkoutScreen` gets local state `manageView: 'programs' | 'exercises' | null`. It is checked after the `currentWorkout` and `workoutComplete` branches, so an active workout and the summary always win.
- The start screen has two text links under the day cards: "Change program / Edit programs" (sets `manageView` to `programs`) and "Edit exercises" (sets it to `exercises`). One level, no intermediate menu. The first label keeps the words "Change program" so the user finds it from the old Programs tab.
- In a sub-view, a header row shows `← Back` and the name ("Programs" or "Exercises"). Back clears `manageView` and the start screen returns. Do not reuse `.back-button` styles from the day picker unless they fit. ProgramScreen has its own inner back button from the program detail to its list (`onBack` in `ProgramDetail`). The two backs must not be confused: the header Back leaves the sub-view entirely, the inner one goes up one level.
- When returning, call the reload functions from section 2.3 so renamed or added programs and exercises show in the start screen and in day previews.
- `manageView` is not persisted. A reload opens the start screen.
- The Workout tab stays highlighted in the bottom bar while a sub-view is open. Tapping the already active Workout tab does nothing (it does not close the sub-view). Back is the only way out. Accepted limitation, to keep the change small.
- The sub-views are unreachable during a workout, because the start screen is not rendered then. If a workout is restored while a sub-view is open (not possible at app start, where restore runs first), the active workout screen wins.

Acceptance:

- Workout tab, "Change program / Edit programs": the full program screen. Add an exercise to a program, press Back twice (detail to list, list to start screen): the day preview of that program includes the new exercise.
- Set `localStorage.activeTab` to `exercises`, reload: Workout tab, start screen.
- Set `localStorage.activeTab` to `programs` and the hash to `#programs`, reload: Workout tab.
- The bottom bar shows three buttons and `aria-current="page"` is on exactly one.

## 5. Interaction with the restored workout

- An active (restored or just started) workout always renders the active workout screen in the Workout tab. The start screen, the full list, the previews and the sub-views are not rendered. [WorkoutScreen](../../src/features/workout/components/WorkoutScreen.tsx) already checks `currentWorkout && !workoutComplete` first. Keep that order, and put every new branch below it.
- App start with a stored `activeWorkout`: `restoreActiveWorkout` runs after `initDatabase`, App sets the tab to `workout` and renders. The loading state of section 2.3 must not render the start screen even for one frame while the restore is pending. Today `initialized` is set only after the restore, so no change is needed. Keep it that way.
- A workout that is not finished is not a source for the active program (section 1). A user who starts Lower, reloads, and resumes still sees Upper as active on the start screen after discarding. After saving, Lower is active.
- Tab switching during a workout: History and Progress stay reachable. Returning to Workout shows the active workout screen, never the start screen.
- Section 4 adds no storage. The `activeWorkout` record in `settings` is untouched.

Acceptance:

- Start a day, log a set, reload: the active workout screen, not the start screen, with `manageView` and "Show all" reset.
- Start a day, go to History, back to Workout: the active workout screen.
- Discard the workout: the start screen with the previous active program.

## 6. Data and storage

No data model migration.

- `DB_VERSION` stays 1 in [db.ts](../../src/services/db.ts). No new store, no new index, no new field on `Program`, `WorkoutLog` or in `settings`.
- The active program is computed from `workoutLogs[].programId` on every start screen render. The preview reads `program.days` and `program.exercises` and the `exercises` store.
- No backup format change. Export, merge and replace behave as before. An imported backup changes the active program by changing the newest log, which is the intended result.
- `localStorage` keeps one key, `activeTab`, with a narrower set of allowed values.

## 7. Tests

Unit:

- `findActiveProgram`: cases from section 1, plus string dates and an empty `logs`.
- `formatProgramExerciseLine`: cases from section 3 (full, sets only, reps only, neither, hyphen to en dash, no RIR, missing exercise).
- `normalizeTab`: cases from section 4.1.

Component, in the style of [WorkoutStartScreen.test.tsx](../../src/features/workout/components/__tests__/WorkoutStartScreen.test.tsx):

- Replace the tests that assume the program list is the first view and that a day card or program row click starts a workout (`calls onStartProgram when a program item is clicked`, `shows day selection for multi-day programs`, `can go back from day selection`, `starts the selected day...`) with equivalents for the new flow. Keep the filter, loading, empty-state and "Start empty workout" tests, updated for the new button text and size class.
- New: active view lists all days; header tap expands and does not call `onStartProgram`; Start calls it with `(programId, dayId)`; flat program shows one card; "Show all programs" shows the list and "Back to" returns; no active program shows the list with no "Back to".
- [WorkoutScreen.test.tsx](../../src/features/workout/__tests__/WorkoutScreen.test.tsx): "Change program / Edit programs" opens the Programs screen and Back returns to the start screen. With a `currentWorkout` set, the active screen renders and the links are absent.

App level: a render test with `localStorage.activeTab = 'programs'` shows the workout start screen and three nav buttons.

Bottom nav contract: [bottomNav.contract.test.ts](../../src/layout/bottomNav.contract.test.ts) reads CSS text only. None of its current assertions (`position: fixed`, safe-area padding, no `100vw`, scrolling main column, sets table scroll) depend on the number of tabs, so they should keep passing without edits. The test does need two additions, because it is the guard for this layout:

- Read [App.tsx](../../src/App.tsx) as text and assert the nav contains exactly three `<button` elements with the labels Workout, History, Progress, and no `nav-exercises` or `nav-programs`.
- Assert `.app-nav button` still has `flex: 1`, since three buttons now rely on it to fill the bar.

If an implementation moves the nav markup out of `App.tsx`, point the first assertion at the new file.

## Not in scope

Leave these out. They were considered and rejected, or left for later.

- Rest timer. Decided against, for simplicity.
- Automatic "next day" suggestion, or any guess about which day is today.
- An explicit "set as active program" setting or button. The active program stays derived.
- Last-session weights in the day preview.
- Persisting "Show all programs", expanded cards or the sub-view.
- A router, deep links to Programs or Exercises, or reading the URL hash.
- Closing the sub-view by tapping the Workout tab.
- Fixing [ProgramDetail](../../src/features/program/components/ProgramDetail.tsx) so it shows `days` for multi-day programs. It lists the flat list only today.
- Any change to the active workout screen, the summary or the finish flow.

## Constraints

- Follow [AGENTS.md](../../AGENTS.md): update `wiki/architecture.md` (navigation, state boundaries), `wiki/workout-flow.md` (start screen, active program, preview), `wiki/program.md` and `wiki/exercise.md` where they mention the tabs, add entries to `wiki/log.md`, and add a line to `CHANGELOG.md`.
- No new dependencies. Package installs on this machine run with a 7-day release-age quarantine and no install scripts.
- `npm test`, `npm run lint` and `npm run build` pass at the end. Existing tests are updated only where this spec changes the behaviour they check.
- Keep the WebKit layout rules in [wiki/safari-webkit.md](../../wiki/safari-webkit.md): no `100vw`, no element wider than the viewport, and `.app-content` stays the scroller.
- No data model migration and no `DB_VERSION` change (section 6).
