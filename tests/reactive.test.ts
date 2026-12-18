// In het spel werken de regels op een $state-proxy. Daar gaat (a.lijst ??= []).push(x) mis:
// de toewijzing geeft het losse lijstje terug, niet de proxy, en de push wordt niet bewaard.
// (In Vitest draait Svelte als server, zonder proxy; daarom controleren we de broncode zelf.)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('muteert nooit direct het resultaat van ??= in de spelregels', () => {
  const dir = join(__dirname, '../src/lib');
  const bad: string[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
    readFileSync(join(dir, f), 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return;
        if (/\([^()]*\?\?=[^()]*\)\s*(\.\s*(push|splice|unshift|pop|shift|sort)\b|\[)/.test(line)) bad.push(`${f}:${i + 1}`);
      });
  }
  expect(bad).toEqual([]);
});
