import { readFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  baselineGrowth,
  baselineGrowthMessage,
  classifyTypecheckOutput,
  parseQualityBaseline,
  pathsOf,
} from './baseline.mjs';
import { actionDir, repoRoot } from './paths.mjs';
import { readBaseText } from './read-base.mjs';

function fail(text) {
  if (text) console.error(text);
  process.exit(1);
}

const baselinePath = path.join(actionDir, 'quality-baseline.json');
const baseline = parseQualityBaseline(readFileSync(baselinePath, 'utf8'));
const unusedPaths = pathsOf(baseline.unused);

const parent = readBaseText(repoRoot, 'action/quality-baseline.json');
if (parent.error) fail(parent.error);
const parentPaths = parent.missing ? null : pathsOf(parseQualityBaseline(parent.text).unused);
let failed = false;
for (const file of baselineGrowth(unusedPaths, parentPaths)) {
  console.error(baselineGrowthMessage('unused', file));
  failed = true;
}

const tsc = path.join(actionDir, 'node_modules', 'typescript', 'bin', 'tsc');
const result = spawnSync(process.execPath, [tsc, '--noEmit', '--pretty', 'false'], {
  cwd: actionDir,
  encoding: 'utf8',
});
if (result.error) {
  fail('tsc failed to start. Run npm ci in action/ and rerun typecheck.');
}

const classified = classifyTypecheckOutput(
  `${result.stdout ?? ''}\n${result.stderr ?? ''}`,
  unusedPaths,
  result.status ?? 1
);
if (classified.text) console.error(classified.text);
if (classified.failed || failed) fail();
