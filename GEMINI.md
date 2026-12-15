# Gemini Configuration for GymTrack PWA

Start every task with the [GymTrack workflow](AGENTS.md#workflow-for-every-change). It covers documentation before coding, acceptance checks and the final documentation review.

## 1. Core Commands

- **Install dependencies:** `npm install`
- **Run development server:** `npm run dev`
- **Run tests:** `npm test`
- **Run linter:** `npm run lint`
- **Build for production:** `npm run build`

## 2. Architectural Conventions

- **State Management:** Use custom React Hooks (`useSomething`) and React Context for state management. [useWorkout](src/features/workout/hooks/useWorkout.ts) owns the workout state. [WorkoutProvider](src/features/workout/context/WorkoutContext.tsx) shares it with [useWorkoutContext](src/features/workout/context/useWorkoutContext.ts). Avoid introducing new state management libraries like Redux or Zustand.
- **Component Structure:** Components are organized by feature under `src/features/`. Keep components, hooks and tests with the feature they serve. Shared components are in `src/components/`.
- **Styling:** Use the existing feature CSS and app styles. Do not introduce other styling libraries like styled-components or Tailwind CSS.
- **Data Models:** All core data types (e.g., `WorkoutLog`, `Exercise`, `Program`) are centralized in `src/types/models.ts`. Always use these types.
- **Database:** Use `src/services/db.ts`, `useIndexedDB` or the existing feature store for transactions. Do not interact with IndexedDB directly in components.
- **File Naming:**
    - Components: `PascalCase.tsx` (e.g., `ExerciseList.tsx`)
    - Hooks: `useCamelCase.ts` (e.g., `useExercises.ts`)
    - Utilities: `camelCase.ts` (e.g., `dateFormatters.ts`)

## 3. Key Files & Directories

- **`src/types/models.ts`**: The single source of truth for all data structures.
- **`src/services/db.ts`**: The core IndexedDB service definition.
- **`src/hooks/useIndexedDB.ts`**: The primary hook for interacting with the database.
- **`src/features/`**: All application features are modularized here. When adding a new feature, follow the existing structure.
- [vite.config.ts](vite.config.ts) defines the manifest and Workbox settings. [main.tsx](src/main.tsx) registers the service worker.
- **`eslint.config.js`**: ESLint configuration.
- [AGENTS.md](AGENTS.md) links to the wiki, program migration procedure and movement guide instructions.

## 4. Development Goals & Rules

- **Goal:** This is a Progressive Web App (PWA). Offline-first capabilities, fast performance, and a mobile-first design are the highest priorities.
- **Rule:** Before committing, always run `npm test` and `npm run lint` to ensure all checks pass.
- **Rule:** When creating a new component, also create a corresponding test file under the `__tests__` directory.
- **Rule:** All interactive UI elements must have a minimum touch target of 48x48px.
- **Rule:** Use functional components with hooks. Avoid class components.
- **Rule:** Avoid the use of the `any` type in TypeScript. Use specific types or interfaces.
- **"Don't Touch":** Avoid making changes to configuration files like `vite.config.ts`, `tsconfig.json`, and `eslint.config.js` unless the task is specifically about changing project configuration.

## 5. PWA Requirements

- The app must be fully functional offline.
- Workbox precaches the app. Workout data lives in IndexedDB. [Pending updates](wiki/pwa.md#updates-while-training) wait for the active workout and summary to close.
- Check the icons in the generated manifest before release. Follow the [release checks](wiki/testing.md) for the production build and installed PWA.
