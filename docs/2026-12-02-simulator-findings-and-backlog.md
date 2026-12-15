# iPhone simulator findings

## Follow-up on 2026-12-14

The [installed PWA test](../wiki/testing.md#automated-iphone-workout) passed on an iPhone 17 Pro simulator with iOS 26.1. The test logged two sets with the keyboard open, resumed the workout and countdown, switched equipment at 4/6 and saved the workout. The final run produced a SpringBoard crash report after the test passed. The first frame on the failing thread was in `XCTAutomationSession`. Treat the test outcome and simulator crash as separate observations.

On the iOS 27.2 simulator, the first launch showed a blank screen. System processes also crashed. Neither observation establishes the cause. See [release results](../wiki/testing.md#release-verification-on-2026-12-14).

## Open checks

- Recheck the blank launch on a stable iOS 27.2 installation. Record whether Safari and the installed app behave differently.
- Verify VoiceOver on a physical iPhone. Check the exercise name, position, set confirmation and focus after closing a guide. Check that the clock does not interrupt speech every second.
- Test **Finish Workout** immediately after a scroll. While the native dialog is open, try tapping the bottom bar. The automated test confirms the finish flow but does not press the background tabs.
- Check **Start empty workout** on a 402×874 viewport with a long program description.

## Original run on 2026-12-02

The original checks used the installed PWA on an iPhone 17 Pro simulator running iOS 26.1 and a desktop browser at 375×812.

## What the runs found

| Finding | Found by | Status |
|---|---|---|
| "62,5" could not be logged: WebKit rejects a comma in `type="number"`, and the iOS keypad of a comma region has no "." | Simulator | Fixed `f70539a` |
| A waiting update reloaded the page between Save and the summary, so the summary never showed | Simulator, real update cycle | Fixed `f70539a` |
| Day-card header and start screen links rendered as solid blue blocks | Desktop browser | Fixed `14e71cd` |
| Sub-view Back button rendered as a blue block; "Exercises" title showed twice | Simulator | Fixed `d264c32` |
| Workout summary laid out the exercises in a row and pushed the first one off screen (old `History.css` rule) | Simulator | Fixed in `be38714` |
| Log set button is below the fold once the RIR picker and checkboxes show | Simulator | Verified again on 2026-12-14 |
| The old finish overlay left the bottom bar exposed | Simulator | Now uses [WorkoutDialog](../src/features/workout/components/WorkoutDialog.tsx). Background taps still need a device check. |
| The first tap on Finish Workout right after a scroll did nothing; the second opened the dialog | Simulator | Open, not reproduced yet |
| On the 5-day program the long description pushes "Start empty workout" below the fold on a 402×874 screen | Simulator | Open, minor |

Unit tests were green for every row. Three of the bugs are one class, CSS written for one screen styling another, described in [global CSS leaks](../wiki/bugs/global-css-leaks.md).

Also confirmed on the simulator: the day preview opens without starting a workout; the active program switches to the one just trained; an update that arrives mid-workout waits and applies after Done on the summary.

## Follow-up from 2026-12-03: focus during set entry

Reproduced twice in Safari on the iPhone 17 Pro simulator (iOS 26.1), using native XCTest taps and the software keypad. Start Day 1, tap Weight, enter 60, tap Reps and enter 8. The caret stayed in Reps. Opening the keypad reduced the visible page height from 714 to 394 CSS pixels and Safari scrolled 320 pixels. Log set was already below the fold before entry (top at 849 pixels). With the keypad open XCTest could not tap it. Dismissing the keypad still required one upward swipe to reach it. Logging the set kept the form at the same screen position.

[Simulator screenshot after entering eight reps](images/ios-set-entry-keyboard.png). After moving Log set below Weight and Reps, the same native simulator test entered 60 kg and 8 reps and tapped Log set with the keypad open. One more tap logged the second set without a swipe. [Screenshot after the fix](images/ios-set-entry-keyboard-fixed.png). On 2026-12-04 the [installed iPhone release check](../wiki/testing.md) also passed.

## How to keep these from coming back

Exploratory runs, by a person or an AI agent, are good at finding new problems. They do not prove a fix stays fixed: the result is a judgement, and the next run may look at different things. The step after each finding is to write a check with a fixed expected result, so later runs need no judgement.

Two kinds of check:

1. **Regression tests for a specific bug.** Typing "62,5" logs 62.5 kg. After Save with an update waiting, the summary shows and the new version loads only after Done.
2. **Invariants that cover a whole class of bug**, run on every screen: no horizontal overflow (`scrollWidth <= innerWidth`), no console errors, readable contrast on every button (axe-core would have flagged blue text on a blue button), the primary action visible without scrolling. Two of the three CSS leaks would have failed the first or third check.

What automation cannot replace: Playwright's WebKit is desktop WebKit, not iOS Safari. It does not show the iOS keypad or the installed standalone mode. A short simulator pass before a release stays, for the items in [wiki/testing.md](../wiki/testing.md#installed-iphone-app).

## Further regression coverage

The [Chrome test](../scripts/workout-acceptance.mjs) covers substitution, offline recovery and backup restore. [WebKit](../wiki/testing.md#webkit-guide-checks) now covers decimal commas and switching movements. The [upgrade test](../wiki/testing.md#upgrade-from-the-previous-release) checks a waiting worker while the old workout is active.

Candidates for additional checks include a worker arriving during Save, contrast across screens and randomized decimal inputs for `parseWeightInput`. Keep the software keyboard and standalone launch in the installed app checks.
