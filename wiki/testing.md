# Testing GymTrack

## Local library checks on 2026-12-15

All 240 tests in 35 files passed. The [library test](#exercise-library-checks) ran offline in WebKit. The [installed iPhone check](#automated-iphone-workout) passed on an iPhone 17 Pro simulator with iOS 26.1. The exercise name and both Log set buttons were visible above the software keyboard in the screenshots.

SpringBoard crashed in `XCTAutomationSession` about 0.15 seconds after the test suite passed. The faulting frame matches the December 14 reports. No new web app crash report appeared.

## Catalog checks on 2026-12-15

The catalog has 82 built-in exercise IDs, including 28 in the 40+ program. The [offline guide test](#3d-guides) opened every entry in WebKit and Chrome after stopping the server. Vitest passed 238 tests in 34 files. The motion suite passed 130 tests. These checks cover browser behavior and model geometry. These results describe the catalog release before the library changes.

The first upgrade runs occasionally reopened the previous build. The test passed an asynchronous predicate to Playwright, which returned before the new worker finished installing. The [upgrade check](../scripts/upgrade-acceptance.mjs) now waits for the replacement worker to reach `installed` while the old workout is still visible. It checks the new entry script on the first reopen and verifies the saved data before disconnecting the server.

## Release verification on 2026-12-14

Vercel reported a successful production deployment for [PR #1](https://github.com/tonihintikka/gymbuddypwa/pull/1) at commit `184739a`. Its tree matched the tested commit `184c56e`. These results concern that release.

| Check | Result |
| --- | --- |
| ESLint and Vitest | Zero lint errors or warnings. All 236 tests passed in 34 files. |
| Production build and Chrome | Passed offline resume, history, progress and backup restore. |
| Playwright WebKit | Passed the 28-guide preview, Finnish set form, missing artwork and the same-origin upgrade from `4a78187`. |
| Installed PWA on iPhone 17 Pro, iOS 26.1 simulator | Passed the [Lower B test](#automated-iphone-workout). Both screenshots showed the full Log set button above the keyboard. SpringBoard crashed in `XCTAutomationSession` after the final test passed. |
| iOS 27.2 simulator | Inconclusive. The app opened to a blank screen and system processes crashed. The cause remains open. |
| VoiceOver on a physical iPhone | Still needs a manual check. |

## Before a release

Run these commands from the repository root with dependencies installed in both the root and [motion tool](../tools/motion3d/README.md#ajo) directories. The Chrome script uses local Google Chrome. The guide and upgrade scripts need a Playwright WebKit executable. If it lives outside Playwright’s default location, set `WEBKIT_EXECUTABLE` for those scripts.

```sh
npm run lint -- --max-warnings=0
npm test
npm --prefix tools/motion3d test
npm --prefix tools/motion3d run build
npm run acceptance
node scripts/set-keyboard-acceptance.mjs
node scripts/exercise-library-acceptance.mjs
node scripts/guide-acceptance.mjs
node scripts/guides-3d-acceptance.mjs
node scripts/guides-3d-acceptance.mjs --chrome
```

`npm run acceptance` runs `npm run build` and starts a loopback server for Chrome. The build runs `tsc -b`, `npm run check:motion` and Vite. [tsconfig.app.json](../tsconfig.app.json) excludes test files. Vitest runs those tests separately. The [WebKit upgrade check](#upgrade-from-the-previous-release) needs an older build as well.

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

## Set entry with a keyboard

See [the iPhone keyboard bug](bugs/ios-set-entry-focus.md) for the symptom and fix. The [WebKit keypad test](../scripts/set-keyboard-acceptance.mjs) opens Upper B with five previous sets, logs two sets and edits the third. The script simulates the keyboard resize and subsequent pan by changing `visualViewport` in desktop WebKit. The test checks the field position and focus separately, including a tap on Log set. Use the installed test below for the actual iPhone keyboard.

## Automated iPhone workout

Use a dedicated English-language iPhone simulator with a decimal point keypad and test data. Disconnect the hardware keyboard in Simulator. The test saves two Upper B workouts and one Lower B workout to the local QA profile and terminates the standalone web app to check recovery.

1. Run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 5234 --strictPort`.
2. In simulator Safari, open `http://127.0.0.1:5234/`. Add the page to the Home Screen as **GymTrack QA** with Open as Web App enabled. Keep the icon on page one or two. Start with the program list or the default 40+ program and no unfinished workout.
3. Find the simulator UUID with `xcrun simctl list devices booted`. From the repository root run `bash scripts/ios/run.sh <UUID>`. The [runner](../scripts/ios/run.sh) copies its Xcode project to a temporary directory and prints the result folder.
4. Open the resulting `.xcresult` in Xcode. Review the exercise editor, the Upper B keypad before and after the edit, and both Lower B set screenshots. The Log set button must be above the keyboard for each tap. XCTest can query the keyboard frame only when the accessibility process exposes it. Check for new Web or SpringBoard reports in `~/Library/Logs/DiagnosticReports` after the test exits.

[Phone.swift](../scripts/ios/Phone.swift) enters a name in the exercise editor, cancels and opens the Bench Press guide. It saves five sets on Incline Bench Press to populate the history and load hint. On a second Upper B workout it opens Weight after two sets, waits for the keypad to settle and changes 40 to 41.5 kg for set 3.

It then opens Lower B, enters 42.5 kg × 12 twice on Hack Squat, reopens the PWA from its icon, skips the countdown and changes to Goblet Squat. The position must still read 4 / 6. The test then saves the workout.

## Exercise library checks

[The WebKit library test](../scripts/exercise-library-acceptance.mjs) stops the local server after the service worker takes control. It checks the library on a narrow screen and a phone turned sideways, opens an offline 3D guide, adds a custom exercise and renames it. It compares the saved ID and text, reloads the app and opens the written guide from an empty workout. Set `GYM_SCREENSHOTS` to an output directory to keep the Finnish library and form screenshots.

## WebKit guide checks

[guide-acceptance.mjs](../scripts/guide-acceptance.mjs) opens, scrubs and closes the 29 movements in the [40+ SVG preview](../docs/treeniliikkeen-vaihto.html). After editing a 40+ guide, regenerate [the preview data](../docs/guide-preview.js) with `node scripts/build-guide-preview.mjs` before testing.

The script then checks the production build separately. It enters `42,5`, reps, RIR 0 and three modifiers, opens a guide offline, checks the draft and switches equipment. It also checks the Goblet Squat overhead view and the 3D guide for Decline Bench Press. The [workout screen tests](../src/features/workout/components/__tests__/ActiveWorkoutScreen.test.tsx) cover the generic icon and text button for custom exercises. The installed iPhone test covers the actual software keyboard.

## Upgrade from the previous release

For this migration, use `4a78187` as the baseline. Its Lower B rows have no structured rest times. Build that commit in a separate directory and keep the resulting `dist` folder. Build the current checkout too. Both folders must contain `sw.js`.

```sh
node scripts/upgrade-acceptance.mjs /path/to/old/dist
```

The [upgrade script](../scripts/upgrade-acceptance.mjs) serves both builds successively from one loopback origin in a temporary WebKit profile. It logs 42.5 kg × 12 with RIR 0 on the old build, edits Lower A and waits for the replacement service worker. It then closes the old page and [checks which build opens](#catalog-checks-on-2026-12-15).

The **saved template** must gain `restSeconds: 90` for Hack Squat. The **active session**, edited Lower A, history and database version must remain unchanged. The script also opens the Hack Squat guide offline. For later migrations, update the baseline and assertions together.

## 3D guides

Run `npm run check:motion` from the repository root to check the 3D catalog without a browser. Run `npm --prefix tools/motion3d test` for [regression and contact tests](../tools/motion3d/check-poses.mjs). These include a horizontal shoe on a straightened leg, a knee bending backwards, a hip thrust hand that leaves the bar, a hip thrust elbow folded up over the shoulder, and a hip thrust bar moved into the pelvis. The examples preserve bone lengths. The bar check compares the rod with the shirt, pelvis and thigh meshes. The [lower-body tests](../tools/motion3d/check-lower.mjs) also check floor clearance, weight contact and the alternating sides of bicycle crunches and mountain climbers. Run `node tools/motion3d/project.mjs` after changing those poses or equipment. The build compares the generated keyframes with the checked-in file.

After a production build, run `node scripts/guides-3d-acceptance.mjs` for WebKit. Add `--chrome` for Chrome. The [test](../scripts/guides-3d-acceptance.mjs) compares the recipe IDs with the full built-in catalog, checks the 29 program IDs and the image files in the service worker cache, goes offline before the first open and checks the thumbnail, movement and focus for every exercise. It also checks camera controls, measurements, small displays and the SVG fallback. Set `WEBKIT_EXECUTABLE` as above if needed.

The [iPhone check](../scripts/ios/Phone.swift) captures the default 3D view and the side view of Hack Squat before entering sets. Review the screenshots for empty canvases and controls obscured by the keyboard.
