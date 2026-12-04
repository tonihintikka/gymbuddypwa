# Replace an exercise from the day preview

Implemented locally on 2026-12-03. A lifter opens Day 1, sees Bench Press and wants to train Dumbbell Bench Press on that day from now on.

## Entry and scope

Show **Edit day** below the exercise list on an expanded program day. Use the same entry in the active program and the day picker. Keep **Start** as the primary action on the preview. The editor heading names the day. Below it, show “Changes apply to future workouts for this program day.”

## Replace and save

1. Tap **Replace** beside Bench Press. Search the exercise catalog, including custom exercises, and choose Dumbbell Bench Press.
2. Show the replacement in the same position with the existing set, rep and RIR targets. Keep the notes visible for review.
3. **Save changes** returns to the expanded day. **Cancel** discards the draft. Opening the editor, choosing an exercise and saving must each leave workout start under the user's control.
4. If saving fails, keep the draft open and allow another attempt.

## Storage

[DayCard](../../src/features/workout/components/DayCard.tsx) renders the preview. The existing add and remove operations in [usePrograms](../../src/features/program/hooks/usePrograms.ts) target the flat exercise list. Save the selected row in the selected day's exercise list, identified by program ID, day ID and row position. Built-in programs already have local saved versions. Keep the program and day IDs so the user's history stays associated with them.

## Acceptance checks

- Replace Bench Press in Day 1 of the built-in five-day program. Reopen the app and start Day 1. Its first exercise is Dumbbell Bench Press with the original targets.
- Verify other days, earlier workout logs and a second occurrence of the same exercise keep their original exercise.
- Cancel a replacement and verify the original preview. Test a failed save followed by a successful retry.
- At phone width, expand the day, replace an exercise and return to the same open card. Start the workout with a separate tap.

## Equipment unavailable today

On the expanded day, show **Alternatives** beside each exercise that has configured substitutes. Offer the same choice at the exercise in an active workout. Tapping **Use today** changes that occurrence for this session. The preview shows the chosen name before Start. Leaving the preview without starting discards this choice. After Start, persist it with the active workout so it survives a reload.

The day editor owns each row's list of alternative exercise IDs. Older program rows can omit the list. The catalog's base-exercise groups can help find candidates when editing. The workout picker shows the alternatives saved for the row. The training notes list dumbbell bench press and Smith incline bench press as examples for bench press. The five-day program starts with those two alternatives on Day 1. Day 2 offers front squat and hack squat for squat.

Keep the row's target sets, reps and RIR. Look up previous weights and load hints by the exercise actually performed. A change after the first logged set must preserve the exercise on those sets. Keep them on their existing entry and log subsequent sets under the substitute.

### Acceptance checks for a one-time switch

- With dumbbell bench press configured as an alternative, choose it in the preview and start. Reload midway, finish the workout and check its summary, history and Progress. Each logged set belongs to the exercise actually performed.
- Start the same day again. Bench Press is the default. Check that dumbbell bench press still appears under Alternatives.
- Switch after one bench set and log one dumbbell set. Verify one set in each exercise's history and no barbell weight suggestion carried into the dumbbell entry.
- Open a day from an older backup without configured alternatives. Its preview and Start still work.

## iPhone simulator check on 2026-12-03

Safari on an iPhone 17 Pro simulator (iOS 26.1) kept the preview substitution through Start and a page reload. A permanent replacement survived reopening the day. In a separate session, switching after 60 kg × 8 on bench press kept that set on bench. The summary and Progress showed the next 22.5 kg × 9 set on dumbbell bench press. Retesting the switch after a fix showed one closed Alternatives picker.
