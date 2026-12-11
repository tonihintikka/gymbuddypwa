import { describe, expect, it } from 'vitest';
import { builtInPrograms } from '../hooks/usePrograms';
import { migrateBuiltInProgram } from '../migrateBuiltInProgram';
import { previousLowerDays } from '../previousLowerDays';

const template = builtInPrograms.find(program => program.id === 'five-day-40plus')!;

describe('upgrading a saved 40+ program', () => {
  for (const [id, versions] of Object.entries(previousLowerDays)) {
    it.each(versions.map(rows => ({rows})))('upgrades a published ' + id + ' default', ({rows}) => {
      const saved = structuredClone(template);
      saved.days!.find(day => day.id === id)!.exercises = structuredClone(rows);
      expect(migrateBuiltInProgram(saved, template)).toEqual(template);
      expect(migrateBuiltInProgram(template, template)).toBeNull();
    });
  }

  it('keeps an edited Lower B while upgrading an untouched Lower A', () => {
    const saved = structuredClone(template);
    saved.days![1].exercises = structuredClone(previousLowerDays.day2[1]);
    saved.days![3].exercises = structuredClone(previousLowerDays.day4[1]);
    saved.days![3].exercises[1].notes = 'My knee setting';
    const result = migrateBuiltInProgram(saved, template)!;
    expect(result.days![1]).toEqual(template.days![1]);
    expect(result.days![3]).toEqual(saved.days![3]);
  });
});
