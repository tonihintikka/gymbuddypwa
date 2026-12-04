# Progress

The Progress tab opens the last exercise viewed. It saves the exercise ID in local storage under `progressExerciseId`. On the first visit, or after the exercise or its history disappears, it opens the first eligible exercise from the most recent saved workout. The picker lists exercises with logged sets by workout count. See [ProgressScreen](../src/features/progress/components/ProgressScreen.tsx) and [useExercisesWithHistory](../src/features/progress/hooks/useExercisesWithHistory.ts).

## Reading the report

Choose a card to chart estimated 1RM, maximum weight, daily volume or daily reps. The card shows the latest training day within the selected range. Its signed change compares that day with the first matching day. With one matching day, the card shows only the result.

[useProgressData](../src/features/progress/hooks/useProgressData.ts) groups sets for the selected exercise by local calendar day. When two sessions fall on the same day, both count. Estimated 1RM uses the highest Epley estimate for the day, `weight * (1 + reps / 30)`. Daily volume sums `weight * reps`. A session without sets for the selected exercise contributes no point.

The default range covers 30 calendar days including today. The [chart](../src/features/progress/components/ProgressChart.tsx) samples up to 60 training days, including the first and latest. Cards use the full series. Editing or deleting a workout in [History](history.md) changes the report when you reopen Progress.
