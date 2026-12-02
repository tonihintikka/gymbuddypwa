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
| Log set button is below the fold once the RIR picker and checkboxes show | Simulator | Open |
| The finish dialog's overlay does not cover the bottom bar | Simulator | Open |
| The first tap on Finish Workout right after a scroll did nothing; the second opened the dialog | Simulator | Open, not reproduced yet |
| On the 5-day program the long description pushes "Start empty workout" below the fold on a 402×874 screen | Simulator | Open, minor |

Unit tests were green for every row. Three of the bugs are one class, CSS written for one screen styling another, described in [global CSS leaks](../wiki/bugs/global-css-leaks.md).

Also confirmed on the simulator: the day preview opens without starting a workout; the active program switches to the one just trained; an update that arrives mid-workout waits and applies after Done on the summary.

## How to keep these from coming back

Exploratory runs, by a person or an AI agent, are good at finding new problems. They do not prove a fix stays fixed: the result is a judgement, and the next run may look at different things. The step after each finding is to write a check with a fixed expected result, so later runs need no judgement.

Two kinds of check:

1. **Regression tests for a specific bug.** Typing "62,5" logs 62.5 kg. After Save with an update waiting, the summary shows and the new version loads only after Done.
2. **Invariants that cover a whole class of bug**, run on every screen: no horizontal overflow (`scrollWidth <= innerWidth`), no console errors, readable contrast on every button (axe-core would have flagged blue text on a blue button), the primary action visible without scrolling. Two of the three CSS leaks would have failed the first or third check.

What automation cannot replace: Playwright's WebKit is desktop WebKit, not iOS Safari. It does not show the iOS keypad or the installed standalone mode. A short simulator pass before a release stays, for the items in [wiki/testing.md](../wiki/testing.md#ios-simulator).

## Backlog

Ordered by value for the effort. Sizes are rough.

1. **Fix Log set below the fold** (S). The button should be visible with the keypad closed on a 402×874 screen. Options: move the modifiers behind a "More" toggle, or a sticky Log set bar. Needs a decision.
2. **Overlay covers the bottom bar** (S). The dialog overlay sits under the fixed nav. Raise the overlay's `z-index` above `.app-nav`, or hide the nav while a dialog is open.
3. **Playwright e2e suite** (M). `@playwright/test` with the WebKit project and a 375×812 viewport. First tests: the two regression cases above, start a day from the day preview, open and leave the Programs sub-view. Serve `vite preview` for the update test and swap `dist/` between two builds. Install note: the package goes through the 7-day install quarantine, and the browser download is a separate step because npm runs with `ignore-scripts`.
4. **Invariant checks in the e2e suite** (S after 3). Overflow, console errors, and `@axe-core/playwright` for contrast, on each screen the suite visits.
5. **Property test for `parseWeightInput`** (S). `fast-check`: random strings never give `NaN`, a negative number, or a value that differs from the same input with "." and ",". Same quarantine note.
6. **Scope feature CSS** (M). CSS Modules or a feature class prefix, so a rule cannot leak to another screen. Larger change; do it after the e2e suite exists to catch regressions.
7. **Investigate the missed Finish tap** (S). Check whether a tap during scroll momentum is dropped by iOS or by a re-render.
8. **Rewrite docs/testing-instructions.md** (S). It still drives Puppeteer by `nth-child` selectors. The tab selectors were updated on 2026-12-02. Replace it with the e2e suite once item 3 exists.

What can be left out for now: the CSS scoping (6) until something else leaks, and the description length on the start screen.
