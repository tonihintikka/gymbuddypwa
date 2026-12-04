# GymTrack PWA

GymTrack lets you record sets on your phone, switch equipment during a workout and review the lifts you performed. After installation, a workout can be resumed and saved offline. Export a backup from History to keep a copy outside the device.

## Current implementation

- [Architecture and data ownership](wiki/architecture.md) covers the program, active workout, saved history and reports.
- [Workout flow](wiki/workout-flow.md) covers day editing, equipment changes and logging a set with the phone keypad open.
- [Release checks](wiki/testing.md) cover the build, the workout acceptance test and the installed iPhone app.
- [Open simulator findings](docs/2026-12-02-simulator-findings-and-backlog.md) track outstanding mobile issues. [Archived plans](docs/archive/README.md) preserve earlier proposals.

The [wiki](wiki/index.md) describes the checked-out source. See the [hosted demo](https://gymbuddypwa.vercel.app) for the deployed version.

## Technology

- React 19 + TypeScript
- Vite + `vite-plugin-pwa` (Workbox)
- IndexedDB
- Chart.js
- Vitest

## Getting Started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

### Install as PWA

Use the browser's "Install" or "Add to Home Screen" option. Once installed, the app opens in standalone mode and works offline.

## Data

Everything stays on the device. Clearing browser data removes workouts and programs.

## Project Structure

For the compiled map of the code (architecture, features, storage, PWA), see the **[wiki](wiki/index.md)**.

Key locations:

- `src/features/` — feature modules (exercise, program, workout, history, progress)
- `src/services/db.ts` — IndexedDB
- `src/types/models.ts` — domain types

## Changelog

Recent changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

MIT
