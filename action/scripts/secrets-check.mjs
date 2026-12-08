import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  baselineGrowth,
  baselineGrowthMessage,
  newSecretMessage,
  parseQualityBaseline,
  pathsOf,
  secretGrowthMessage,
  secretPairGrowth,
  secretPairs,
  secretReasonMissingMessage,
  secretReasonStaleMessage,
} from './baseline.mjs';
import { actionDir, repoRoot } from './paths.mjs';
import { readBaseText } from './read-base.mjs';

const DETECT_SECRETS_VERSION = '1.5.0';
const VENV = `/tmp/legibly-detect-secrets-${DETECT_SECRETS_VERSION}`;

function fail(text) {
  if (text) console.error(text);
  process.exit(1);
}

function ensureRunner() {
  const hook = path.join(VENV, 'bin', 'detect-secrets-hook');
  if (existsSync(hook)) return { command: hook, prefix: [], env: process.env };

  const created = spawnSync('python3', ['-m', 'venv', VENV], { encoding: 'utf8' });
  if (created.status === 0) {
    const pip = spawnSync(
      path.join(VENV, 'bin', 'pip'),
      ['install', `detect-secrets==${DETECT_SECRETS_VERSION}`],
      { encoding: 'utf8' }
    );
    if (pip.status === 0 && existsSync(hook)) {
      return { command: hook, prefix: [], env: process.env };
    }
  }

  const prefixDir = `/tmp/legibly-detect-secrets-prefix-${DETECT_SECRETS_VERSION}`;
  const pip = spawnSync(
    'python3',
    ['-m', 'pip', 'install', '--target', prefixDir, `detect-secrets==${DETECT_SECRETS_VERSION}`],
    { encoding: 'utf8' }
  );
  const imported = spawnSync('python3', ['-c', 'import detect_secrets'], {
    encoding: 'utf8',
    env: { ...process.env, PYTHONPATH: prefixDir },
  });
  if (pip.status !== 0 || imported.status !== 0) {
    const detail = (pip.stderr || imported.stderr || created.stderr || '').trim();
    fail(
      `Could not install detect-secrets==${DETECT_SECRETS_VERSION}. The secrets scan has to run; install that version and rerun. ${detail}`
    );
  }
  return {
    command: 'python3',
    prefix: ['-m', 'detect_secrets.pre_commit_hook'],
    env: { ...process.env, PYTHONPATH: prefixDir },
  };
}

const baselineFile = path.join(repoRoot, '.secrets.baseline');
const current = JSON.parse(readFileSync(baselineFile, 'utf8'));
const currentPairs = secretPairs(current);

const parentBaseline = readBaseText(repoRoot, '.secrets.baseline');
if (parentBaseline.error) fail(parentBaseline.error);
if (parentBaseline.missing) {
  fail(
    'origin does not have .secrets.baseline, so this check cannot prove the secrets baseline only shrinks. Restore that file on the base branch.'
  );
}
const parentPairs = secretPairs(JSON.parse(parentBaseline.text));
let failed = false;
for (const pair of secretPairGrowth(currentPairs, parentPairs)) {
  console.error(secretGrowthMessage(pair));
  failed = true;
}

const quality = parseQualityBaseline(
  readFileSync(path.join(actionDir, 'quality-baseline.json'), 'utf8')
);
const reasonPaths = pathsOf(quality.secrets);
const resultFiles = Object.keys(current.results ?? {}).sort();
const reasonSet = new Set(reasonPaths);
for (const file of resultFiles) {
  if (!reasonSet.has(file)) {
    console.error(secretReasonMissingMessage(file));
    failed = true;
  }
}
for (const file of reasonPaths) {
  if (!resultFiles.includes(file)) {
    console.error(secretReasonStaleMessage(file));
    failed = true;
  }
}

const parentQuality = readBaseText(repoRoot, 'action/quality-baseline.json');
if (parentQuality.error) fail(parentQuality.error);
const parentReasonPaths = parentQuality.missing
  ? null
  : pathsOf(parseQualityBaseline(parentQuality.text).secrets);
for (const file of baselineGrowth(reasonPaths, parentReasonPaths)) {
  console.error(baselineGrowthMessage('secrets', file));
  failed = true;
}

if (failed) process.exit(1);

const runner = ensureRunner();
const listed = spawnSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' });
if (listed.status !== 0)
  fail('git ls-files failed, so detect-secrets could not choose files to scan.');
const files = listed.stdout.split('\0').filter(file => file && file !== '.secrets.baseline');

const scratch = mkdtempSync(path.join(tmpdir(), 'legibly-secrets-'));
const scratchBaseline = path.join(scratch, '.secrets.baseline');
copyFileSync(baselineFile, scratchBaseline);
try {
  const scanned = spawnSync(
    runner.command,
    [...runner.prefix, '--baseline', scratchBaseline, ...files],
    {
      cwd: repoRoot,
      encoding: 'utf8',
      env: runner.env,
    }
  );
  const output = `${scanned.stdout ?? ''}${scanned.stderr ?? ''}`.trim();
  if (scanned.status === 0) process.exit(0);

  if (scanned.status === 3) {
    const updated = JSON.parse(readFileSync(scratchBaseline, 'utf8'));
    const grown = secretPairGrowth(secretPairs(updated), currentPairs);
    if (grown.length === 0) process.exit(0);
    for (const pair of grown) console.error(secretGrowthMessage(pair));
    process.exit(1);
  }

  console.error(newSecretMessage());
  if (output) console.error(output);
  process.exit(scanned.status ?? 1);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
