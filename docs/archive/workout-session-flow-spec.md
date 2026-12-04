# Workout session flow: spec

Date: 2026-12-02. Status: approved for implementation on branch `feature/workout-session-flow`.

This spec covers the active workout screen only. It comes from a UX review of the live app at 375×812. Three problems were reproduced in the browser on 2026-12-02:

1. Log a set, reload the page: the workout is gone and the start screen shows.
2. Switch to History and back: the elapsed timer restarts at 00:00:00.
3. Log Squat at 60 kg, press Next: the Bench Press weight field already says 60.

The rest comes from reading the code.

Read first: [wiki/workout-flow.md](../../wiki/workout-flow.md), [wiki/rir-tracking.md](../../wiki/rir-tracking.md), [wiki/pwa.md](../../wiki/pwa.md), [wiki/safari-webkit.md](../../wiki/safari-webkit.md).

## Priorities

| # | Change | Why |
|---|--------|-----|
| 1 | Keep the active workout across reloads | Data loss. iOS kills backgrounded PWAs and the app reloads itself on a service worker update. |
| 2 | Safe finish: confirm, discard, show save errors | One tap on Finish ends the workout; a failed save still shows the summary. |
| 3 | Timer from the workout start time | The header and the summary show different durations today. |
| 4 | Set form resets per exercise | Wrong weight carried over looks like a deliberate suggestion. |
| 5 | "Last time" row with RIR, plus the suggestion | The most useful number at the gym is what you lifted last time. |
| 6 | Set progress against the target | "Target: 3 sets" does not say how many are done. |

Do them in this order. Each one should be its own commit.

## 1. Persist the active workout

Today `currentWorkout` lives only in React state ([useWorkout](../../src/features/workout/hooks/useWorkout.ts)). Nothing is written until Finish.

Requirements:

- Store the in-progress workout in the existing `settings` store under the fixed id `activeWorkout`. Shape: `{ id: 'activeWorkout', workout: WorkoutLog, activeExerciseIndex: number }`. No new store, no `DB_VERSION` change.
- Do not write it to `workoutLogs`. History, progress charts and `useSetRecommendation` read that store and must not see an unfinished workout.
- Write on every change: start, log set, delete set, add exercise, change of active exercise. A write failure is logged to the console and does not block the UI.
- On app start, after `initDatabase`, read the record. If it exists, restore `currentWorkout` and `activeExerciseIndex`, and open the Workout tab even if another tab was saved in `localStorage`.
- Delete the record after a successful finish and after discard.
- `WorkoutScreen` keeps `activeProgram` and `isEmptyWorkout` in local state. After a restore they would be empty. Derive both from the workout instead: the program is `workout.programId`, and the workout is "empty" (offer save-as-program) when `programId` is missing.
- Restored `date` comes back from IndexedDB as a `Date` (structured clone). Handle a string too, because backups go through JSON.

PWA updates:

- `registerType: 'autoUpdate'` plus `registerSW` in [main.tsx](../../src/main.tsx) reloads the page when a new worker takes over. While a workout is active, do not reload. Apply the update when the start screen is next shown, or after Finish.
- Keep the iOS behaviour described in [wiki/pwa.md](../../wiki/pwa.md): an installed PWA must still pick up new versions without the user removing it from the home screen. If the cleanest way is `registerType: 'prompt'` and calling `updateSW(true)` yourself, do that and update the wiki page.

Acceptance:

- Start a program, log two sets, reload: same exercise, same two sets, timer continues from the original start.
- Finish the workout, reload: start screen, and the workout is in History once.
- An active workout does not appear in History or Progress, and does not change the RIR suggestion.

## 2. Safe finish and discard

- Finish Workout opens a dialog instead of finishing at once. Buttons: "Save workout" (primary), "Keep training", and a separate text-style "Discard workout".
- Discard asks once more ("Discard this workout? The logged sets are deleted.") and then clears state and the `activeWorkout` record. This is the only way to throw away a workout, so it must exist.
- If no sets are logged anywhere in the workout, the dialog says so and offers only "Discard workout" and "Keep training". Do not save empty workouts.
- Rewrite `finishWorkout` so it reads the workout from the current value, not from inside a `setCurrentWorkout` updater. The current code only works because React applies that updater eagerly.
- If the save fails, stay on the active screen, keep the workout, and show an inline error ("Could not save. Your sets are still here. Try again."). Do not show the summary.
- Reuse the existing dialog styles from `AddExerciseToWorkoutDialog`.

## 3. Timer

- Elapsed time is `now - workout.date`, not the time the component mounted.
- The summary duration uses the same function. Put it in one helper (for example in [dateFormatters.ts](../../src/utils/dateFormatters.ts)) and use it in both places.

Acceptance: switch tabs during a workout and back, the timer has not restarted. Header time at finish and summary duration differ by at most a second.

## 4. Set form per exercise

- Give the set form a `key` that changes with the active exercise (index plus exercise id; the same exercise can appear twice), so it starts fresh on each exercise.
- Weight: if this exercise already has sets in the current workout, start with the weight of the last one. Otherwise empty.
- Reps: after logging a set, keep the reps just logged. People usually repeat. On the first set, use `targetReps` only when it is a single number ("5"). For a range ("8-12") leave the field empty and keep the range as the placeholder. Today a range is put into a `type="number"` input, which shows nothing and makes the user type reps on every set.
- Add `inputMode="decimal"` to weight and `inputMode="numeric"` to reps.
- RIR and modifiers still reset after each set.

Acceptance: Squat 60 kg, Next, Bench Press weight is empty. Back to Squat, weight is 60. On an "8-12" exercise, log 10 reps; the reps field still shows 10.

## 5. "Last time" row and suggestion

Shown under the exercise header, above the set form, when this exercise exists in a saved workout.

Content:

- Source: the newest saved workout in `workoutLogs` (by `date`) that has this exercise with at least one set. The active workout is never a source (it is not in `workoutLogs`, see section 1).
- Format: `Last time · 12 Nov` followed by every set of that exercise in that workout, in order: `60×10 · 60×9 RIR 1 · 57.5×8`.
- Show `RIR n` on a set only when that set has `rir`. Sets without it show weight and reps only. Use `formatKg` for weights.
- Date: "Today", "Yesterday", or day and short month. Use the existing helpers in `dateFormatters.ts` if they fit.
- If the exercise appears twice in that workout, list both entries' sets in order.
- If there is no previous workout with this exercise, show nothing (no empty-state text).
- Tapping a set fills weight and reps into the form. Optional: do it only if it stays a small change.

Suggestion:

- Keep the existing rule in [rir.ts](../../src/features/workout/rir.ts) (`findLastSetWithRir`, `recommendFromLastRir`) and the "Use N kg" button.
- The suggestion's message now repeats what the row shows ("Last time 60 kg was RIR 2..."). Shorten it to the action:
  - ease-up: `Keep 60 kg and stop sooner (aim RIR 2–3).`
  - keep: `Keep 60 kg.`
  - increase: `Try 62.5 kg (+2.5 kg).`
- When the suggestion comes from an older workout than the one in the row (the last session had no RIR), add the source date: `Based on RIR 3 on 5 Nov. Try 62.5 kg (+2.5 kg).`
- Update `rir.test.ts` for the new messages. Do not change the thresholds or the 2.5 kg step.

Put the "find last session for exercise" logic in a pure function next to `findLastSetWithRir` and unit-test it: newest first, exercise missing, exercise twice in one workout, sets with and without RIR.

## 6. Set progress

- When the template has `targetSets`, the target line reads `2 of 3 sets` instead of `Target: 3 sets`. Keep the reps and RIR targets on the same line.
- When the count reaches the target, mark it as done (a check mark and the existing success colour). Logging more sets is still allowed.
- The Log Set button says `Log set 3` (the number of the set being logged).
- In the navigation, keep `1 / 7`.

## Not in scope

Leave these for later. Do not start them on this branch.

- Rest timer.
- Moving Exercises under Programs, or any other bottom navigation change.
- Undo for a deleted set.
- Per-equipment weight steps.
- Making Log Set visible without scrolling on short screens. Measure it after sections 5 and 6, because the new row adds height.

## Constraints

- Follow [AGENTS.md](../../AGENTS.md): update the wiki pages for each area changed (`workout-flow.md`, `rir-tracking.md`, `pwa.md`, `storage.md` as needed), add entries to `wiki/log.md`, and add a line to `CHANGELOG.md`.
- No new dependencies. Package installs on this machine run with a 7-day release-age quarantine and no install scripts.
- `npm test`, `npm run lint` and `npm run build` pass at the end. Existing tests are updated only where the spec changes the behaviour they check.
- Keep the WebKit layout rules in [wiki/safari-webkit.md](../../wiki/safari-webkit.md), especially around the Log Set button.
