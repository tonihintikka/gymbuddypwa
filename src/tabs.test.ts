import { describe, expect, it } from 'vitest';
import { normalizeTab } from './tabs';

describe('normalizeTab', () => {
  it('keeps the three tabs', () => {
    expect(normalizeTab('workout')).toBe('workout');
    expect(normalizeTab('history')).toBe('history');
    expect(normalizeTab('progress')).toBe('progress');
  });

  it('sends the removed tabs to workout', () => {
    expect(normalizeTab('exercises')).toBe('workout');
    expect(normalizeTab('programs')).toBe('workout');
  });

  it('does not accept a raw hash', () => {
    expect(normalizeTab('#programs')).toBe('workout');
    expect(normalizeTab('#history')).toBe('workout');
  });

  it('sends null, undefined and garbage to workout', () => {
    expect(normalizeTab(null)).toBe('workout');
    expect(normalizeTab(undefined)).toBe('workout');
    expect(normalizeTab('')).toBe('workout');
    expect(normalizeTab('HISTORY')).toBe('workout');
    expect(normalizeTab(42)).toBe('workout');
    expect(normalizeTab({})).toBe('workout');
  });
});
