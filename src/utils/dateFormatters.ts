/**
 * Date formatting utility functions
 */

/**
 * Format a date as a readable string (e.g., "Monday, January 1, 2023")
 */
export const formatDate = (date: Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Format a date as a short string (e.g., "Jan 1, 2023")
 */
export const formatShortDate = (date: Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format a date as time (e.g., "3:30 PM")
 */
export const formatTime = (date: Date): string => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Elapsed time between a start and now as HH:MM:SS. A string start is accepted
 * (a workout restored from a JSON backup). A start in the future counts as zero.
 * The workout header and the summary both use this, so they cannot disagree.
 */
export const formatElapsed = (start: Date | string, now: Date = new Date()): string => {
  const diff = Math.max(0, now.getTime() - new Date(start).getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(n => n.toString().padStart(2, '0')).join(':');
};

/** Day and short month, e.g. "12 Nov". */
export const formatDayMonth = (date: Date | string): string => {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** "Today", "Yesterday", otherwise day and short month. Compares calendar days in local time. */
export const formatSessionDate = (date: Date | string, now: Date = new Date()): string => {
  const value = new Date(date);
  const days = Math.round((startOfDay(now) - startOfDay(value)) / (24 * 60 * 60 * 1000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return formatDayMonth(value);
};
