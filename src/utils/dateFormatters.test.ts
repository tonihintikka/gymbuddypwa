import { describe, expect, it } from 'vitest';
import { formatDayMonth, formatElapsed, formatSessionDate } from './dateFormatters';

describe('formatElapsed', () => {
  const start = new Date('2026-12-02T10:00:00.000Z');

  it('counts from the given start, not from now', () => {
    expect(formatElapsed(start, new Date('2026-12-02T10:00:00.000Z'))).toBe('00:00:00');
    expect(formatElapsed(start, new Date('2026-12-02T10:03:07.900Z'))).toBe('00:03:07');
    expect(formatElapsed(start, new Date('2026-12-02T11:30:00.000Z'))).toBe('01:30:00');
  });

  it('goes past 24 hours without wrapping', () => {
    expect(formatElapsed(start, new Date('2026-12-03T12:00:01.000Z'))).toBe('26:00:01');
  });

  it('accepts a string start, as a JSON-restored workout has', () => {
    expect(formatElapsed('2026-12-02T10:00:00.000Z', new Date('2026-12-02T10:00:42.000Z'))).toBe('00:00:42');
  });

  it('treats a start in the future as zero', () => {
    expect(formatElapsed(start, new Date('2026-12-02T09:59:00.000Z'))).toBe('00:00:00');
  });
});

describe('formatSessionDate', () => {
  const now = new Date(2026, 11, 2, 9, 0, 0); // 2 Dec 2026, local time

  it('says Today and Yesterday by calendar day, not by 24-hour distance', () => {
    expect(formatSessionDate(new Date(2026, 11, 2, 0, 5), now)).toBe('Today');
    expect(formatSessionDate(new Date(2026, 11, 1, 23, 55), now)).toBe('Yesterday');
  });

  it('uses day and short month for older dates', () => {
    expect(formatSessionDate(new Date(2026, 10, 12, 18, 0), now)).toBe('12 Nov');
    expect(formatDayMonth(new Date(2026, 10, 5))).toBe('5 Nov');
  });
});
