/**
 * Bottom tabs. Programs and Exercises are reached from the Workout tab,
 * so an old saved value such as "exercises" falls back to "workout".
 */
export const TABS = ['workout', 'history', 'progress'] as const;
export type Tab = (typeof TABS)[number];

export function normalizeTab(value: unknown): Tab {
  return TABS.find(tab => tab === value) ?? 'workout';
}
