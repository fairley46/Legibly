import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import {
  baselineGrowth,
  baselineGrowthMessage,
  classifyTypecheckOutput,
  classifySecretScanUpdate,
  newSecretMessage,
  parseQualityBaseline,
  prettierUnformattedMessage,
  secretPairGrowth,
  secretPairs,
  unusedStaleMessage,
} from '../../scripts/baseline.mjs';

const actionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('quality baseline', () => {
  const baseline = parseQualityBaseline(
    readFileSync(path.join(actionDir, 'quality-baseline.json'), 'utf8')
  );
  const secretsFile = JSON.parse(
    readFileSync(path.join(actionDir, '..', '.secrets.baseline'), 'utf8')
  );

  it('gives every ignore entry a reason and does not repeat a path', () => {
    expect(baseline.prettier.length).toBeGreaterThan(0);
    expect(baseline.unused).toEqual([]);
    const secretFiles = Object.keys(secretsFile.results).sort();
    expect(baseline.secrets.map(entry => entry.path).sort()).toEqual(secretFiles);
  });

  it('rejects a new baseline entry once the base branch already has the list', () => {
    expect(baselineGrowth(['src/new.ts'], ['src/old.ts'])).toEqual(['src/new.ts']);
    expect(baselineGrowth(['src/old.ts'], ['src/old.ts', 'src/also.ts'])).toEqual([]);
    expect(baselineGrowth(['src/new.ts'], null)).toEqual([]);
    expect(baselineGrowthMessage('prettier', 'src/new.ts')).toContain('only shrinks');
    expect(baselineGrowthMessage('prettier', 'src/new.ts')).toContain('Fix src/new.ts');
  });

  it('names the fix for an unused local and drops a stale unused ignore', () => {
    const fresh = classifyTypecheckOutput(
      "src/git.ts(4,9): error TS6133: 'seeded' is declared but its value is never read.",
      [],
      2
    );
    expect(fresh.failed).toBe(true);
    expect(fresh.text).toContain('Remove the unused local or parameter.');

    const ignored = classifyTypecheckOutput(
      "src/git.ts(4,9): error TS6133: 'seeded' is declared but its value is never read.",
      ['src/git.ts'],
      2
    );
    expect(ignored.failed).toBe(false);
    expect(ignored.text).toBe('');

    const stale = classifyTypecheckOutput('', ['src/git.ts'], 0);
    expect(stale.failed).toBe(true);
    expect(stale.text).toBe(unusedStaleMessage('src/git.ts'));
  });

  it('still fails when a baselined file has some other type error', () => {
    const mixed = classifyTypecheckOutput(
      [
        "src/git.ts(4,9): error TS6133: 'seeded' is declared but its value is never read.",
        "src/git.ts(8,3): error TS2322: Type 'string' is not assignable to type 'number'.",
      ].join('\n'),
      ['src/git.ts'],
      2
    );
    expect(mixed.failed).toBe(true);
    expect(mixed.text).toContain('TS2322');
    expect(mixed.text).not.toContain('TS6133');
  });

  it('tells you to format the file instead of growing the prettier baseline', () => {
    const message = prettierUnformattedMessage('src/index.ts');
    expect(message).toContain('npx prettier --write src/index.ts');
    expect(message).toContain('only shrinks');
  });

  it('treats a new hashed finding as growth and tells you to remove it', () => {
    const parent = [{ file: 'docs/setup.md', hashed: 'abc' }];
    const current = [...parent, { file: 'src/probe.ts', hashed: 'def' }];
    expect(secretPairGrowth(current, parent)).toEqual([{ file: 'src/probe.ts', hashed: 'def' }]);
    expect(secretPairGrowth(parent, parent)).toEqual([]);
    expect(newSecretMessage()).toContain('Remove it');
    expect(newSecretMessage()).toContain('only shrinks');
    expect(secretPairs(secretsFile)).toHaveLength(4);
  });

  it('fails when a scan adds a hash or the baseline keeps a hash the file no longer has', () => {
    const hashKey = 'hashed_' + 'secret';
    const asBaseline = (pairs: string[]) =>
      secretPairs({
        results: {
          'src/client.ts': pairs.map(
            (hashed: string) => ({ [hashKey]: hashed }) as { hashed_secret: string }
          ),
        },
      });
    const committed = asBaseline(['aaa111']);
    const added = classifySecretScanUpdate(committed, asBaseline(['aaa111', 'bbb222']));
    expect(added.failed).toBe(true);
    expect(added.text).toContain('src/client.ts (bbb222)');
    expect(added.text).toContain('Remove the secret');

    const fileNoLongerHasTheSecret = secretPairs({ results: {} });
    const stale = classifySecretScanUpdate(committed, fileNoLongerHasTheSecret);
    expect(stale.failed).toBe(true);
    expect(stale.text).toContain('src/client.ts (aaa111)');
    expect(stale.text).toContain('Remove that entry from .secrets.baseline');

    const unchanged = classifySecretScanUpdate(committed, committed);
    expect(unchanged.failed).toBe(false);
    expect(unchanged.text).toBe('');
  });

  it('keeps noUnusedLocals, noUnusedParameters, and the verify steps', () => {
    const tsconfig = JSON.parse(readFileSync(path.join(actionDir, 'tsconfig.json'), 'utf8'));
    expect(tsconfig.compilerOptions.noUnusedLocals).toBe(true);
    expect(tsconfig.compilerOptions.noUnusedParameters).toBe(true);

    const pkg = JSON.parse(readFileSync(path.join(actionDir, 'package.json'), 'utf8'));
    expect(pkg.scripts.verify).toContain('format:check');
    expect(pkg.scripts.verify).toContain('knip:report');
    expect(pkg.scripts.verify).toContain('secrets:check');
    expect(pkg.scripts.typecheck).toBe('node scripts/typecheck.mjs');
  });

  it('requires a reason on eslint-disable and ts-comment directives', async () => {
    const eslint = new ESLint({ cwd: actionDir });
    const filePath = path.join(actionDir, 'src/probe.ts');
    const unlabeled = `
      export function demo(value: number): number {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const unlabeled = 1;
        // @ts-ignore
        return value;
      }
    `;
    const [bad] = await eslint.lintText(unlabeled, { filePath });
    const badRules = bad?.messages.map(message => message.ruleId);
    expect(badRules).toContain('eslint-comments/require-description');
    expect(badRules).toContain('@typescript-eslint/ban-ts-comment');
    expect(bad?.messages.some(message => message.message.includes('Include descriptions'))).toBe(
      true
    );
    expect(bad?.messages.some(message => message.message.includes('Include a description'))).toBe(
      true
    );

    const labeled = `
      export function demo(value: number): string {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- fixture keeps an unused binding on purpose
        const kept = 1;
        // @ts-expect-error fixture forces this return to accept a number
        return value;
      }
    `;
    const [good] = await eslint.lintText(labeled, { filePath });
    const goodRules = good?.messages.map(message => message.ruleId);
    expect(goodRules).not.toContain('eslint-comments/require-description');
    expect(goodRules).not.toContain('@typescript-eslint/ban-ts-comment');
  });
});
