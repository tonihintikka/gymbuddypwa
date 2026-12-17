# GymTrack PWA

[Open GymTrack](https://gymbuddypwa.vercel.app) to log sets on your phone. The app saves workouts in this browser on this device. Once the service worker has cached the app, you can train offline.

## During a workout

Expand a day to see the exercises. **Start** begins the workout. The active screen shows elapsed time, the current exercise and your targets. On a Finnish device most training controls use Finnish. The program list and some other screens still use English.

| I want to… | What to do |
| --- | --- |
| See how a movement works | Tap the thumbnail or **Exercise guide** (Liikeohje). All 83 built-in entries have an offline guide, including the 29 movements in the 40+ program. |
| Use different equipment today | Tap **Alternatives** (Vaihda liike). Switching from Hack Squat to Goblet Squat keeps you at exercise 4 of 6 in Lower B. Both exercises count toward the same two-set target. History keeps their weights separate. |
| Change future workouts | Expand the program day, open **Edit day** and save the new default or alternatives. |
| Repeat a set | Tap a previous set to fill weight and reps. Enter decimals with a comma or a point. Tap **Log set** (Kirjaa sarja) without closing the keyboard. Wait for the next set number. |
| Rest between sets | The default 40+ lower days include a countdown. For Romanian Deadlift, choose a duration first. **Skip** (Ohita) ends the countdown. |

## Exercise library

On the Workout start screen, choose **Edit exercises** (Liikekirjasto). Search by Finnish or English name or try an alias such as `RDL`. Tap a movement to open its guide. During a workout, **Add Exercise** opens the same list with a separate **Add** button.

Use **Add Exercise** in the [library](wiki/exercise.md#exercise-library) to create a custom exercise with a written guide. Open **Custom** (Omat) to change its name or instructions. The ID stays the same in programs and history.

## Exercise guides

Play a repetition, slow it to half speed or drag the slider to pause at a particular position. Rotate the model or pick one of five views. In the overhead squat view, the outlines show foot position and direction. The measurement controls change the example model and reset on reload. Machine shapes are schematic.

If WebGL 2 is unavailable, the guide shows an animated diagram. Custom exercises keep their own names and use a dumbbell icon. A written description, if available, opens during the workout.

## On iPhone

Open the app in Safari, use **Share → Add to Home Screen**, then launch it from its icon while online. Return through the same icon to resume a workout. Logged sets and a running rest timer survive a restart. Unsaved input stays in memory only.

The app checks for updates when you return to it. Finish your workout and close the summary to let a waiting update load. If the program still looks different, [check the saved template](wiki/pwa.md#when-lower-b-looks-out-of-date).

Use **History → Backup & data** to [export a backup](wiki/backup-and-storage.md) before clearing browser data or moving to a new device. The file excludes unfinished workouts. There is no account sync.

## Local development

Read the [coding workflow](AGENTS.md#workflow-for-every-change) before making changes. Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Use a [production build](wiki/testing.md) to test installation, updates and offline use.

- [Wiki](wiki/index.md) and [architecture](wiki/architecture.md) explain the React, TypeScript and IndexedDB code.
- [Workout flow](wiki/workout-flow.md) covers set entry, equipment changes and recovery.
- [Changing a built-in template](wiki/storage.md#changing-a-built-in-template) explains how to upgrade saved programs. [3D guide instructions](tools/motion3d/README.md) cover poses, equipment, thumbnails and the offline HTML preview. The [illustration guide](tools/motion/README.md) covers text and SVG diagrams.
- [Release checks](wiki/testing.md) cover Chrome, WebKit and the installed iPhone app. See [simulator findings](docs/2026-12-02-simulator-findings-and-backlog.md) for open checks.
- [Changelog](CHANGELOG.md) and [archived plans](docs/archive/README.md) record earlier work.

## License

MIT
