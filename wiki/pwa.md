# PWA and Offline

## Configuration

[vite.config.ts](../vite.config.ts) uses `vite-plugin-pwa` with Workbox. The manifest and service worker are generated at build time. [main.tsx](../src/main.tsx) registers the worker with `virtual:pwa-register`. The plugin does not inject `registerSW.js`, which registered the worker and left the open page on the old CSS. [src/pwa.ts](../src/pwa.ts) also defines `registerServiceWorker`, but nothing imports that module.

Important settings:

- `registerType: 'prompt'`: a new worker waits. [main.tsx](../src/main.tsx) calls `updateServiceWorker(true)` (post `SKIP_WAITING`, reload when the worker takes control) through [pwaUpdate](../src/pwaUpdate.ts), and only when nothing holds the update. `autoUpdate` reloaded the page the moment the worker took over, in the middle of a workout.
- `clientsClaim: true` is set explicitly, because `prompt` does not turn it on and the first install must control the page for offline use.
- `navigateFallback: '/index.html'` (SPA routes work offline)
- `cleanupOutdatedCaches: true` (the previous precache is deleted once the new worker activates)
- `registration.update()` on load, on `visibilitychange`, and hourly (iOS standalone does not check by itself)
- Runtime caching for Google Fonts and images

### Updates while training

The [custom exercise editor](../src/features/exercise/components/AddExerciseDialog.tsx) holds `exercise-editor` until the dialog closes. This keeps a waiting update from reloading a half-written instruction.

[pwaUpdate](../src/pwaUpdate.ts) keeps a set of holds. [App](../src/App.tsx) holds `active-workout` while a workout exists, and [WorkoutScreen](../src/features/workout/components/WorkoutScreen.tsx) holds `workout-summary` while the summary (and the save-as-program offer) is open. `handleSaveWorkout` sets that hold before it calls `finishWorkout`: clearing the workout releases `active-workout` one render before the summary exists, and without the early hold a waiting update reloaded the page straight after Save (seen in an installed iOS PWA, 2026-12-02). A failed save releases it again. When `onNeedRefresh` fires and no hold is set, the update applies at once. Otherwise it applies when the last hold is released, for example after Finish and Done, after Discard or when the editor closes. The active workout itself survives a reload (see [workout flow](workout-flow.md)); the summary does not.

An installed iOS PWA still picks up new versions without being removed from the home screen: `registration.update()` runs on load, on `visibilitychange` and hourly, and the waiting worker is applied from the start screen.

### When Lower B looks out of date

1. Open the installed app online. If a workout is in progress, save it and close the summary and any follow-up prompt. Return to the app to trigger another update check. A successful Vercel deployment tells you which build is available on the server. An open app can still be running the previous build.The [upgrade check](testing.md#catalog-checks-on-2026-12-15) verifies that installation finishes before testing the next launch.
2. Expand **Day 4 - Lower B** on the start screen. The default begins with Bird Dog. Hack Squat is fourth and has a 90-second rest after a logged set. An existing session can still use the targets it copied when it started.
3. If the new header is visible but the day differs, check **Edit day**. The [program loader](storage.md#changing-a-built-in-template) only replaces lower-day rows that match a known default. A changed note or an explicitly cleared alternative list can keep a day on its saved version. An edited row can therefore lack a timer.

Keep the local data intact during diagnosis. [Export a backup](backup-and-storage.md) before any reset. The file excludes the active workout.

See [Safari and WebKit](safari-webkit.md) for the layout checks.

## iOS Specifics

[index.html](../index.html) includes:

- `apple-mobile-web-app-capable`
- `apple-mobile-web-app-status-bar-style`
- `apple-mobile-web-app-title`
- `viewport-fit=cover`

CSS uses `env(safe-area-inset-*)` on the header, the bottom nav, and the offline banner.

The bottom nav is `position: fixed` and the document itself does not scroll. A table wider than the phone (the RIR column did this) makes iOS Safari un-fix that bar. See [bottom nav not fixed](bugs/bottom-nav-not-fixed.md). Layout rules are in [App.css](../src/App.css).

## Offline Indicator

[OfflineIndicator](../src/components/OfflineIndicator.tsx) listens to `online` / `offline` events and shows a banner when offline. The message notes that data is local.

## Export on iOS

`exportWorkoutLogs` in [useHistory](../src/features/history/hooks/useHistory.ts):

1. Prefers `navigator.share` with a `File` (works in installed iOS PWAs).
2. Falls back to `URL.createObjectURL` + hidden `<a download>`.

The old data-URI approach was unreliable on iOS.

## What Works Offline

Once the app is installed and the service worker has cached the shell:

- Logging sets, swapping equipment, opening bundled movement guides and finishing workouts
- Viewing history and programs
- Progress charts (computed from local data)

The [Workbox configuration](../vite.config.ts) includes WebP thumbnails and JavaScript chunks. The app imports the [3D player](../tools/motion3d/player.mjs) when you open a guide. Once installation finishes, even the first open works offline. Identical thumbnails can share one cached URL.

Guide artwork ships with the app. Updating a guide under the same ID leaves saved programs and workouts intact. Changes to program rows follow the [template migration procedure](storage.md#changing-a-built-in-template).
