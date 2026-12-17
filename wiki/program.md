# Programs

Templates. A workout copies a template into a `WorkoutLog`. The template stays unchanged.

## Source

- [usePrograms](../src/features/program/hooks/usePrograms.ts) — `builtInPrograms`, including `five-day-40plus`.
- [mergeProgramTargets](../src/features/program/mergeProgramTargets.ts) — fills a missing `targetRir` on a saved built-in without wiping exercises the user added.
- [ProgramList](../src/features/program/components/ProgramList.tsx), [ProgramDetail](../src/features/program/components/ProgramDetail.tsx), [ProgramExerciseItem](../src/features/program/components/ProgramExerciseItem.tsx).
- [AddExerciseToProgramForm](../src/features/program/components/AddExerciseToProgramForm.tsx) — optional target sets, reps, notes, and target RIR.

Programs are managed from the Workout tab: start screen, "Change program / Edit programs" ([architecture](architecture.md)). There is no Programs tab.

## Rules

- Flat programs use `Program.exercises`. Multi-day programs use `Program.days[]`. When `days` is non-empty, the start screen shows one expandable card per day and ignores the flat list. A flat program shows one card with the whole list. See [workout flow](workout-flow.md).
- `five-day-40plus` has an empty flat list and five days. The list counts exercises inside `days` (`5 days • 29 exercises`). Counting `exercises.length` alone shows 0.
- [Target RIR](rir-tracking.md) is set per row. Hip Thrust has RIR 2, Hack Squat has RIR 3 and every Day 5 exercise has RIR 3.
- Built-in ids cannot be deleted (`deleteProgram` refuses them). Custom programs can.
- Seeding and the days migration live in [storage](storage.md).

## Editing a program day

Expand a day and tap **Edit day**. Replace opens the exercise catalog, including custom exercises. Each row keeps its position, targets, notes and rest settings. Add or remove alternatives on that row. Save changes commits the draft to the selected day. Cancel closes it. If another tab changed the day while the editor was open, reopen the editor to load that version. [Day editor](../src/features/workout/components/DayEditor.tsx) and [day storage](../src/features/program/saveDayExercises.ts).

The five-day program offers dumbbell bench press and Smith incline bench press on Day 1's bench row. Day 3 offers the chest-supported lateral raise machine on the lateral raise row. Day 4 starts with Bird Dog and offers Lever Squat on the Hack Squat row. Existing installations upgrade recognized lower-day defaults when the program loads. See [template migrations](storage.md#changing-a-built-in-template). An empty saved list means the user removed the choices.

## Rest times

The default [40+ program](../src/features/program/hooks/usePrograms.ts) has 29 positions across five days. Eleven lower-body rows use `restSeconds`. Romanian Deadlift uses `restRange` and starts with the timer off.

| Position | Day 2, Lower A | Day 4, Lower B |
| --- | --- | --- |
| 1 | Glute Bridge, 45 s | Bird Dog, 45 s |
| 2 | Romanian Deadlift, choose 120, 150 or 180 s | Hip Thrust, 120 s |
| 3 | Hip Thrust, 120 s | Back Extension, 90 s |
| 4 | Goblet Squat, 90 s | Hack Squat, 90 s |
| 5 | Calf Raise, 60 s | Leg Curl, 60 s |
| 6 | Dead Bug, 45 s | Pallof Press, 45 s |

The [timer](workout-flow.md#rest-between-sets) uses the row’s settings even after an equipment change. A rest time written only in a note cannot start it. See [data models](data-models.md).
