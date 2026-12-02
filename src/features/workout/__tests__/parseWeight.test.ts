import { describe, expect, it } from 'vitest';
import { parseWeightInput } from '../parseWeight';

describe('parseWeightInput', () => {
  it('reads whole numbers and both decimal separators', () => {
    expect(parseWeightInput('60')).toBe(60);
    expect(parseWeightInput('62.5')).toBe(62.5);
    expect(parseWeightInput('62,5')).toBe(62.5);
    expect(parseWeightInput(' 0 ')).toBe(0);
  });

  it('rejects empty, partial and non-numeric input', () => {
    expect(parseWeightInput('')).toBeNull();
    expect(parseWeightInput('62,')).toBeNull();
    expect(parseWeightInput(',5')).toBeNull();
    expect(parseWeightInput('-5')).toBeNull();
    expect(parseWeightInput('1,2,3')).toBeNull();
    expect(parseWeightInput('kg')).toBeNull();
  });
});
