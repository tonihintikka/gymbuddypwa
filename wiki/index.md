# GymTrack wiki

Open the page for the feature you are changing. Follow the [coding workflow](../AGENTS.md#workflow-for-every-change) and use the [log](log.md) for earlier decisions.

## Architecture

- [Architecture](architecture.md) (tab shell, feature folders, where state lives)
- [Data models](data-models.md) (`Exercise`, `Program`, `WorkoutLog`, and `SetLog` in `src/types/models.ts`)
- [Storage](storage.md) (IndexedDB stores, the React hook, and built-in program seeding)
- [Backup and storage](backup-and-storage.md) (export every store, merge or replace on import, and persistent storage)

## Features

- [Exercises](exercise.md) (built-in 3D guides, custom exercises, SVG fallback and joint checks)
- [Programs](program.md) (day editing, alternatives and the 40+ rest times)
- [Workout flow](workout-flow.md) (set drafts, equipment changes, timers and saving a session)
- [RIR tracking](rir-tracking.md) (reps in reserve on a set, target RIR, and the next-session load hint)
- [History](history.md) (past workouts, edits, and JSON export)
- [Progress](progress.md) (daily exercise results, chart selection and the last exercise viewed)

## PWA

- [PWA and offline](pwa.md) (updates, local program data and troubleshooting an old Lower B)
- [Testing](testing.md) (release results, WebKit upgrades and the installed iPhone test)
- [Safari and WebKit](safari-webkit.md) (button box model, the fixed tab bar, and how an installed PWA picks up new CSS)

## Bugs and decisions

- [iPhone keyboard hides the active set field](bugs/ios-set-entry-focus.md) (viewport movement, focus loss on submit and regression checks)
- [Bottom nav not fixed](bugs/bottom-nav-not-fixed.md) (page width and the old RIR table)
- [Global CSS leaks](bugs/global-css-leaks.md) (button and summary styles shared across screens)
