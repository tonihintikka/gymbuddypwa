import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// defaultExercises is not exported from useExercises, so this test reads the source text.
const source = readFileSync(resolve(__dirname, '../hooks/useExercises.ts'), 'utf8');
const ids = [...source.matchAll(/^\s+id: '([^']+)'/gm)].map(match => match[1]);
const blocks = source.split(/\n\s+\{\n\s+id: '/).slice(1);

describe('built-in exercise descriptions', () => {
  it('gives every built-in exercise a Finnish and an English description', () => {
    expect(ids.length).toBeGreaterThan(0);
    expect(blocks).toHaveLength(ids.length);
    for (const block of blocks) {
      const id = block.slice(0, block.indexOf("'"));
      expect(block, id).toMatch(/description: \{\n\s+fi: "[^"]+",\n\s+en: "[^"]+",/);
    }
  });
});
