# RIR Tracking and Set Recommendations

RIR means reps in reserve: how many more reps you could have done before you could not complete another one. Compiled from the workout and program code. Types: [data models](data-models.md). The seeded program: [programs](program.md). The logging screen: [workout flow](workout-flow.md).

## Source

- [rir.ts](../src/features/workout/rir.ts) — `findLastSetWithRir`, `findLastSessionForExercise`, `recommendFromLastRir`, `DEFAULT_WEIGHT_INCREMENT_KG` (2.5).
- [useExerciseHistory](../src/features/workout/hooks/useExerciseHistory.ts)
- [LastSessionRow](../src/features/workout/components/LastSessionRow.tsx)
- [SetInputForm](../src/features/workout/components/SetInputForm.tsx), [ExerciseView](../src/features/workout/components/ExerciseView.tsx)
- [resolveProgramExercise](../src/features/workout/resolveProgramExercise.ts)
- [usePrograms](../src/features/program/hooks/usePrograms.ts), [mergeProgramTargets](../src/features/program/mergeProgramTargets.ts)

## Targets and logged values

The 40+ program sets `targetRir` per row. For example, Lower B uses 2 for Hip Thrust and Leg Curl and 3 for the other four exercises. All Day 5 targets are 3. See [the program](program.md) and [its source](../src/features/program/hooks/usePrograms.ts).

The target belongs to the program row. The optional `SetLog.rir` belongs to the actual set. [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) saves 0 as a deliberate choice and omits the field when nothing is selected. Clearing RIR in [History](history.md) removes it. Older records can omit either field. See [data models](data-models.md).

## Where it shows up

| Surface | What you see |
|---------|----------------|
| Set logger (`SetInputForm`) | Buttons 0–5. Optional. A second tap clears the choice. Resets after each logged set. |
| [Training header](../src/features/workout/components/ActiveWorkoutScreen.tsx) and previous sets | Target line includes `RIR n` when the template has `targetRir`. The Last time row shows `RIR n` on past sets that have it. |
| Logged sets, summary, history | The active list omits RIR for sets without a value. History edit accepts 0–5. |
| Program detail | Each exercise shows `RIR n`. Multi-day programs list days (the flat `exercises` array on `five-day-40plus` is empty, so the day list is what makes the targets visible). |
| Day picker | Day card meta appends `RIR 2` or `RIR 2–3`. |

When adding an exercise to a flat program, the user can set a target RIR. **Edit day** on a multi-day program changes the exercise and alternatives while keeping the row’s target.

The active screen reads `programRow.exercise` first. Switching equipment keeps that target. For older entries without a snapshot or a free-exercise slot ID, [resolveProgramExercise](../src/features/workout/resolveProgramExercise.ts) looks up the row in the selected day or flat list. It tries the position with a matching ID, then searches by exercise ID.

## Recommendation

Pure functions in [rir.ts](../src/features/workout/rir.ts). [useExerciseHistory](../src/features/workout/hooks/useExerciseHistory.ts) reads `workoutLogs` and calls them. The in-progress workout lives in the `activeWorkout` settings record, not in `workoutLogs`, so today's sets do not change the hint or the row.

1. Find the newest saved workout that contains this exercise and at least one set with `rir` in 0–5. Sessions that skipped RIR are ignored.
2. Inside that session, use the last set that has an RIR.
3. Apply one rule to that pair `(weight, rir)`:

| Last RIR | Suggestion |
|----------|------------|
| 0–1 | Same weight. Stop sooner. Message names the template target, or "RIR 2–3" if there is none. |
| 2 | Same weight. |
| 3–5 | Add **2.5 kg**. |

The default increment is 2.5 kg across the catalog. **Use N kg** changes only the weight field. Tapping a previous set copies both weight and reps. With no saved RIR for that movement the app shows no suggestion.

### Last time row

`findLastSessionForExercise` returns the newest saved workout (by `date`) that has this exercise with at least one set, with the sets of every entry of that exercise in order (an exercise can appear twice in one workout). [LastSessionRow](../src/features/workout/components/LastSessionRow.tsx) prints them as `60×10 · 60×9 RIR 1 · 57.5×8`, with `RIR n` only on sets that have it. The row carries the numbers, so the suggestion only states the action:

| Action | Message |
|--------|---------|
| ease-up | `Keep 60 kg and stop sooner (aim RIR 2–3).` |
| keep | `Keep 60 kg.` |
| increase | `Try 62.5 kg (+2.5 kg).` |

When the last session had no RIR, the suggestion comes from an older workout and the message starts with the source: `Based on RIR 3 on 5 Nov. Try 62.5 kg (+2.5 kg).` Thresholds and the 2.5 kg step are unchanged.

## Seed and migration

[mergeMissingTargetRir](../src/features/program/mergeProgramTargets.ts) fills missing targets by exercise ID in the same day or flat list. It leaves existing values alone and skips ambiguous IDs with conflicting targets. It can also fill missing alternatives for a matching exercise at the same position. An explicit empty list stays empty.

The [program migration](storage.md#changing-a-built-in-template) separately recognizes earlier 40+ lower-day defaults. Rest durations come from those program rows and stay independent of the RIR a user logs.
