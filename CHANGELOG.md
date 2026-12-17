# Changelog

All notable changes to GymTrack PWA are documented here.

## 2026-12-17

### Lateral raise machine

- Day 3 of the 40+ program can substitute a chest-supported lateral raise machine for the dumbbell lateral raise. The same choice is on the push day of Push/Pull/Legs. Open **Alternatives** and tap **Use today**. The row keeps its sets, reps and RIR 2.
- The machine guide shows a seat, a chest pad and two levers with handles. Raise the handles out to about shoulder height and lower them under control.

### Set entry on iPhone

- Keep Weight and Reps visible when the keyboard opens and the screen shifts. Tapping Log set keeps the active field focused.

## 2026-12-15

### Exercise library

- Open any built-in guide from the exercise list. Search by Finnish name, English name or alias and filter for your own exercises.
- Add written instructions to a custom exercise and edit it without losing its links to programs and history.
- Preview a guide during training before tapping **Add** to include the movement in the workout.

### Exercise guides for the full catalog

- Added 3D guides, workout thumbnails and Finnish and English instructions for the remaining 54 built-in exercise IDs. All 82 entries now have an offline guide. The catalog includes several names for the same movement.
- Added an alphabetical exercise picker to the standalone preview and foot outlines to the overhead view of back squats, front squats, Smith squats and sumo deadlifts.

### Joint angles

- Updated the 40+ animations and thumbnails so hands follow forearms and feet follow the shin or footplate. The 3D generator now stops when a joint exceeds the model’s angle limits.
- Hip thrust keeps the arms on the bench. An elbow folded back over the shoulder now stops the build.
- The hip thrust guide holds a barbell across the hip crease. The hands stay on the bar just outside the hips.
- The hip thrust bar rests on the front of the hips instead of passing through the body.

## 2026-12-14

### 3D exercise guides

- Tap the workout thumbnail or **Exercise guide** to open the [3D guide](wiki/exercise.md#3d-exercise-guides) for the current exercise. All 28 movements in the 40+ program, including alternatives, work offline.
- Drag to rotate the model or choose one of five views. Play a repetition at half speed, pause it or drag the slider to inspect a position.
- Show the joints and adjust five body measurements on the model. The settings reset when you reload the app.
- Devices without WebGL 2 still show an animated diagram. Exercises with only a written description keep their text guide.

### Active workout

- The header shows elapsed time, targets and your position in the workout. Most controls use Finnish when the device language is Finnish.
- Search by exercise name or alias to switch exercises during a workout. The set count carries over, and the form keeps separate drafts for each exercise at that position until the workout ends or the app reloads.
- Lower A and Lower B in the 40+ program now include rest timers. A running timer resumes when you reopen the workout. Existing installations get the new rest times on days that still match a published default.
- Added [tests for the installed iPhone app and WebKit upgrades](wiki/testing.md) and fixed the ESLint errors and warning.

[PR #1](https://github.com/tonihintikka/gymbuddypwa/pull/1) shipped in `184739a`. The 3D guides followed in `fe45769`.

## 2026-12-11

- Updated the 40+ lower days. Lower B starts with Bird Dog and offers Lever Squat as a Hack Squat alternative. [Program migration](wiki/storage.md#changing-a-built-in-template) preserves edited rows.

## 2026-12-09

- Added Finnish and English descriptions to built-in exercises and alternative names to selected entries.
- Added four lat pulldown grips (Wide Overhand, Close Neutral with a V-handle, Underhand and Wide Neutral) and machine exercises for the chest and rear delts.

## 2026-12-04

- Edit a program day or substitute equipment for one workout. Sets appear under the exercise performed.
- Progress charts use matching training days and show fractional weights. Log set is directly below the weight and rep fields.
- The next set button waits for the active workout write to commit. The acceptance test closes the page, resumes offline and restores an exported backup into an empty profile.
- The production build now checks both TypeScript projects before bundling.

## 2026-12-02

### Fixed
- A weight typed with a decimal comma (62,5) is accepted. Before, an iPhone with a comma region could not log any decimal weight: the button did nothing and showed no message. Editing a weight in History no longer drops the decimals.
- The workout summary shows after Save even when an app update is waiting. The update now applies after Done.
- The day-card header and the start screen text links no longer show as solid blue blocks with unreadable text. They inherited the filled background that App.css gives every button. The Back button of the Programs and Exercises sub-views had the same problem.
- The workout summary lists the exercises one under the other again. An unused rule in History.css laid them out in a row, and on a phone the first exercise was off screen.

### Changed (sub-views)
- The Programs and Exercises sub-views show only Back in their header. The screen below has its own heading ("Workout Programs", "Exercises"), so the title showed twice.

### Added
- The active program is derived from the newest saved workout that has a program (`findActiveProgram`). Nothing is stored. The start screen uses it from the next change on.
- An unfinished workout survives a reload. It is stored in the `settings` store as `activeWorkout`, restored at start (the Workout tab opens), and deleted after Finish. It never appears in History or Progress.
- A "Last time" row under the exercise header: the date and every set (with RIR where logged) of the previous saved workout. Tapping a set fills the form.

### Changed
- The bottom bar has three tabs: Workout, History, Progress. Programs and Exercises open from the Workout start screen ("Change program / Edit programs", "Edit exercises") with a Back button. A saved Programs or Exercises tab opens Workout.
- The Workout tab opens on the program you trained last, with its days as cards. Tap a day to see its exercises (sets, reps, RIR); only the Start button starts the workout. "Show all programs" opens the old list. "Start empty workout" is now a small secondary button.
- The target line shows progress (`2 of 3 sets`, with a check mark at the target) and the button says `Log set 3`.
- The RIR suggestion is shorter ("Try 62.5 kg (+2.5 kg).") because the row shows the numbers. When it comes from an older workout it names the date.
- The set form starts fresh on each exercise: the weight from the previous exercise is no longer carried over, reps stay after logging a set, and a rep range such as 8-12 is shown as a placeholder instead of being put into the number field. Weight and reps ask for the decimal and numeric keyboards.
- The workout timer counts from the workout's start time. It no longer restarts after a tab switch, and the header and the summary use the same duration.
- Finish Workout opens a dialog: save, keep training, or discard (with a second confirmation). A workout with no sets is never saved. A failed save keeps the workout and shows an error instead of the summary.
- A new service worker no longer reloads the app in the middle of a workout. The update applies when the workout and its summary are closed (`registerType: 'prompt'`).

## 2026-11-26

### Fixed
- Bottom navigation stays fixed on iOS after the RIR column made the logged-sets table wider than the phone. The document no longer scrolls; the sets table scrolls inside itself. See `wiki/bugs/bottom-nav-not-fixed.md`.

## 2026-11-25

### Added
- Optional `rir` on each logged set (0–5 picker) and optional `targetRir` on program exercises.
- The 5-day recovery program now targets RIR 2–3. Existing saved copies gain the missing targets without a full overwrite.
- A next-session suggestion from the last logged RIR: hold and ease off at 0–1, keep the weight at 2, add 2.5 kg at 3 or more.
- Wiki page `wiki/rir-tracking.md`.

## 2026-11-24

### Added
- **Multi-day program support** (`Program.days[]`). Starting a program with days shows a day picker and only loads that day's exercises.
- **5-Day Recovery-Friendly (40+)** built-in program with Upper/Lower style days.
- New exercises: Hack Squat, Angled T-Bar Row, T-Bar Row (close grip), and related variants.
- **Day name in active workout header** so the user always knows which session they are in.
- Larger day cards and clearer "Start Day" button in the day picker.
- iOS PWA meta tags (`apple-mobile-web-app-capable`, status bar style, title) and safe-area insets.
- Improved offline support: `navigateFallback` for SPA routes, clearer offline indicator message.
- **Karpathy-style wiki** under `wiki/` documenting architecture, data models, storage, and workout flow.
- Tests for multi-day program day selection.

### Changed
- Built-in program seeding now migrates existing IndexedDB entries when the code version gains a `days` structure.
- Export history now uses Web Share API on iOS (with Blob fallback) instead of a data-URI download, which was unreliable in Safari/PWA.

### Fixed
- Export History button did nothing on iOS.

## 2025

### Progress Visualization
- Added progress tab with Chart.js.
- Estimated 1RM (Epley), max weight, and total volume charts.
- Exercise-specific progress series.
- Smart exercise prioritization in the progress view (`useExercisesWithHistory`): exercises with data shown first, with workout counts.

### Exercise Structure
- Muscle group and category classifications on exercises.
- 50+ built-in exercises covering major muscle groups.
- Grouping by base movement (e.g. all bench press variations).
- Advanced filtering in both the exercise screen and the add-exercise dialog.

### UI / UX
- Card-based redesign of exercise selection.
- Color-coded metadata badges, improved typography and spacing.
- Accessibility improvements (ARIA labels, contrast, touch targets).

### Workout Flow
- Empty workout can be saved as a new program.
- Workout state lifted so it survives tab switches.
- Editable workout history (weight and reps of past sets).

### Data
- Export workout history as JSON (initially data-URI based).

### Quality
- Test suite stabilized (Vitest + Testing Library).
- Feature branching and documentation practices established.

## 2025-04

### Initial Release
- Core PWA: React 19, TypeScript, Vite, IndexedDB.
- Workout logging, programs, exercises, history.
- Offline support via service worker.
- Deployed to Vercel.

Initial development was done in roughly 5.5 hours across two days using multiple AI models for specification, rules, and implementation.
