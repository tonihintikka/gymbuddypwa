# Global CSS leaks between features

Every feature stylesheet is a plain `.css` file imported by a component. Vite puts them all in one global stylesheet, so a rule written for one screen applies to any element anywhere with the same tag or class. Three bugs on 2026-12-02 came from this. Unit tests missed all three, because Vitest does not apply CSS in this project (see [testing](../testing.md)). Related: [Safari and WebKit](../safari-webkit.md).

## Filled background on text buttons

[App.css](../../src/App.css) styles every `button` with `background-color: var(--primary-color)` and a darker colour on `:hover`. [index.css](../../src/index.css) starts each button with `all: unset`, but App.css loads later and sets the background again.

The navigation change added buttons that should look like text: the day-card header (`.day-card-header`), the start screen links (`.text-link`) and the sub-view Back button. All three rendered as solid blue blocks with dark or blue text on top. A comment in the new CSS assumed `all: unset` had cleared the background.

Fix: [Workout.css](../../src/features/workout/components/Workout.css) resets `background-color` and `border-radius` for `.day-card-header` and `.text-link`, `:hover` included. The Back button uses `.text-link`. Commits `fc05272`, `6b12dbc`.

Rule: a `button` that should not look like a filled button needs its own background reset, including `:hover`. Use `.text-link` for link-style buttons.

## Workout summary laid out in a row

[History.css](../../src/features/history/components/History.css) had a `.exercise-summary` rule (`display: flex; justify-content: flex-end`) from the first History commit (`bd3c869`). No History component used the class. [WorkoutSummary](../../src/features/workout/components/WorkoutSummary.tsx) does, so the summary's exercise list became one row aligned to the right. On a phone the first exercise and the "Exercises" heading ended up past the left edge of the screen, and the other names wrapped into narrow columns.

Fix: the unused History rule is deleted. [WorkoutSummary.test.tsx](../../src/features/workout/components/__tests__/WorkoutSummary.test.tsx) reads every stylesheet under `src/` and fails if any file other than Workout.css defines `.exercise-summary`.

## How to spot the next one

- Before adding a class, search all of `src/` for it, not only the feature folder.
- Text-like buttons: check the computed `background-color` in the browser at 375 px width.
- A screen that is wider than the viewport (`document.documentElement.scrollWidth > innerWidth`) also breaks the fixed bottom bar on iOS ([bottom nav](bottom-nav-not-fixed.md)).
