# Testing

What is tested, how, and what each layer cannot see. Commands are in [package.json](../package.json): `npm test` (Vitest, run once), `npm run lint` (ESLint), `npm run build` (type check and production build). Plans for more automation are in [docs/2026-12-02-simulator-findings-and-backlog.md](../docs/2026-12-02-simulator-findings-and-backlog.md), not here.

## Unit and component tests

Vitest with jsdom and React Testing Library. Setup: [src/test/setup.ts](../src/test/setup.ts). On 2026-12-02: 29 files, 206 tests.

Tests sit next to the code in `__tests__/` folders. Hooks that touch IndexedDB are mocked per test file (`vi.mock('../../program/hooks/usePrograms')` and the like).

Two limits matter in practice:

- **CSS is not applied.** Vitest leaves `.css` imports empty here, so `getComputedStyle` does not see the app's rules. Tests that guard a layout rule read the stylesheet as text instead: [SetInputForm.test.tsx](../src/features/workout/components/__tests__/SetInputForm.test.tsx) (the Log set button box) and [WorkoutSummary.test.tsx](../src/features/workout/components/__tests__/WorkoutSummary.test.tsx) (only Workout.css may style `.exercise-summary`).
- **No real browser, no service worker.** The update hold is tested against the real [pwaUpdate](../src/pwaUpdate.ts) module with the service worker faked.

Contract tests check the repo itself: [wikiIndex.contract.test.ts](../src/layout/wikiIndex.contract.test.ts) fails when a wiki page is missing from [index.md](index.md) or links to a file that does not exist.

Lint has 21 known problems (20 errors, 1 warning) that predate the 2026-12 work. A change should not add to that count.

## Browser checks

There is no end-to-end test suite. [docs/testing-instructions.md](../docs/testing-instructions.md) holds step lists for an agent driving a browser through Puppeteer. During development the dev server is checked at 375×812, mainly for horizontal overflow (`document.documentElement.scrollWidth` against `innerWidth`) and computed button styles.

## iOS simulator

The Xcode iOS simulator runs the app in real iOS WebKit, installed to the home screen as a standalone PWA. It is the only place where these can be checked before a phone:

- the decimal keypad of a comma region (it offers only ",")
- standalone display mode and the safe areas
- a service worker update arriving during a workout
- the app being closed from the app switcher

Procedure, as run on 2026-12-02:

1. `npm run build`, then `npm run preview -- --port 5180 --strictPort`. The dev server runs without the service worker.
2. In the simulator's Safari open `http://localhost:5180`, then Share, Add to Home Screen, and launch from the icon.
3. To simulate a release, edit `dist/index.html` (a visible badge works) and change the `index.html` revision in `dist/sw.js`. Press Home and reopen the app. Run `npm run build` afterwards to restore `dist/`.

Bugs this found that unit tests did not: the decimal comma ([workout flow](workout-flow.md)), the summary skipped by a waiting update ([PWA](pwa.md)), and three [CSS leaks](bugs/global-css-leaks.md).

Taps, swipes and typing came from the Claude desktop app's simulator tool. `xcrun simctl` alone can boot the simulator, open a URL and take screenshots, but it cannot tap.
