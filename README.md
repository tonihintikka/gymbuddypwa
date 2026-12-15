# GymTrack PWA

[Open GymTrack](https://gymbuddypwa.vercel.app) to log sets on your phone. The app saves workouts in this browser on this device. Once the service worker has cached the app, you can train offline.

## During a workout

Expand a day to see the exercises. **Start** begins the workout. The active screen shows elapsed time, the current exercise and your targets. On a Finnish device most training controls use Finnish. The program list and some other screens still use English.

| I want to… | What to do |
| --- | --- |
| See how a movement works | Tap **Exercise guide** (Liikeohje). The 40+ program has 28 illustrated guides including alternatives. During training, a dumbbell icon takes the place of missing artwork. You can still read a description if one exists. |
| Use different equipment today | Tap **Alternatives** (Vaihda liike). Switching from Hack Squat to Goblet Squat keeps you at exercise 4 of 6 in Lower B. Both exercises count toward the same two-set target. History keeps their weights separate. |
| Change future workouts | Expand the program day, open **Edit day** and save the new default or alternatives. |
| Repeat a set | Tap a previous set to fill weight and reps. Enter decimals with a comma or a point. Tap **Log set** (Kirjaa sarja) and wait for the next set number. |
| Rest between sets | The default 40+ lower days include a countdown. For Romanian Deadlift, choose a duration first. **Skip** (Ohita) ends the countdown. |

## On iPhone

Open the app in Safari, use **Share → Add to Home Screen**, then launch it from its icon while online. Return through the same icon to resume a workout. Logged sets and a running rest timer survive a restart. Unsaved input stays in memory only.

The app checks for updates when it comes to the foreground. Finish your workout and close the summary to let a waiting update load. If the program still looks different, [check the saved template](wiki/pwa.md#when-lower-b-looks-out-of-date).

Use **History → Backup & data** to [export a backup](wiki/backup-and-storage.md) before clearing browser data or moving to a new device. The file excludes unfinished workouts. There is no account sync.

## Local development

Read the [coding workflow](AGENTS.md#workflow-for-every-change) before making changes.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Use a [production build](wiki/testing.md) to test installation, updates and offline use.

- [Wiki](wiki/index.md) and [architecture](wiki/architecture.md) explain the React, TypeScript and IndexedDB code.
- [Workout flow](wiki/workout-flow.md) covers set entry, equipment changes and recovery.
- [Changing a built-in template](wiki/storage.md#changing-a-built-in-template) explains how to upgrade saved programs. [Movement guide instructions](tools/motion/README.md) cover illustrations and text.
- [Release checks](wiki/testing.md) cover Chrome, WebKit and the installed iPhone app. See [simulator findings](docs/2026-12-02-simulator-findings-and-backlog.md) for open checks.
- [Changelog](CHANGELOG.md) and [archived plans](docs/archive/README.md) record earlier work.

## License

MIT
