# Simulator findings and testing backlog, 2026-12-02

The workout-session flow and the navigation change were tested on the iOS simulator (iPhone 17 Pro, iOS 26.1) as an installed PWA, and in a desktop browser at 375×812. This note lists what that found, what it means for testing, and the open items. The current test setup is described in [wiki/testing.md](../wiki/testing.md). Nothing below is decided yet; the backlog is a proposal.

## What the runs found

| Finding | Found by | Status |
|---|---|---|
| "62,5" could not be logged: WebKit rejects a comma in `type="number"`, and the iOS keypad of a comma region has no "." | Simulator | Fixed `31c6ea0` |
| A waiting update reloaded the page between Save and the summary, so the summary never showed | Simulator, real update cycle | Fixed `31c6ea0` |
| Day-card header and start screen links rendered as solid blue blocks | Desktop browser | Fixed `fc05272` |
| Sub-view Back button rendered as a blue block; "Exercises" title showed twice | Simulator | Fixed `6b12dbc` |
| Workout summary laid out the exercises in a row and pushed the first one off screen (old `History.css` rule) | Simulator | Fixed in the commit that adds this note |
| Log set button is below the fold once the RIR picker and checkboxes show | Simulator | Fixed locally on 2026-12-03 |
| The finish dialog's overlay does not cover the bottom bar | Simulator | Open |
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

What automation cannot replace: Playwright's WebKit is desktop WebKit, not iOS Safari. It does not show the iOS keypad or the installed standalone mode. A short simulator pass before a release stays, for the items in [wiki/testing.md](../wiki/testing.md#ios-simulator).

## Backlog

Ordered by value for the effort. Sizes are rough.

1. **Keep the installed-app release check**. Log set passed on 2026-12-04 with the software keypad open. Repeat when the set form or app layout changes.
2. **Overlay covers the bottom bar** (S). The dialog overlay sits under the fixed nav. Raise the overlay's `z-index` above `.app-nav`, or hide the nav while a dialog is open.
3. **Extend browser coverage**. The [workout acceptance test](../scripts/workout-acceptance.mjs) covers substitution, offline recovery and backup restore in Chrome. Add WebKit coverage for decimal input and the update-during-save scenario.
4. **Invariant checks in the e2e suite** (S after 3). Overflow, console errors, and `@axe-core/playwright` for contrast, on each screen the suite visits.
5. **Property test for `parseWeightInput`** (S). `fast-check`: random strings never give `NaN`, a negative number, or a value that differs from the same input with "." and ",". Same quarantine note.
6. **Scope feature CSS** (M). CSS Modules or a feature class prefix, so a rule cannot leak to another screen. Larger change; do it after the e2e suite exists to catch regressions.
7. **Investigate the missed Finish tap** (S). Check whether a tap during scroll momentum is dropped by iOS or by a re-render.

What can be left out for now: the CSS scoping (6) until something else leaks, and the description length on the start screen.
