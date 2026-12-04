# Exercise progress report

Approved for implementation on 2026-12-03. The branch starts at main commit `be38714`.

[ProgressScreen](../../src/features/progress/components/ProgressScreen.tsx) opens on an exercise picker. The [data hook](../../src/features/progress/hooks/useProgressData.ts) creates a point for every workout day before checking the exercise. The cards use the chart sample, round weights to whole kilograms and omit units.

## Daily results

Group matching sets by local training date. Combine multiple sessions on one date. Keep the existing Epley estimate, maximum weight, volume and rep calculations. Calculate cards and changes from the first and last matching days in the selected range. Only the chart may be sampled. Keep both endpoints.

## Opening the report

Restore the last exercise viewed if it still has history. Otherwise open an exercise with sets from the latest eligible workout. Keep the exercise picker. Distinguish loading, empty history and an empty date range. Tell a first-time user how to record their first workout.

## Cards and chart

Show the latest training date, units and fractional weights. Identify volume and reps as totals for that day. Show the absolute change from the first training day in the range, using the same unit. Omit the change for a single day. Each card selects its chart, including maximum weight. Identify the selected metric visually and for assistive technology.

## Acceptance checks

- Log bench at 60 kg on Monday, squat on Wednesday and bench at 62.5 kg on Friday. Bench has two points and a change of +2.5 kg.
- Check one day, an empty range and more than 60 matching days.
- Check first visit, a return visit, stale selection and switching all four metrics.
- Run the test suite and production build. Check the report at phone width with sample workouts.

## Browser check on 2026-12-03

At 375 × 812, the maximum-weight chart showed 60 kg on 23 November and 62.5 kg on 27 November. The squat workout on 25 November contributed no point. The card showed +2.5 kg. All four cards selected their chart and fit the viewport. Reloading restored the selected squat. A seven-day range with no squats showed a range-specific message. A stored selection for a deleted exercise reopened bench press.
