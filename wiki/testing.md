# Testing GymTrack

## Before a release

From the repository root, run `npm test` and `npm run acceptance`. The latter runs the TypeScript application and Vite project checks, builds the production PWA and tests it in a fresh Chrome profile. It starts its own loopback server and requires Google Chrome on the machine. Run `npm run typecheck` for the type checks alone. Run `npm run lint` separately.

The [workout acceptance script](../scripts/workout-acceptance.mjs) uses the normal workout, history, progress and backup screens. The first browser profile performs the workout. The second starts with empty history and imports the actual JSON download. Both profiles are temporary.

| Check | Expected result |
| --- | --- |
| Start Day 1 of the five-day program. Log 60 kg × 8 on Bench Press, switch to Dumbbell Bench Press and log 22.5 kg × 9. | The next button reads Log set 3 once the workout snapshot is saved. |
| Close the page, reopen it offline and save the workout. | The app restores the active exercise. History shows one workout with two sets. |
| Select each exercise in Progress. | Bench press shows 60 kg and 8 reps. Dumbbell bench press shows 22.5 kg and 9 reps. |
| Export from History → Backup & data. Import into the empty profile and open Progress again. | The same workout count, set count and exercise results appear. |

## Installed iPhone app

Use a simulator with test data. Serve the production build with `npm run preview -- --host 127.0.0.1 --port 5180 --strictPort`. In simulator Safari visit the loopback address, use Share → Add to Home Screen, then open the icon.

1. Repeat the two sets in the table. Enter weight and reps with the software keyboard visible. Tap Log set once per set without dismissing the keyboard or swiping.
2. When Log set 3 appears, close the app from the app switcher. Reopen from its icon and finish. Check the two exercises in Progress.
3. For an update check, make a new production build available during an active workout. The workout and its summary should stay on screen until Done. See [PWA updates](pwa.md).

On 2026-12-04 the installed PWA passed steps 1 and 2 in an iPhone 17 Pro simulator running iOS 26.1. XCTest tapped both Log set buttons while the software keyboard was open, terminated the web app, reopened it from its icon and verified the two maximum weights in Progress. The Chrome test covers the offline launch and backup restore.

## Unit and component checks

Vitest runs React Testing Library tests in jsdom. The [active workout store tests](../src/features/workout/__tests__/activeWorkoutStore.test.ts) exercise persistence ordering. The [wiki catalog test](../src/layout/wikiIndex.contract.test.ts) resolves wiki links. jsdom does not apply the app styles or show an iPhone keyboard. Use the installed app for safe areas, input focus and the keyboard.

[Simulator findings](../docs/2026-12-02-simulator-findings-and-backlog.md) record observed failures and the remaining work.

## Automated iPhone workout

Use a dedicated English-language iPhone simulator with a decimal point keypad and test data. Disconnect the hardware keyboard in Simulator. The test saves a real workout to the local QA profile and terminates the standalone web app to check recovery.

1. Run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 5234 --strictPort`.
2. In simulator Safari, open `http://127.0.0.1:5234/`. Add the page to the Home Screen as **GymTrack QA** with Open as Web App enabled. Keep the icon on page one or two. Start with the program list or the default 40+ program and no unfinished workout.
3. Find the simulator UUID with `xcrun simctl list devices booted`. From the repository root run `bash scripts/ios/run.sh <UUID>`. The [runner](../scripts/ios/run.sh) copies its Xcode project to a temporary directory and prints the result folder.
4. Open the resulting `.xcresult` in Xcode. Review both keyboard screenshots. The Log set button must be above the keyboard for each tap. XCTest can query the keyboard frame only when the accessibility process exposes it. Check for new Web or SpringBoard reports in `~/Library/Logs/DiagnosticReports` after the test exits.

[Phone.swift](../scripts/ios/Phone.swift) opens Lower B, enters 42.5 kg × 12 twice on Hack Squat, reopens the PWA from its icon, skips the countdown and changes to Goblet Squat. The position must still read 4 / 6. The test then saves the workout.

Run `node scripts/guide-acceptance.mjs` after building to exercise the other viewports, a guide without artwork, offline interaction and the Finnish form. Set `WEBKIT_EXECUTABLE` to an installed Playwright WebKit executable if it lives outside the default location.

## Upgrade from the previous release

Build commit `4a78187` in a separate directory. Keep its `dist` folder, then build the current checkout. Run `node scripts/upgrade-acceptance.mjs /path/to/old/dist`. The [upgrade test](../scripts/upgrade-acceptance.mjs) uses a temporary WebKit profile and a loopback origin. It logs a set, edits Lower A, switches the served build and checks that Lower B gets a timer while the edited day, history and active session survive. It also opens the guide offline.

## 3D guides

Run `npm run check:motion` from the repository root to check the 3D catalog without a browser. Run `npm --prefix tools/motion3d test` for [regression and contact tests](../tools/motion3d/check-poses.mjs). These include a horizontal shoe on a straightened leg and a knee bending backwards. Both examples preserve bone lengths. The [lower-body tests](../tools/motion3d/check-lower.mjs) also check floor clearance, weight contact and the alternating sides of bicycle crunches and mountain climbers. Run `node tools/motion3d/project.mjs` after changing those poses or equipment. The build compares the generated keyframes with the checked-in file.

After a production build, run `node scripts/guides-3d-acceptance.mjs` for WebKit. Add `--chrome` for Chrome. The [test](../scripts/guides-3d-acceptance.mjs) compares the recipe IDs with the full built-in catalog, checks the 28 program IDs and the image files in the service worker cache, goes offline before the first open and checks the thumbnail, movement and focus for every exercise. It also checks camera controls, measurements, small displays and the SVG fallback. Set `WEBKIT_EXECUTABLE` as above if needed.

The [iPhone check](../scripts/ios/Phone.swift) captures the default 3D view and the side view of Hack Squat before entering sets. Review the screenshots for empty canvases and controls obscured by the keyboard.
